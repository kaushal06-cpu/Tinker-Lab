import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  Infinity as InfinityIcon,
  RotateCcw,
  Shuffle,
  Wand2,
  XCircle,
} from 'lucide-react';
import type { SimDef, SimQuiz } from '../../types/sim';
import { SUBJECTS } from '../../data/simsRegistry';
import { SubjectBadge } from '../SubjectBadge';
import { generateUnlimitedQuizBatch, shuffleQuizOptions, type ArenaQuestion } from '../../utils/quizGenerator';

interface QuizArenaViewProps {
  sims: SimDef[];
  onOpenSim: (id: string) => void;
  onQuizXp?: (xpDelta: number, label: string) => void;
}

type ArenaMode = 'procedural' | 'ai';
type CustomDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Mixed';

export const QuizArenaView: React.FC<QuizArenaViewProps> = ({ sims, onOpenSim, onQuizXp }) => {
  const [mode, setMode] = useState<ArenaMode>('procedural');
  const [topicFilter, setTopicFilter] = useState('');
  const [sprintCount, setSprintCount] = useState<5 | 10 | 15>(5);
  const [endless, setEndless] = useState(false);

  const [batchToken, setBatchToken] = useState(1);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const [customTopic, setCustomTopic] = useState('Quantum Computing & Superposition');
  const [customDiff, setCustomDiff] = useState<CustomDifficulty>('Intermediate');
  const [customCount, setCustomCount] = useState<5 | 10>(5);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiQuestions, setAiQuestions] = useState<ArenaQuestion[]>([]);

  const proceduralQuestions: ArenaQuestion[] = useMemo(() => {
    void batchToken;
    return generateUnlimitedQuizBatch(sims, endless ? 10 : sprintCount, topicFilter);
  }, [sims, sprintCount, endless, topicFilter, batchToken]);

  const activeQuestions = mode === 'ai' ? aiQuestions : proceduralQuestions;
  const current = activeQuestions[idx];

  const resetSprintState = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  const startFreshProcedural = (newTopic?: string, newCount?: 5 | 10 | 15, newEndless?: boolean) => {
    if (newTopic !== undefined) setTopicFilter(newTopic);
    if (newCount !== undefined) setSprintCount(newCount);
    if (newEndless !== undefined) setEndless(newEndless);
    setBatchToken((t) => t + 1);
    resetSprintState();
  };

  const handleGenerateAiQuiz = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const topicClean = customTopic.trim();
    if (!topicClean || aiLoading) return;

    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicClean,
          difficulty: customDiff,
          count: customCount,
          nonce: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
        }),
      });
      const data = (await res.json()) as { error?: string; questions?: unknown };
      if (!res.ok) {
        throw new Error(data?.error || 'Could not generate a custom quiz right now.');
      }
      const list = Array.isArray(data?.questions)
        ? (data.questions as Array<SimQuiz & { subtopic?: string }>)
        : [];
      if (list.length === 0) {
        throw new Error('The quiz generator returned zero questions. Try another topic phrase.');
      }
      const mapped: ArenaQuestion[] = list.map((item, qIdx) => ({
        id: `ai-${Date.now()}-${qIdx}`,
        simId: '',
        simName: item.subtopic || topicClean,
        topic: topicClean,
        source: 'ai',
        quiz: shuffleQuizOptions({
          q: item.q,
          o: item.o,
          a: item.a,
          w: item.w,
        }),
      }));
      setAiQuestions(mapped);
      resetSprintState();
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to connect to the quiz generator.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleChoose = (choice: number) => {
    if (picked !== null || !current) return;
    setPicked(choice);
    setAnsweredCount((c) => c + 1);
    if (choice === current.quiz.a) {
      setScore((prev) => prev + 1);
      onQuizXp?.(10, 'Correct Quiz Arena answer (+10 XP)');
    }
  };

  const handleNext = () => {
    if (mode === 'procedural' && endless && idx + 1 >= activeQuestions.length) {
      setBatchToken((t) => t + 1);
      setIdx(0);
      setPicked(null);
      return;
    }
    if (idx + 1 >= activeQuestions.length) {
      setFinished(true);
      if (score > 0) {
        onQuizXp?.(20, `Quiz Sprint complete (${score}/${activeQuestions.length})! +20 bonus XP`);
      }
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--ink)] flex items-center gap-2.5">
              <FlaskConical className="w-6 h-6 text-[var(--ac)]" aria-hidden="true" />
              Unlimited Quiz Arena
            </h1>
            <p className="text-sm text-[var(--mu)] mt-1">
              Infinite randomized questions generated live from {sims.length} mathematical simulations or any custom topic you name.
            </p>
          </div>

          <div className="flex items-center rounded-lg border border-[var(--ln)] bg-[var(--bg)] p-1 text-xs font-semibold">
            <button
              type="button"
              data-testid="quiz-mode-procedural"
              aria-pressed={mode === 'procedural'}
              onClick={() => {
                setMode('procedural');
                resetSprintState();
              }}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'procedural' ? 'bg-[var(--ac)] text-[var(--onac)]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              Instant Infinite
            </button>
            <button
              type="button"
              data-testid="quiz-mode-ai"
              aria-pressed={mode === 'ai'}
              onClick={() => {
                setMode('ai');
                resetSprintState();
              }}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'ai' ? 'bg-[var(--ac)] text-[var(--onac)]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
              AI Custom Topic
            </button>
          </div>
        </div>

        {mode === 'procedural' ? (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--ln)]">
            <select
              value={topicFilter}
              onChange={(e) => startFreshProcedural(e.target.value)}
              aria-label="Quiz subject filter"
              className="flex-1 min-w-[200px] px-3 py-2 text-sm font-medium rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)]"
            >
              <option value="">All {SUBJECTS.length} Subjects ({sims.length} labs)</option>
              {SUBJECTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <div className="flex items-center rounded-lg border border-[var(--ln)] bg-[var(--bg)] p-0.5 text-xs font-mono-num">
              {([5, 10, 15] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  aria-pressed={!endless && sprintCount === cnt}
                  onClick={() => startFreshProcedural(undefined, cnt, false)}
                  className={`px-2.5 py-1.5 rounded font-semibold cursor-pointer ${
                    !endless && sprintCount === cnt
                      ? 'bg-[var(--ac)] text-[var(--onac)]'
                      : 'text-[var(--mu)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cnt}Q
                </button>
              ))}
              <button
                type="button"
                aria-pressed={endless}
                onClick={() => startFreshProcedural(undefined, undefined, true)}
                className={`px-2.5 py-1.5 rounded font-semibold flex items-center gap-1 cursor-pointer ${
                  endless ? 'bg-[var(--am)] text-[#111827]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
                }`}
              >
                <InfinityIcon className="w-3.5 h-3.5" aria-hidden="true" />
                Endless
              </button>
            </div>

            <button
              type="button"
              data-testid="new-random-quiz-btn"
              onClick={() => startFreshProcedural()}
              className="px-3 py-2 text-sm font-semibold rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              New Random Set
            </button>
          </div>
        ) : (
          <form onSubmit={handleGenerateAiQuiz} className="space-y-3 pt-2 border-t border-[var(--ln)]">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Any topic: CRISPR, Carnot Cycle, Linear Regression, Black Holes..."
                aria-label="Custom quiz topic"
                className="flex-1 min-w-[220px] px-3 py-2 text-sm rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mu)] focus:outline-none focus:border-[var(--ac)]"
              />
              <select
                value={customDiff}
                onChange={(e) => setCustomDiff(e.target.value as CustomDifficulty)}
                aria-label="Difficulty"
                className="px-3 py-2 text-sm font-medium rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)]"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Mixed">Mixed</option>
              </select>
              <select
                value={customCount}
                onChange={(e) => setCustomCount(Number(e.target.value) as 5 | 10)}
                aria-label="Question count"
                className="px-3 py-2 text-sm font-medium rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] font-mono-num"
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
              </select>
              <button
                type="submit"
                disabled={aiLoading || !customTopic.trim()}
                data-testid="generate-ai-quiz-btn"
                className="px-4 py-2 rounded-lg bg-[var(--ac)] text-[var(--onac)] text-sm font-semibold flex items-center gap-1.5 hover:opacity-90 disabled:opacity-45 cursor-pointer"
              >
                <Wand2 className="w-4 h-4" aria-hidden="true" />
                {aiLoading ? 'Generating…' : 'Generate Fresh Quiz'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--mu)] font-semibold mr-1">Quick ideas:</span>
              {[
                'Thermodynamics & Carnot',
                'Laser Interference',
                'Machine Learning Overfitting',
                'Organic Chemistry',
                'Orbital Mechanics',
              ].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCustomTopic(t)}
                  className="px-2.5 py-1 rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
                >
                  {t}
                </button>
              ))}
            </div>
            {aiError && (
              <div
                role="alert"
                className="p-2.5 rounded-lg border border-[var(--no)]/40 bg-[var(--no)]/10 text-xs text-[var(--no)] flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{aiError}</span>
              </div>
            )}
          </form>
        )}
      </div>

      {mode === 'ai' && activeQuestions.length === 0 && !aiLoading && (
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-7 text-center space-y-2.5">
          <Wand2 className="w-8 h-8 text-[var(--ac)] mx-auto" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[var(--ink)]">Build a Custom Quiz on Any Topic</h2>
          <p className="text-sm text-[var(--mu)] max-w-md mx-auto">
            Enter any science, math, engineering, or coding concept above and click{' '}
            <strong>Generate Fresh Quiz</strong> to create unique randomized questions every time.
          </p>
        </div>
      )}

      {mode === 'ai' && aiLoading && (
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-8 text-center space-y-2" role="status">
          <div className="text-sm font-bold text-[var(--ink)]">
            Synthesizing fresh randomized questions on “{customTopic}”…
          </div>
          <p className="text-xs text-[var(--mu)]">Writing numerical &amp; conceptual prompts with shuffled choices.</p>
        </div>
      )}

      {!aiLoading && activeQuestions.length > 0 && (finished || !current) && (
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-6 text-center space-y-4">
          <div className="text-sm font-bold uppercase tracking-wider text-[var(--mu)]">Sprint Complete</div>
          <div className="text-4xl font-bold font-mono-num text-[var(--ok)]">
            {score} / {activeQuestions.length}
          </div>
          <p className="text-sm text-[var(--mu)]">
            {score === activeQuestions.length
              ? 'Clean sweep! Every calculation and scientific prediction nailed.'
              : 'Deal another randomized set—every parameter, option order, and prompt is freshly rolled!'}
          </p>
          <button
            type="button"
            onClick={() => (mode === 'ai' ? void handleGenerateAiQuiz() : startFreshProcedural())}
            className="px-5 py-2.5 rounded-lg bg-[var(--ac)] text-[var(--onac)] font-semibold text-sm cursor-pointer"
          >
            {mode === 'ai' ? 'Generate another brand-new AI quiz' : `Deal another fresh ${sprintCount} questions`}
          </button>
        </div>
      )}

      {!aiLoading && !finished && current && (
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs font-mono-num text-[var(--mu)] flex-wrap">
            <span className="flex items-center gap-2 font-sans font-semibold text-[var(--ink)]">
              <SubjectBadge topic={current.topic} size={15} />
              <span>
                {endless ? `Endless Q#${answeredCount + 1}` : `Question ${idx + 1} of ${activeQuestions.length}`}
              </span>
              <span className="text-[var(--mu)]">·</span>
              <span className="text-[var(--mu)]">{current.simName}</span>
            </span>
            <span className="font-bold text-[var(--ac)]">
              Score: {score}/{answeredCount}
            </span>
          </div>

          <h2 className="text-lg font-bold text-[var(--ink)] leading-snug">{current.quiz.q}</h2>

          <div className="space-y-2">
            {current.quiz.o.map((opt, i) => {
              const answered = picked !== null;
              const isRight = i === current.quiz.a;
              const isSelected = picked === i;
              let cls =
                'w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ';
              if (answered) {
                if (isRight) cls += 'border-[var(--ok)] bg-[var(--ok)]/10 text-[var(--ink)]';
                else if (isSelected) cls += 'border-[var(--no)] bg-[var(--no)]/10 text-[var(--ink)]';
                else cls += 'border-[var(--ln)] bg-[var(--bg)] text-[var(--mu)] opacity-70';
              } else {
                cls += 'border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)]';
              }
              return (
                <button key={i} type="button" onClick={() => handleChoose(i)} className={cls}>
                  <span className="font-mono-num mr-2 text-xs text-[var(--mu)]">
                    {String.fromCharCode(65 + i)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="pt-2 space-y-3">
              <div
                role="status"
                className={`p-3 rounded-lg border text-sm flex items-start gap-2 ${
                  picked === current.quiz.a
                    ? 'border-[var(--ok)]/40 bg-[var(--ok)]/10 text-[var(--ok)]'
                    : 'border-[var(--no)]/40 bg-[var(--no)]/10 text-[var(--no)]'
                }`}
              >
                {picked === current.quiz.a ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{current.quiz.w}</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {current.simId ? (
                  <button
                    type="button"
                    onClick={() => onOpenSim(current.simId)}
                    className="text-xs font-semibold text-[var(--ac)] hover:underline cursor-pointer"
                  >
                    Open lab: {current.simName} →
                  </button>
                ) : (
                  <span className="text-xs text-[var(--mu)]">Custom topic: {current.topic}</span>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-4 py-2 rounded-lg bg-[var(--ac)] text-[var(--onac)] text-sm font-semibold cursor-pointer"
                >
                  {mode === 'procedural' && endless
                    ? 'Next random question →'
                    : idx + 1 >= activeQuestions.length
                      ? 'Finish sprint'
                      : 'Next question →'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuizArenaView;
