import React, { useMemo, useState } from 'react';
import {
  Trophy,
  FlaskConical,
  BarChart3,
  CheckCircle2,
  XCircle,
  Download,
  Keyboard,
  ArrowRight,
  RotateCcw,
  Flame,
  Award,
  Shuffle,
  Wand2,
  Infinity as InfinityIcon,
  AlertCircle,
  LayoutGrid,
  Search,
  X,
} from 'lucide-react';
import type { SimDef, SimQuiz } from '../types/sim';
import { MISSIONS } from '../data/missions';
import { SUBJECT_COLORS, SUBJECTS, SIM_BY_ID } from '../data/simsRegistry';
import { DAILY_GOAL, getLast7Days, getScientistRank, type StreakState } from '../utils/streak';
import { SubjectBadge } from './SubjectBadge';
import { generateUnlimitedQuizBatch, shuffleQuizOptions, type ArenaQuestion } from '../utils/quizGenerator';

interface MissionsViewProps {
  doneMap: Record<string, boolean>;
  onOpenSim: (id: string) => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({ doneMap, onOpenSim }) => {
  return (
    <div className="space-y-5">
      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5">
        <h1 className="text-2xl font-bold text-[var(--ink)] flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-[var(--am)]" />
          Guided Learning Missions
        </h1>
        <p className="text-sm text-[var(--mu)] mt-1">
          Curated 4-lab paths connecting core ideas across all {SUBJECTS.length} STEM, computing, photonics, thermodynamics, and data science tracks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MISSIONS.map((m) => {
          const completedSteps = m.simIds.filter((id) => doneMap[`${id}:goal`]).length;
          return (
            <section key={m.id} className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h2 className="text-lg font-bold text-[var(--ink)]">{m.title}</h2>
                  <span className="font-mono-num text-xs font-bold text-[var(--ok)]">
                    {completedSteps}/{m.simIds.length} goals
                  </span>
                </div>
                <p className="text-sm text-[var(--mu)] mb-3">{m.summary}</p>
                <div className="space-y-1.5">
                  {m.simIds.map((id, idx) => {
                    const sim = SIM_BY_ID[id];
                    if (!sim) return null;
                    const goalDone = Boolean(doneMap[`${id}:goal`]);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onOpenSim(id)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--ln)] bg-[var(--bg)] hover:border-[var(--ac)] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <SubjectBadge topic={sim.topic} size={14} />
                          <span className="font-mono-num text-xs text-[var(--mu)]">{idx + 1}.</span>
                          <span className="text-sm font-semibold text-[var(--ink)] truncate">{sim.name}</span>
                        </div>
                        {goalDone ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0" />
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[var(--mu)] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="w-full h-1.5 bg-[var(--gr)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--ok)] transition-all duration-300"
                  style={{ width: `${(completedSteps / m.simIds.length) * 100}%` }}
                />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

interface QuizArenaViewProps {
  sims: SimDef[];
  onOpenSim: (id: string) => void;
  onQuizXp?: (xpDelta: number, label: string) => void;
}

type ArenaMode = 'procedural' | 'ai';

export const QuizArenaView: React.FC<QuizArenaViewProps> = ({ sims, onOpenSim, onQuizXp }) => {
  const [mode, setMode] = useState<ArenaMode>('procedural');
  const [topicFilter, setTopicFilter] = useState('');
  const [sprintCount, setSprintCount] = useState<5 | 10 | 15>(5);
  const [endless, setEndless] = useState(false);

  // Instant Procedural Sprint State
  const [batchToken, setBatchToken] = useState(1);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  // AI Custom Topic Quiz State
  const [customTopic, setCustomTopic] = useState('Quantum Computing & Superposition');
  const [customDiff, setCustomDiff] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Mixed'>('Intermediate');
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
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not generate a custom quiz right now.');
      }
      const list = Array.isArray(data?.questions) ? (data.questions as Array<SimQuiz & { subtopic?: string }>) : [];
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
    } catch (err: any) {
      setAiError(err?.message || 'Unable to connect to the quiz generator.');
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
      // Seamlessly deal another fresh procedural batch while preserving endless streak score!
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
      {/* Arena Header & Mode Switch */}
      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--ink)] flex items-center gap-2.5">
              <FlaskConical className="w-6 h-6 text-[var(--ac)]" />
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
              onClick={() => {
                setMode('procedural');
                resetSprintState();
              }}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'procedural' ? 'bg-[var(--ac)] text-[var(--onac)]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              Instant Infinite
            </button>
            <button
              type="button"
              data-testid="quiz-mode-ai"
              onClick={() => {
                setMode('ai');
                resetSprintState();
              }}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'ai' ? 'bg-[var(--ac)] text-[var(--onac)]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              AI Custom Topic
            </button>
          </div>
        </div>

        {/* Controls per Mode */}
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
                onClick={() => startFreshProcedural(undefined, undefined, true)}
                className={`px-2.5 py-1.5 rounded font-semibold flex items-center gap-1 cursor-pointer ${
                  endless ? 'bg-[var(--am)] text-[#111]' : 'text-[var(--mu)] hover:text-[var(--ink)]'
                }`}
              >
                <InfinityIcon className="w-3.5 h-3.5" />
                Endless
              </button>
            </div>

            <button
              type="button"
              data-testid="new-random-quiz-btn"
              onClick={() => startFreshProcedural()}
              className="px-3 py-2 text-sm font-semibold rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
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
                onChange={(e) => setCustomDiff(e.target.value as any)}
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
                <Wand2 className="w-4 h-4" />
                {aiLoading ? 'Generating…' : 'Generate Fresh Quiz'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--mu)] font-semibold mr-1">Quick ideas:</span>
              {['Thermodynamics & Carnot', 'Laser Interference', 'Machine Learning Overfitting', 'Organic Chemistry', 'Orbital Mechanics'].map((t) => (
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
              <div className="p-2.5 rounded-lg border border-[var(--no)]/40 bg-[var(--no)]/10 text-xs text-[var(--no)] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}
          </form>
        )}
      </div>

      {/* Empty AI state before first generation */}
      {mode === 'ai' && activeQuestions.length === 0 && !aiLoading && (
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-7 text-center space-y-2.5">
          <Wand2 className="w-8 h-8 text-[var(--ac)] mx-auto" />
          <h2 className="text-lg font-bold text-[var(--ink)]">Build a Custom Quiz on Any Topic</h2>
          <p className="text-sm text-[var(--mu)] max-w-md mx-auto">
            Enter any science, math, engineering, or coding concept above and click <strong>Generate Fresh Quiz</strong> to create unique randomized questions every time.
          </p>
        </div>
      )}

      {mode === 'ai' && aiLoading && (
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-8 text-center space-y-2">
          <div className="text-sm font-bold text-[var(--ink)]">Synthesizing fresh randomized questions on “{customTopic}”…</div>
          <p className="text-xs text-[var(--mu)]">Writing numerical & conceptual prompts with shuffled choices.</p>
        </div>
      )}

      {/* Results screen */}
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
            onClick={() => (mode === 'ai' ? handleGenerateAiQuiz() : startFreshProcedural())}
            className="px-5 py-2.5 rounded-lg bg-[var(--ac)] text-[var(--onac)] font-semibold text-sm cursor-pointer"
          >
            {mode === 'ai' ? 'Generate another brand-new AI quiz' : `Deal another fresh ${sprintCount} questions`}
          </button>
        </div>
      )}

      {/* Active Question Card */}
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
                  <span className="font-mono-num mr-2 text-xs text-[var(--mu)]">{String.fromCharCode(65 + i)}.</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="pt-2 space-y-3">
              <div
                className={`p-3 rounded-lg border text-sm flex items-start gap-2 ${
                  picked === current.quiz.a
                    ? 'border-[var(--ok)]/40 bg-[var(--ok)]/10 text-[var(--ok)]'
                    : 'border-[var(--no)]/40 bg-[var(--no)]/10 text-[var(--no)]'
                }`}
              >
                {picked === current.quiz.a ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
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

interface MasteryViewProps {
  sims: SimDef[];
  doneMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  streakState: StreakState;
  onExportNotes: () => void;
  onSelectSubjectInExplore: (topic: string) => void;
}

export const MasteryView: React.FC<MasteryViewProps> = ({
  sims,
  doneMap,
  notesMap,
  streakState,
  onExportNotes,
  onSelectSubjectInExplore,
}) => {
  const totalTasks = sims.length * 3;
  const doneCount = Object.values(doneMap).filter(Boolean).length;
  const notesCount = Object.values(notesMap).filter((n) => n.trim().length > 0).length;
  const rank = getScientistRank(streakState.xp);
  const last7 = getLast7Days(streakState.activeDates);

  return (
    <div className="space-y-5">
      <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[var(--ok)]" />
            Mastery & Streak Dashboard
          </h1>
          <p className="text-sm text-[var(--mu)] mt-1">
            Track daily goals, XP rank, predictions, goals, quizzes, and lab notes across all {SUBJECTS.length} subjects.
          </p>
        </div>
        <button
          type="button"
          onClick={onExportNotes}
          className="px-4 py-2 rounded-lg bg-[var(--ac)] text-[var(--onac)] text-sm font-semibold flex items-center gap-2 hover:opacity-90 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Lab Notes ({notesCount})
        </button>
      </div>

      {/* Streak, Scientist Rank & 7-Day Habit Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <Award className="w-4 h-4 text-[var(--ac)]" />
              <span>{rank.title}</span>
            </div>
            <span className="font-mono-num text-sm font-bold text-[var(--ac)]">{streakState.xp} XP</span>
          </div>
          <div className="w-full h-2 bg-[var(--gr)] rounded-full overflow-hidden">
            <div className="h-full bg-[var(--ac)] transition-all duration-300" style={{ width: `${rank.progressPct}%` }} />
          </div>
          <div className="flex justify-between text-xs text-[var(--mu)] font-mono-num">
            <span>Today: {streakState.todayCount}/{DAILY_GOAL} milestones</span>
            <span>{rank.nextTitle ? `Next: ${rank.nextTitle} (${rank.nextXp} XP)` : 'Top Rank Achieved!'}</span>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <Flame className="w-4 h-4 text-[var(--am)]" />
              <span>7-Day Lab Streak</span>
            </div>
            <span className="font-mono-num text-xs font-bold text-[var(--am)]">
              Current {streakState.streak}d · Best {streakState.bestStreak}d
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {last7.map((d) => (
              <div
                key={d.date}
                className={`py-2 px-1 rounded-lg border text-center ${
                  d.metGoal
                    ? 'border-[var(--ok)] bg-[var(--ok)]/15 text-[var(--ok)]'
                    : d.count > 0
                    ? 'border-[var(--am)] bg-[var(--am)]/10 text-[var(--am)]'
                    : d.isToday
                    ? 'border-[var(--ac)] bg-[var(--bg)] text-[var(--ink)]'
                    : 'border-[var(--ln)] bg-[var(--bg)] text-[var(--mu)]'
                }`}
              >
                <div className="text-[11px] font-bold">{d.label}</div>
                <div className="text-xs font-mono-num mt-0.5 font-semibold">{d.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">Total Milestones</div>
          <div className="text-3xl font-bold font-mono-num text-[var(--ink)] mt-1">
            {doneCount} / {totalTasks}
          </div>
        </div>
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">Study Streak</div>
          <div className="text-3xl font-bold font-mono-num text-[var(--am)] mt-1">
            {streakState.streak} {streakState.streak === 1 ? 'day' : 'days'}
          </div>
        </div>
        <div className="bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">Saved Lab Notes</div>
          <div className="text-3xl font-bold font-mono-num text-[var(--ac)] mt-1">
            {notesCount} {notesCount === 1 ? 'entry' : 'entries'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SUBJECTS.map((topic) => {
          const items = sims.filter((s) => s.topic === topic);
          const total = items.length * 3;
          const done = items.reduce(
            (acc, s) => acc + ['p', 'goal', 'q'].filter((k) => doneMap[`${s.id}:${k}`]).length,
            0
          );
          const pct = total ? Math.round((done / total) * 100) : 0;
          const color = SUBJECT_COLORS[topic] || 'var(--ac)';
          return (
            <button
              key={topic}
              type="button"
              onClick={() => onSelectSubjectInExplore(topic)}
              className="group text-left bg-[var(--sf)] border border-[var(--ln)] hover:border-[var(--ac)] rounded-xl p-4 space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 font-bold text-sm text-[var(--ink)] min-w-0">
                  <SubjectBadge topic={topic} size={16} showFrame />
                  <span className="truncate">{topic}</span>
                </span>
                <span className="font-mono-num text-xs text-[var(--mu)] shrink-0">{items.length} labs</span>
              </div>
              <div className="w-full h-1.5 bg-[var(--gr)] rounded-full overflow-hidden">
                <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: color }} />
              </div>
              <div className="flex justify-between text-xs font-mono-num text-[var(--mu)]">
                <span>
                  {done}/{total} tasks
                </span>
                <span>{pct}%</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  const shortcuts: Array<[string, string]> = [
    ['R', 'Reset current simulation parameters & stage'],
    ['P', 'Pause or resume active animation'],
    [', / .', 'Previous / Next simulation'],
    ['/', 'Focus search bar'],
    ['?', 'Open or close this shortcuts guide'],
  ];
  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-5 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[var(--ac)]" />
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ln)] text-[var(--ink)] cursor-pointer"
          >
            Close
          </button>
        </div>
        <div className="divide-y divide-[var(--ln)] border border-[var(--ln)] rounded-lg overflow-hidden">
          {shortcuts.map(([key, desc]) => (
            <div key={key} className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-sm bg-[var(--bg)]">
              <span className="text-[var(--ink)]">{desc}</span>
              <kbd className="px-2 py-0.5 rounded border border-[var(--ln)] bg-[var(--sf)] font-mono-num text-xs font-bold text-[var(--ink)]">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SubjectAtlasModalProps {
  open: boolean;
  onClose: () => void;
  sims: SimDef[];
  doneMap: Record<string, boolean>;
  onSelectSubject: (topic: string) => void;
}

export const SubjectAtlasModal: React.FC<SubjectAtlasModalProps> = ({
  open,
  onClose,
  sims,
  doneMap,
  onSelectSubject,
}) => {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const visibleSubjects = SUBJECTS.filter((topic) => {
    if (!q) return true;
    if (topic.toLowerCase().includes(q)) return true;
    return sims.some((s) => s.topic === topic && s.name.toLowerCase().includes(q));
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Visual Subject Atlas"
      onClick={onClose}
    >
      <div
        data-testid="subject-atlas-modal"
        className="w-full max-w-5xl max-h-[86vh] bg-[var(--sf)] border border-[var(--ln)] rounded-xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--ln)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--ink)] flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 text-[var(--ac)]" />
              Visual Subject Atlas ({SUBJECTS.length} Disciplines · {sims.length} Labs)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--mu)] mt-0.5">
              Select any scientific or engineering discipline below to open its interactive simulations immediately.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--mu)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter subjects…"
                aria-label="Filter subjects in Atlas"
                className="pl-8 pr-3 py-1.5 text-xs sm:text-sm rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mu)] focus:outline-none focus:border-[var(--ac)]"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Subject Atlas"
              className="p-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[var(--bg)]/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleSubjects.map((topic) => {
              const items = sims.filter((s) => s.topic === topic);
              const total = items.length * 3;
              const done = items.reduce(
                (acc, s) => acc + ['p', 'goal', 'q'].filter((k) => doneMap[`${s.id}:${k}`]).length,
                0
              );
              const pct = total ? Math.round((done / total) * 100) : 0;
              const color = SUBJECT_COLORS[topic] || 'var(--ac)';
              return (
                <button
                  key={topic}
                  type="button"
                  data-testid={`atlas-subject-${topic}`}
                  onClick={() => onSelectSubject(topic)}
                  className="group text-left bg-[var(--sf)] border border-[var(--ln)] hover:border-[var(--ac)] rounded-xl p-3.5 space-y-2.5 transition-all cursor-pointer shadow-2xs hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5 font-bold text-sm text-[var(--ink)] min-w-0">
                      <SubjectBadge topic={topic} size={18} showFrame />
                      <span className="truncate">{topic}</span>
                    </span>
                    <span className="font-mono-num text-xs text-[var(--mu)] shrink-0">{items.length} labs</span>
                  </div>
                  <div className="text-[11px] text-[var(--mu)] truncate">
                    {items.slice(0, 2).map((s) => s.name).join(' · ')}
                  </div>
                  <div className="w-full h-1.5 bg-[var(--gr)] rounded-full overflow-hidden">
                    <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: color }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
