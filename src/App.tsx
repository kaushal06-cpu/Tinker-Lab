import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Layers, LayoutGrid, X } from 'lucide-react';
import type { Difficulty, SnapshotRecord } from './types/sim';
import { SIMS, SIM_BY_ID, SUBJECTS } from './data/simsRegistry';
import { Header, type ActiveTab } from './components/Header';
import { LibrarySidebar } from './components/LibrarySidebar';
import { SimStage } from './components/SimStage';
import { LabSheet } from './components/LabSheet';
import { SubjectBadge } from './components/SubjectBadge';
import { f } from './utils/canvasHelpers';
import {
  DAILY_GOAL,
  recordStreakAction,
} from './utils/streak';
import {
  playBeatSound,
  playCorrectSound,
  playSimSound,
  playWinChime,
  playWrongSound,
  setMuted as setAudioMuted,
  stopAudio,
} from './utils/audio';
import {
  loadStoredMeta,
  sanitizeAssignmentNote,
  saveStoredMeta,
  type StoredMeta,
} from './utils/storage';

const MissionsView = lazy(() => import('./components/views/MissionsView'));
const QuizArenaView = lazy(() => import('./components/views/QuizArenaView'));
const MasteryView = lazy(() => import('./components/views/MasteryView'));
const TeacherPanel = lazy(() => import('./components/TeacherPanel'));
const HelpModal = lazy(() => import('./components/HelpModal'));
const SubjectAtlasModal = lazy(() => import('./components/SubjectAtlasModal'));
const LabAssistant = lazy(() => import('./components/LabAssistant'));

function buildInitialAllVals(): Record<string, Record<string, any>> {
  const out: Record<string, Record<string, any>> = {};
  SIMS.forEach((s) => {
    const obj: Record<string, any> = {};
    s.vars.forEach(([k, , , , , def]) => {
      obj[k] = def;
    });
    if (s.init) Object.assign(obj, s.init);
    if (obj.msg !== undefined && obj.text === undefined) {
      obj.text = obj.msg;
    }
    out[s.id] = obj;
  });
  return out;
}

const LazyFallback: React.FC = () => (
  <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-8 text-center text-sm text-[var(--mu)]">
    Loading studio module…
  </div>
);

export default function App() {
  const [meta, setMeta] = useState<StoredMeta>(() => {
    const loaded = loadStoredMeta();
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('challenge') === '1') {
        return { ...loaded, challengeMode: true };
      }
    }
    return loaded;
  });
  const [allVals, setAllVals] = useState<Record<string, Record<string, any>>>(() => buildInitialAllVals());

  const [currentId, setCurrentId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const qSim = sp.get('sim');
      if (qSim && SIM_BY_ID[qSim]) return qSim;
    }
    return SIMS[0].id;
  });

  const [teacherMessage, setTeacherMessage] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      return sanitizeAssignmentNote(sp.get('a'));
    }
    return undefined;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState<Difficulty | ''>('');

  const [runTrigger, setRunTrigger] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      return sp.get('autostart') === '1' ? 1 : 0;
    }
    return 0;
  });
  const [resetTrigger, setResetTrigger] = useState(0);
  const [paused, setPaused] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [mobileLibraryOpen, setMobileLibraryOpen] = useState(false);
  const [challengeAlert, setChallengeAlert] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [changeNotes, setChangeNotes] = useState<Record<string, string>>({});
  const [snapA, setSnapA] = useState<SnapshotRecord | null>(null);
  const [snapB, setSnapB] = useState<SnapshotRecord | null>(null);

  const baseSnapshotRef = useRef<Record<string, { vals: Record<string, any>; mainVal: number }>>({});
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const sim = SIM_BY_ID[currentId] || SIMS[0];
  const vals = allVals[sim.id] || {};
  const valsRef = useRef(vals);
  valsRef.current = vals;

  const metaRef = useRef(meta);
  metaRef.current = meta;

  const calc = useMemo(() => sim.calc(vals), [sim, vals]);

  // Immediate theme, font-scale, and audio mute sync + debounced localStorage persistence
  useEffect(() => {
    document.documentElement.setAttribute('data-studio', meta.studioTheme);
    document.documentElement.classList.toggle('dark', meta.studioTheme === 'blueprint');
    document.documentElement.style.setProperty('--fs', String(meta.fontScale));
    setAudioMuted(meta.muted);

    const timer = window.setTimeout(() => {
      saveStoredMeta(meta);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [meta]);

  // Flush unsaved meta immediately when page is hidden/unloaded
  useEffect(() => {
    const flush = () => saveStoredMeta(metaRef.current);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  // Accurate high-resolution reaction-time green transition for `react`
  useEffect(() => {
    if (sim.id !== 'react' || vals.rs !== 'wait' || !vals.tg) return;
    const delay = Math.max(0, Number(vals.tg) - performance.now());
    const timer = window.setTimeout(() => {
      const greenTs = performance.now();
      setAllVals((prev) => ({
        ...prev,
        react: { ...prev.react, rs: 'go', ts: greenTs },
      }));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [sim.id, vals.rs, vals.tg]);

  // Record baseline for delta feedback whenever switching sims & clear stage snapshots
  useEffect(() => {
    setSnapA(null);
    setSnapB(null);
    setChallengeAlert(false);
    const activeSim = SIM_BY_ID[currentId] || SIMS[0];
    const currentVals = valsRef.current;
    const cNow = activeSim.calc(currentVals);
    const [, mv] = activeSim.main(cNow);
    baseSnapshotRef.current[activeSim.id] = { vals: { ...currentVals }, mainVal: mv };
  }, [currentId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3400);
  };

  const selectSim = (id: string) => {
    stopAudio();
    setPaused(false);
    setChallengeAlert(false);
    setMobileLibraryOpen(false);
    setCurrentId(id);
    setActiveTab('explore');
  };

  const awardProgress = (xpDelta: number, countStep: number, successLabel?: string) => {
    let hitDailyGoal = false;
    setMeta((prev) => {
      const { next, dailyGoalJustReached } = recordStreakAction(prev.streakState, { xpDelta, countStep });
      hitDailyGoal = dailyGoalJustReached;
      return { ...prev, streakState: next };
    });
    if (hitDailyGoal) {
      showToast(`Daily goal ${DAILY_GOAL}/${DAILY_GOAL} complete! +30 bonus XP`);
    } else if (successLabel) {
      showToast(successLabel);
    }
  };

  const executeSimulationRun = (overrideVals?: Record<string, any>) => {
    const activeVals = overrideVals || vals;
    const activeCalc = sim.calc(activeVals);
    setPaused(false);
    setChallengeAlert(false);
    if (sim.act) {
      const nextPatch = { ...activeVals };
      sim.act(nextPatch);
      setAllVals((prev) => ({ ...prev, [sim.id]: nextPatch }));
    }
    setRunTrigger((n) => n + 1);
    if (sim.id === 'beats') {
      playBeatSound(activeVals.f1, activeVals.f2, 2.5);
    } else {
      playSimSound(sim, activeVals, activeCalc);
    }
    if (sim.goal.ok(activeVals, activeCalc) && !meta.done[`${sim.id}:goal`]) {
      setMeta((prev) => ({ ...prev, done: { ...prev.done, [`${sim.id}:goal`]: true } }));
      playWinChime();
      awardProgress(25, 1, `Goal achieved in ${sim.name}! (+25 XP)`);
    } else if (!meta.done[`${sim.id}:ran`]) {
      setMeta((prev) => ({ ...prev, done: { ...prev.done, [`${sim.id}:ran`]: true } }));
      awardProgress(5, 1);
    }
  };

  const handlePrimaryAction = () => {
    const predictionLocked = meta.challengeMode && meta.quizAnswers[`${sim.id}:p`] === undefined;
    if (predictionLocked) {
      setChallengeAlert(true);
      showToast('Challenge Mode: pick your prediction before running!');
      return;
    }
    executeSimulationRun();
  };

  const handleCanvasClickAction = (px: number, py: number) => {
    if (!sim.click) return;
    const nextPatch = { ...vals };
    const res = sim.click(px, py, nextPatch);
    if (!res) return;

    setAllVals((prev) => ({ ...prev, [sim.id]: nextPatch }));

    if (sim.id === 'react') {
      if (nextPatch.rs === 'done') {
        const nextCalc = sim.calc(nextPatch);
        if (sim.goal.ok(nextPatch, nextCalc) && !meta.done[`${sim.id}:goal`]) {
          setMeta((prev) => ({ ...prev, done: { ...prev.done, [`${sim.id}:goal`]: true } }));
          playWinChime();
          awardProgress(25, 1, `Lightning reaction (${nextPatch.rt} ms)! Goal achieved (+25 XP)`);
        } else {
          playCorrectSound();
          showToast(`Reaction recorded: ${nextPatch.rt} ms`);
        }
      } else if (nextPatch.rs === 'early') {
        playWrongSound();
        showToast('Clicked too early! Wait for green before clicking.');
      }
      return;
    }

    if (sim.id === 'gate') {
      playCorrectSound();
    }
  };

  const handleAnimationDone = () => {
    const pickedPred = meta.quizAnswers[`${sim.id}:p`];
    if (meta.challengeMode && pickedPred !== undefined && !meta.done[`${sim.id}:challenge`]) {
      const predRight = pickedPred === sim.predict.a;
      setMeta((prev) => ({ ...prev, done: { ...prev.done, [`${sim.id}:challenge`]: true } }));
      if (predRight) {
        playWinChime();
        awardProgress(20, 0, 'Challenge Prediction Confirmed! (+20 Challenge XP)');
      }
    }
    if (sim.goal.ok(vals, calc) && !meta.done[`${sim.id}:goal`]) {
      setMeta((prev) => ({ ...prev, done: { ...prev.done, [`${sim.id}:goal`]: true } }));
      playWinChime();
      awardProgress(25, 1, `Goal achieved in ${sim.name}! (+25 XP)`);
    }
  };

  const handleReset = () => {
    stopAudio();
    setPaused(false);
    setChallengeAlert(false);
    const defaults: Record<string, any> = {};
    sim.vars.forEach(([k, , , , , def]) => {
      defaults[k] = def;
    });
    if (sim.init) Object.assign(defaults, sim.init);
    if (defaults.msg !== undefined && defaults.text === undefined) {
      defaults.text = defaults.msg;
    }
    setAllVals((prev) => ({ ...prev, [sim.id]: defaults }));
    setResetTrigger((n) => n + 1);
    const cDef = sim.calc(defaults);
    baseSnapshotRef.current[sim.id] = { vals: { ...defaults }, mainVal: sim.main(cDef)[1] };
    setChangeNotes((prev) => ({
      ...prev,
      [sim.id]: 'Parameters reset to starting defaults. Adjust any slider to see live change deltas.',
    }));
  };

  const handleChangeVar = (key: string, val: number) => {
    setAllVals((prev) => ({
      ...prev,
      [sim.id]: { ...prev[sim.id], [key]: val },
    }));
  };

  const handleCommitVar = (key: string, val: number) => {
    const nextVals = { ...vals, [key]: val };
    const nextCalc = sim.calc(nextVals);
    const [mLabel, mVal, mUnit] = sim.main(nextCalc);
    const base = baseSnapshotRef.current[sim.id];
    const vMeta = sim.vars.find(([k]) => k === key);
    if (base && vMeta) {
      const oldV = base.vals[key];
      const deltaMain = mVal - base.mainVal;
      const unitStr = vMeta[6] ? ` ${vMeta[6]}` : '';
      const msg = `Adjusted ${vMeta[1]} from ${oldV}${unitStr} to ${val}${unitStr}. ${mLabel} moved from ${f(
        base.mainVal,
        2
      )} to ${f(mVal, 2)}${mUnit ? ' ' + mUnit : ''} (${deltaMain >= 0 ? '+' : ''}${f(deltaMain, 2)}).`;
      setChangeNotes((prev) => ({ ...prev, [sim.id]: msg }));
    }
    baseSnapshotRef.current[sim.id] = { vals: nextVals, mainVal: mVal };
  };

  const handleChangeChk = (key: string, checked: boolean) => {
    setAllVals((prev) => {
      const cur = prev[sim.id] || {};
      if (Array.isArray(cur.sel) || Array.isArray(sim.init?.sel)) {
        const currentSel: string[] = Array.isArray(cur.sel) ? cur.sel : [];
        const allKeys = sim.chk ? Object.keys(sim.chk) : [];
        const nextSet = new Set(currentSel);
        if (checked) nextSet.add(key);
        else nextSet.delete(key);
        const ordered = allKeys.length
          ? allKeys.filter((k) => nextSet.has(k))
          : Array.from(nextSet);
        return {
          ...prev,
          [sim.id]: { ...cur, sel: ordered },
        };
      }
      return {
        ...prev,
        [sim.id]: { ...cur, [key]: checked ? 1 : 0 },
      };
    });
  };

  const handleSelectAllChk = (selectAll: boolean) => {
    if (!sim.chk) return;
    const allKeys = Object.keys(sim.chk);
    setAllVals((prev) => {
      const cur = prev[sim.id] || {};
      if (Array.isArray(cur.sel) || Array.isArray(sim.init?.sel)) {
        return {
          ...prev,
          [sim.id]: { ...cur, sel: selectAll ? allKeys : [] },
        };
      }
      const nextPatch = { ...cur };
      allKeys.forEach((k) => {
        nextPatch[k] = selectAll ? 1 : 0;
      });
      return { ...prev, [sim.id]: nextPatch };
    });
  };

  const handleSelectGate = (gateIdx: number) => {
    setAllVals((prev) => ({
      ...prev,
      [sim.id]: { ...prev[sim.id], g: gateIdx },
    }));
  };

  const handleChangeTxt = (text: string) => {
    setAllVals((prev) => ({
      ...prev,
      [sim.id]: { ...prev[sim.id], text, msg: text },
    }));
    setRunTrigger((n) => n + 1);
  };

  const handleAnswerQuiz = (qKey: string, choiceIdx: number, correct: boolean, autoRunOnPredict = false) => {
    const fullKey = `${sim.id}:${qKey}`;
    const alreadyDone = Boolean(meta.done[`${sim.id}:${qKey}`]);
    setMeta((prev) => {
      const nextAnswers = { ...prev.quizAnswers, [fullKey]: choiceIdx };
      const nextDone = { ...prev.done };
      if (qKey === 'p') {
        if (correct) nextDone[`${sim.id}:p`] = true;
      } else {
        if (correct) nextDone[`${sim.id}:${qKey}`] = true;
        const allRight = sim.quiz.every((q, i) => nextAnswers[`${sim.id}:${i}`] === q.a);
        if (allRight) nextDone[`${sim.id}:q`] = true;
      }
      return { ...prev, quizAnswers: nextAnswers, done: nextDone };
    });
    if (correct) {
      playCorrectSound();
      if (!alreadyDone) awardProgress(15, 1);
    } else {
      playWrongSound();
    }
    if (qKey === 'p' && autoRunOnPredict) {
      setChallengeAlert(false);
      setTimeout(() => executeSimulationRun(), 140);
    }
  };

  const handlePrevNext = (dir: -1 | 1) => {
    const idx = SIMS.findIndex((s) => s.id === sim.id);
    const nextIdx = (idx + dir + SIMS.length) % SIMS.length;
    selectSim(SIMS[nextIdx].id);
  };

  const handleSurpriseMe = () => {
    const pool = SIMS.filter((s) => s.id !== sim.id);
    const pick = pool[Math.floor(Math.random() * pool.length)] || SIMS[0];
    selectSim(pick.id);
    showToast(`Loaded "${pick.name}" (${pick.topic})`);
  };

  const handleExportNotes = () => {
    const entries = SIMS.filter((s) => (meta.notes[s.id] || '').trim().length > 0).map(
      (s) => `## ${s.name} (${s.topic} · ${s.lvl})\n${meta.notes[s.id].trim()}\n`
    );
    const content =
      entries.length > 0
        ? `# Tinker Lab Notes\nExported ${new Date().toLocaleString()}\n\n${entries.join('\n')}`
        : `# Tinker Lab Notes\nNo personal lab notes saved yet. Write observations in any simulation's Lab Notes box first!`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tinker-lab-notes.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported lab notes to tinker-lab-notes.txt');
  };

  const handleExportLabReport = () => {
    const [mLbl, mVal, mUnit] = sim.main(calc);
    const reads = sim.read(calc);
    const goalOk = sim.goal.ok(vals, calc);
    const lines: string[] = [
      `# Tinker Lab Report — ${sim.name}`,
      `- **Subject**: ${sim.topic} (${sim.lvl})`,
      `- **Generated**: ${new Date().toLocaleString()}`,
      `- **Goal**: ${sim.goal.text} (${goalOk ? 'Achieved ✓' : 'In progress'})`,
      `- **Live Equation**: \`${formulaStr}\``,
      '',
      '## Current Experiment Configuration',
      ...sim.vars.map(([k, lbl, , , , , unit]) => `- **${lbl}**: ${vals[k]}${unit ? ' ' + unit : ''}`),
      `- **Primary Metric (${mLbl})**: ${f(mVal, 2)} ${mUnit}`.trim(),
      ...reads.map(([rl, rv]) => `- **${rl}**: ${rv}`),
      '',
    ];
    if (snapA || snapB) {
      lines.push(
        '## Snapshot A/B Experiment Comparison',
        '| Metric / Parameter | Snapshot A | Snapshot B |',
        '|---|---|---|'
      );
      reads.forEach(([lbl]) => {
        const aVal = snapA?.readouts.find(([l]) => l === lbl)?.[1] ?? '—';
        const bVal = snapB?.readouts.find(([l]) => l === lbl)?.[1] ?? '—';
        lines.push(`| ${lbl} | ${aVal} | ${bVal} |`);
      });
      sim.vars.forEach(([, lbl]) => {
        lines.push(`| ${lbl} | ${snapA?.vars[lbl] ?? '—'} | ${snapB?.vars[lbl] ?? '—'} |`);
      });
      lines.push('');
    }
    const userNote = (meta.notes[sim.id] || '').trim();
    lines.push('## Observations & Lab Notes', userNote || '_No personal observations entered yet._', '');
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sim.id}-lab-report.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${sim.id}-lab-report.md`);
  };

  const shortcutActionsRef = useRef({
    reset: handleReset,
    prevNext: handlePrevNext,
    toggleCaptions: () => setMeta((prev) => ({ ...prev, captionsEnabled: !prev.captionsEnabled })),
  });
  shortcutActionsRef.current = {
    reset: handleReset,
    prevNext: handlePrevNext,
    toggleCaptions: () => setMeta((prev) => ({ ...prev, captionsEnabled: !prev.captionsEnabled })),
  };

  // Global keyboard shortcuts (no stale closures or lint suppressions)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        if (e.key === 'Escape') target.blur();
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'r') {
        e.preventDefault();
        shortcutActionsRef.current.reset();
      } else if (k === 'p') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (k === 'c') {
        e.preventDefault();
        shortcutActionsRef.current.toggleCaptions();
      } else if (e.key === ',') {
        e.preventDefault();
        shortcutActionsRef.current.prevNext(-1);
      } else if (e.key === '.') {
        e.preventDefault();
        shortcutActionsRef.current.prevNext(1);
      } else if (e.key === '/') {
        e.preventDefault();
        setActiveTab('explore');
        setTimeout(() => searchInputRef.current?.focus(), 20);
      } else if (e.key === '?') {
        e.preventDefault();
        setHelpOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setHelpOpen(false);
        setAtlasOpen(false);
        setMobileLibraryOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const formulaStr = sim.formula
    ? sim.formula(vals, calc)
    : `${sim.main(calc)[0]} = ${f(sim.main(calc)[1], 2)} ${sim.main(calc)[2]}`.trim();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-[var(--ac)] focus:text-[var(--onac)] focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSurpriseMe={handleSurpriseMe}
        onOpenTutor={() => setTutorOpen((o) => !o)}
        tutorOpen={tutorOpen}
        streakDays={meta.streakState.streak}
        todayCount={meta.streakState.todayCount}
        dailyGoal={DAILY_GOAL}
        xp={meta.streakState.xp}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 focus:outline-none">
        {activeTab === 'explore' && (
          <>
            <div className="lg:hidden mb-3 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-2 flex items-center justify-between gap-2 shadow-2xs">
              <button
                type="button"
                data-testid="mobile-switch-lab-btn"
                onClick={() => setMobileLibraryOpen(true)}
                className="flex-1 min-w-0 flex items-center gap-2.5 text-left px-2 py-1 rounded-lg hover:bg-[var(--sf-muted)]/70 transition-colors cursor-pointer"
              >
                <SubjectBadge topic={sim.topic} size={16} showFrame />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ac)] truncate">
                    {sim.topic}
                  </div>
                  <div className="text-xs font-bold text-[var(--ink)] truncate">{sim.name}</div>
                </div>
                <span className="px-2 py-1 rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[11px] font-semibold text-[var(--ink)] flex items-center gap-1 shrink-0">
                  <Layers className="w-3 h-3 text-[var(--ac)]" aria-hidden="true" />
                  <span>Labs</span>
                </span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setAtlasOpen(true)}
                  aria-label="Open Visual Subject Atlas"
                  title="Browse all subjects"
                  className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
                >
                  <LayoutGrid className="w-4 h-4 text-[var(--ac)]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePrevNext(-1)}
                  aria-label="Previous lab"
                  className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePrevNext(1)}
                  aria-label="Next lab"
                  className="p-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start">
              <div className="hidden lg:block lg:order-1">
                <LibrarySidebar
                  sims={SIMS}
                  currentId={sim.id}
                  onSelectSim={selectSim}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  subjectFilter={subjectFilter}
                  onSubjectFilterChange={setSubjectFilter}
                  levelFilter={levelFilter}
                  onLevelFilterChange={setLevelFilter}
                  favourites={meta.fav}
                  onToggleFavourite={(id) =>
                    setMeta((prev) => ({ ...prev, fav: { ...prev.fav, [id]: !prev.fav[id] } }))
                  }
                  doneMap={meta.done}
                  streakDays={meta.streakState.streak}
                  todayCount={meta.streakState.todayCount}
                  dailyGoal={DAILY_GOAL}
                  searchInputRef={searchInputRef}
                  onOpenAtlas={() => setAtlasOpen(true)}
                />
              </div>

              <div className="min-w-0 lg:order-2">
                <SimStage
                  sim={sim}
                  vals={vals}
                  calc={calc}
                  onChangeVar={handleChangeVar}
                  onCommitVar={handleCommitVar}
                  onChangeChk={handleChangeChk}
                  onSelectAllChk={handleSelectAllChk}
                  onSelectGate={handleSelectGate}
                  onChangeTxt={handleChangeTxt}
                  onPrimaryAction={handlePrimaryAction}
                  onCanvasClickAction={handleCanvasClickAction}
                  onReset={handleReset}
                  onPrev={() => handlePrevNext(-1)}
                  onNext={() => handlePrevNext(1)}
                  runTrigger={runTrigger}
                  resetTrigger={resetTrigger}
                  paused={paused}
                  onTogglePause={() => setPaused((p) => !p)}
                  studioTheme={meta.studioTheme}
                  onSelectTheme={(studioTheme) => setMeta((prev) => ({ ...prev, studioTheme }))}
                  muted={meta.muted}
                  onToggleMute={() => setMeta((prev) => ({ ...prev, muted: !prev.muted }))}
                  captionsEnabled={meta.captionsEnabled}
                  onToggleCaptions={() =>
                    setMeta((prev) => ({ ...prev, captionsEnabled: !prev.captionsEnabled }))
                  }
                  fontScale={meta.fontScale}
                  onCycleFontScale={() =>
                    setMeta((prev) => ({
                      ...prev,
                      fontScale: prev.fontScale >= 1.2 ? 0.95 : Number((prev.fontScale + 0.1).toFixed(2)),
                    }))
                  }
                  isFav={Boolean(meta.fav[sim.id])}
                  onToggleFav={() =>
                    setMeta((prev) => ({ ...prev, fav: { ...prev.fav, [sim.id]: !prev.fav[sim.id] } }))
                  }
                  onOpenHelp={() => setHelpOpen(true)}
                  onOpenTutor={() => setTutorOpen(true)}
                  onAnimationDone={handleAnimationDone}
                  snapA={snapA}
                  snapB={snapB}
                  onSetSnapA={setSnapA}
                  onSetSnapB={setSnapB}
                  challengeMode={meta.challengeMode}
                  onToggleChallengeMode={() => {
                    setChallengeAlert(false);
                    setMeta((prev) => ({ ...prev, challengeMode: !prev.challengeMode }));
                  }}
                  challengeAlert={challengeAlert}
                  predictChoice={meta.quizAnswers[`${sim.id}:p`]}
                  onAnswerPredict={(choiceIdx, correct) => handleAnswerQuiz('p', choiceIdx, correct, true)}
                />

                <LabSheet
                  sim={sim}
                  vals={vals}
                  calc={calc}
                  doneMap={meta.done}
                  quizAnswers={meta.quizAnswers}
                  onAnswerQuiz={(qKey, idx, ok) => handleAnswerQuiz(qKey, idx, ok, false)}
                  changeNote={
                    changeNotes[sim.id] ||
                    'Adjust any parameter slider and release it to see the exact before-and-after change delta.'
                  }
                  labNote={meta.notes[sim.id] || ''}
                  onSaveLabNote={(text) =>
                    setMeta((prev) => ({ ...prev, notes: { ...prev.notes, [sim.id]: text } }))
                  }
                  onExportNotes={handleExportNotes}
                  onExportLabReport={handleExportLabReport}
                  teacherMessage={teacherMessage}
                />
              </div>
            </div>
          </>
        )}

        <Suspense fallback={<LazyFallback />}>
          {activeTab === 'missions' && <MissionsView doneMap={meta.done} onOpenSim={selectSim} />}

          {activeTab === 'quiz' && (
            <QuizArenaView
              sims={SIMS}
              onOpenSim={selectSim}
              onQuizXp={(xpDelta, label) => awardProgress(xpDelta, 1, label)}
            />
          )}

          {activeTab === 'mastery' && (
            <MasteryView
              sims={SIMS}
              doneMap={meta.done}
              notesMap={meta.notes}
              streakState={meta.streakState}
              onExportNotes={handleExportNotes}
              onSelectSubjectInExplore={(topic) => {
                setSubjectFilter(topic);
                const first = SIMS.find((s) => s.topic === topic);
                if (first) selectSim(first.id);
                else setActiveTab('explore');
              }}
            />
          )}

          {activeTab === 'teacher' && (
            <TeacherPanel
              sims={SIMS}
              currentSimId={sim.id}
              onPreviewAssignment={(simId, note, requireChallenge) => {
                setTeacherMessage(note || undefined);
                if (requireChallenge) {
                  setMeta((prev) => ({ ...prev, challengeMode: true }));
                }
                selectSim(simId);
              }}
            />
          )}
        </Suspense>
      </main>

      <Suspense fallback={null}>
        {helpOpen && <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />}

        {atlasOpen && (
          <SubjectAtlasModal
            open={atlasOpen}
            onClose={() => setAtlasOpen(false)}
            sims={SIMS}
            doneMap={meta.done}
            onSelectSubject={(topic) => {
              setSubjectFilter(topic);
              const first = SIMS.find((s) => s.topic === topic);
              if (first) selectSim(first.id);
              setAtlasOpen(false);
            }}
          />
        )}

        {tutorOpen && (
          <LabAssistant
            sim={sim}
            vals={vals}
            calc={calc}
            formulaStr={formulaStr}
            open={tutorOpen}
            onToggleOpen={() => setTutorOpen((o) => !o)}
            onAppendLabNote={(snippet) => {
              setMeta((prev) => {
                const existing = (prev.notes[sim.id] || '').trim();
                const joined = existing ? `${existing}\n\n${snippet}` : snippet;
                return { ...prev, notes: { ...prev.notes, [sim.id]: joined } };
              });
              showToast('Saved insight to My Lab Notes!');
            }}
          />
        )}
      </Suspense>

      {mobileLibraryOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Browse Experiments"
          data-testid="mobile-lab-drawer"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setMobileLibraryOpen(false)}
          />
          <div className="relative z-10 w-[88vw] max-w-[380px] h-full bg-[var(--sf)] border-r border-[var(--ln)] shadow-2xl flex flex-col">
            <div className="px-4 py-3 border-b border-[var(--ln)] flex items-center justify-between gap-2 shrink-0">
              <div>
                <h2 className="font-display font-bold text-sm text-[var(--ink)]">
                  Switch Lab or Subject
                </h2>
                <p className="text-[11px] font-mono-num text-[var(--mu)]">
                  {SIMS.length} experiments · {SUBJECTS.length} subjects
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileLibraryOpen(false)}
                aria-label="Close experiment browser"
                className="p-1.5 rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <LibrarySidebar
              sims={SIMS}
              currentId={sim.id}
              onSelectSim={selectSim}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              subjectFilter={subjectFilter}
              onSubjectFilterChange={setSubjectFilter}
              levelFilter={levelFilter}
              onLevelFilterChange={setLevelFilter}
              favourites={meta.fav}
              onToggleFavourite={(id) =>
                setMeta((prev) => ({ ...prev, fav: { ...prev.fav, [id]: !prev.fav[id] } }))
              }
              doneMap={meta.done}
              streakDays={meta.streakState.streak}
              todayCount={meta.streakState.todayCount}
              dailyGoal={DAILY_GOAL}
              searchInputRef={searchInputRef}
              onOpenAtlas={() => {
                setMobileLibraryOpen(false);
                setAtlasOpen(true);
              }}
              inDrawer
            />
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-50 px-4 py-2.5 rounded-lg bg-[var(--sf)] border border-[var(--ac)] text-[var(--ink)] text-sm font-semibold shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
