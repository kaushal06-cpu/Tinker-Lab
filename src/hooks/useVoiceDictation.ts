import { useCallback, useEffect, useRef, useState } from 'react';
import { blobToBase64, encodeWavBase64 } from '../utils/mediaCapture';

interface SpeechRecognitionResultLike {
  [idx: number]: { transcript?: string } | undefined;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((evt: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface UseVoiceDictationOptions {
  input: string;
  setInput: (val: string) => void;
  setError: (msg: string | null) => void;
  disabled: boolean;
  buildSimContext: () => Record<string, unknown>;
  onFocusInput: () => void;
}

/**
 * Encapsulates resilient microphone capture (WebAudio visualizer, MediaRecorder, PCM WAV fallback,
 * Web Speech API fallback, and server transcription) for the AI Lab Tutor.
 */
export function useVoiceDictation({
  input,
  setInput,
  setError,
  disabled,
  buildSimContext,
  onFocusInput,
}: UseVoiceDictationOptions) {
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [recordSecs, setRecordSecs] = useState(0);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const recTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const interimTextRef = useRef<string>('');
  const prefixInputRef = useRef<string>('');

  const cleanupRecordingHardware = useCallback(() => {
    if (meterRafRef.current != null) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // Ignore stop errors
    }
    recognitionRef.current = null;
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
    audioCtxRef.current?.close?.().catch(() => {});
    audioCtxRef.current = null;
    setVoiceLevel(0);
    setRecordSecs(0);
  }, []);

  useEffect(() => cleanupRecordingHardware, [cleanupRecordingHardware]);

  const transcribeAudioPayload = useCallback(
    async (mimeType: string, data: string) => {
      setTranscribing(true);
      try {
        const res = await fetch('/api/tutor/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audio: { mimeType, data },
            simContext: buildSimContext(),
          }),
        });
        const json = (await res.json().catch(() => ({}))) as { transcript?: string; error?: string };
        if (!res.ok) {
          throw new Error(json.error || 'Could not transcribe voice clip.');
        }
        const text = (json.transcript || '').trim() || interimTextRef.current.trim();
        if (!text) {
          setError('No clear speech detected — speak a little closer to the mic and try again.');
          return;
        }
        const prefix = prefixInputRef.current.trim();
        setInput(prefix ? `${prefix} ${text}` : text);
        window.setTimeout(onFocusInput, 40);
      } catch (err) {
        const fallbackText = interimTextRef.current.trim();
        if (fallbackText) {
          const prefix = prefixInputRef.current.trim();
          setInput(prefix ? `${prefix} ${fallbackText}` : fallbackText);
        } else {
          setError(err instanceof Error ? err.message : 'Voice transcription failed. Please try again.');
        }
      } finally {
        setTranscribing(false);
      }
    },
    [buildSimContext, onFocusInput, setError, setInput]
  );

  const stopMicCapture = useCallback(() => {
    setListening(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        cleanupRecordingHardware();
      }
      return;
    }
    const chunks = pcmChunksRef.current;
    const rate = audioCtxRef.current?.sampleRate || 16000;
    cleanupRecordingHardware();
    if (chunks.length > 0) {
      pcmChunksRef.current = [];
      const b64 = encodeWavBase64(chunks, rate);
      void transcribeAudioPayload('audio/wav', b64);
    }
  }, [cleanupRecordingHardware, transcribeAudioPayload]);

  const startSpeechRecognitionFallback = useCallback((): boolean => {
    const Win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = Win.SpeechRecognition || Win.webkitSpeechRecognition;
    if (!SR) return false;

    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 3;
    prefixInputRef.current = input.trim();
    interimTextRef.current = '';

    rec.onresult = (event) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i]?.[0]?.transcript || '';
      }
      if (full.trim()) {
        interimTextRef.current = full.trim();
        const prefix = prefixInputRef.current;
        setInput(prefix ? `${prefix} ${full.trim()}` : full.trim());
      }
    };
    rec.onerror = (evt) => {
      setListening(false);
      if (evt?.error === 'not-allowed' || evt?.error === 'service-not-allowed') {
        setError(
          'Microphone access was blocked. Allow microphone permission in your browser site settings and tap the mic again.'
        );
      } else if (evt?.error && evt.error !== 'no-speech' && evt.error !== 'aborted') {
        setError('Voice recognition hit a snag. Please tap the mic again or type your question.');
      }
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
    return true;
  }, [input, setError, setInput]);

  const handleToggleMic = useCallback(async () => {
    if (transcribing || disabled) return;
    if (listening) {
      stopMicCapture();
      return;
    }

    setError(null);
    prefixInputRef.current = input.trim();
    interimTextRef.current = '';
    pcmChunksRef.current = [];

    if (!navigator.mediaDevices?.getUserMedia) {
      if (!startSpeechRecognitionFallback()) {
        setError('Microphone capture is not supported in this browser context.');
      }
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
    } catch {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        const name = (err as Error)?.name || '';
        const isHardError =
          name === 'NotAllowedError' ||
          name === 'PermissionDeniedError' ||
          name === 'NotFoundError' ||
          name === 'DevicesNotFoundError' ||
          name === 'NotReadableError' ||
          name === 'TrackStartError';

        if (!isHardError && startSpeechRecognitionFallback()) return;

        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setError(
            'Microphone permission is blocked. Click the lock/mic icon in your browser address bar to allow microphone access, then try again.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setError('No microphone device was found on your system.');
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          setError('Your microphone is currently busy in another tab or app. Close other mic sessions and try again.');
        } else {
          setError('Could not open microphone. Check browser mic permissions and try again.');
        }
        return;
      }
    }

    mediaStreamRef.current = stream;
    setListening(true);
    setRecordSecs(0);
    const startedAt = Date.now();
    recTimerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setRecordSecs(elapsed);
      if (elapsed >= 45) {
        stopMicCapture();
      }
    }, 250);

    const hasMediaRecorder = typeof MediaRecorder !== 'undefined';
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);

        if (!hasMediaRecorder) {
          const proc = ctx.createScriptProcessor(4096, 1, 1);
          proc.onaudioprocess = (ev) => {
            pcmChunksRef.current.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
          };
          src.connect(proc);
          proc.connect(ctx.destination);
        }

        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteTimeDomainData(buf);
          let peak = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = Math.abs(buf[i] - 128) / 128;
            if (v > peak) peak = v;
          }
          setVoiceLevel(Math.min(100, Math.round(peak * 220)));
          meterRafRef.current = requestAnimationFrame(tick);
        };
        meterRafRef.current = requestAnimationFrame(tick);
      }
    } catch {
      // Visualizer optional
    }

    if (!hasMediaRecorder) return;

    const mimeCandidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
      'audio/ogg',
    ];
    const chosenMime = mimeCandidates.find((m) => {
      try {
        return MediaRecorder.isTypeSupported(m);
      } catch {
        return false;
      }
    });

    try {
      const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onerror = () => {
        cleanupRecordingHardware();
        setListening(false);
        setError('Audio recorder interrupted. Please tap the mic again.');
      };
      recorder.onstop = () => {
        const recordedMime = recorder.mimeType || chosenMime || 'audio/webm';
        cleanupRecordingHardware();
        mediaRecorderRef.current = null;
        const blob = new Blob(chunks, { type: recordedMime });
        if (blob.size < 400) {
          if (!interimTextRef.current.trim()) {
            setError('Recording was too short — hold or speak a second longer before tapping stop.');
          }
          return;
        }
        void blobToBase64(blob).then((b64) => transcribeAudioPayload(recordedMime, b64));
      };
      mediaRecorderRef.current = recorder;
      recorder.start(250);
    } catch {
      cleanupRecordingHardware();
      setListening(false);
      if (!startSpeechRecognitionFallback()) {
        setError('Could not start voice recording in this browser.');
      }
    }
  }, [cleanupRecordingHardware, disabled, input, listening, setError, startSpeechRecognitionFallback, stopMicCapture, transcribeAudioPayload, transcribing]);

  return {
    listening,
    transcribing,
    voiceLevel,
    recordSecs,
    stopMicCapture,
    handleToggleMic,
  };
}
