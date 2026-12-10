import React, { useState, useEffect } from 'react';
import { Target, HelpCircle, CheckCircle2, XCircle, Lightbulb, BookOpen, StickyNote, Download, Shuffle, FileText } from 'lucide-react';
import type { SimDef, SimQuiz } from '../types/sim';
import { generateProceduralSimQuestion } from '../utils/quizGenerator';

interface LabSheetProps {
  sim: SimDef;
  vals: Record<string, any>;
  calc: Record<string, any>;
  doneMap: Record<string, boolean>;
  quizAnswers: Record<string, number>;
  onAnswerQuiz: (quizKey: string, choiceIdx: number, correct: boolean) => void;
  changeNote: string;
  labNote: string;
  onSaveLabNote: (note: string) => void;
  onExportNotes: () => void;
  onExportLabReport: () => void;
  teacherMessage?: string;
}

export const LabSheet: React.FC<LabSheetProps> = ({
  sim,
  vals,
  calc,
  doneMap,
  quizAnswers,
  onAnswerQuiz,
  changeNote,
  labNote,
  onSaveLabNote,
  onExportNotes,
  onExportLabReport,
  teacherMessage,
}) => {
  const [hintIdx, setHintIdx] = useState(0);
  const [randomQ, setRandomQ] = useState<{ key: string; quiz: SimQuiz } | null>(null);

  useEffect(() => {
    setHintIdx(0);
    setRandomQ(null);
  }, [sim.id]);

  const handleGenerateRandomQ = () => {
    const q = generateProceduralSimQuestion(sim);
    setRandomQ({ key: `rand_${Date.now()}_${Math.floor(Math.random() * 9999)}`, quiz: q });
  };

  const goalAchieved = sim.goal.ok(vals, calc);

  const renderQuiz = (qKey: string, quiz: SimQuiz) => {
    const fullKey = `${sim.id}:${qKey}`;
    const picked = quizAnswers[fullKey];
    const hasAnswered = picked !== undefined;
    const isCorrect = picked === quiz.a;

    return (
      <div key={qKey} className="p-3.5 rounded-lg border border-[var(--ln)] bg-[var(--bg)] space-y-2.5">
        <p className="text-sm font-semibold text-[var(--ink)]">{quiz.q}</p>
        <div className="grid grid-cols-1 gap-1.5">
          {quiz.o.map((opt, idx) => {
            const selected = picked === idx;
            const right = idx === quiz.a;
            let cls =
              'text-left px-3 py-2 text-sm rounded-md border transition-colors cursor-pointer font-medium ';
            if (hasAnswered) {
              if (right) {
                cls += 'border-[var(--ok)] bg-[var(--ok)]/10 text-[var(--ink)]';
              } else if (selected) {
                cls += 'border-[var(--no)] bg-[var(--no)]/10 text-[var(--ink)]';
              } else {
                cls += 'border-[var(--ln)] bg-[var(--sf)] text-[var(--mu)] opacity-75';
              }
            } else {
              cls += 'border-[var(--ln)] bg-[var(--sf)] text-[var(--ink)] hover:border-[var(--ac)]';
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onAnswerQuiz(qKey, idx, idx === quiz.a)}
                className={cls}
              >
                <span className="font-mono-num mr-2 text-xs text-[var(--mu)]">{String.fromCharCode(65 + idx)}.</span>
                {opt}
              </button>
            );
          })}
        </div>
        {hasAnswered && (
          <p
            role="status"
            className={`text-xs font-medium flex items-start gap-1.5 ${
              isCorrect ? 'text-[var(--ok)]' : 'text-[var(--no)]'
            }`}
          >
            {isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
            <span>
              {isCorrect ? 'Correct — ' : 'Not quite — '}
              {quiz.w}
            </span>
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
      {teacherMessage && (
        <section className="lg:col-span-2 p-4 rounded-xl border border-[var(--ac)] bg-[var(--sf)]">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--ac)] mb-1">
            Teacher Assignment
          </h2>
          <p className="text-sm text-[var(--ink)]">{teacherMessage}</p>
        </section>
      )}

      {/* Goal & Steps */}
      <section className="p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
            <Target className="w-4 h-4 text-[var(--ac)]" />
            Your Goal
          </h2>
          {doneMap[`${sim.id}:goal`] ? (
            <span className="text-xs font-bold text-[var(--ok)] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Goal complete
            </span>
          ) : (
            <span className="text-xs font-medium text-[var(--mu)]">In progress</span>
          )}
        </div>

        <p className="text-sm font-semibold text-[var(--ink)]">{sim.goal.text}</p>
        <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--mu)]">
          {sim.goal.steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>

        <div
          className={`p-2.5 rounded-lg border text-xs font-medium ${
            goalAchieved
              ? 'border-[var(--ok)]/40 bg-[var(--ok)]/10 text-[var(--ok)]'
              : 'border-[var(--ln)] bg-[var(--bg)] text-[var(--mu)]'
          }`}
          role="status"
        >
          {goalAchieved ? 'Goal met! Press the primary action button if you haven’t already to lock it in.' : sim.goal.miss(vals, calc)}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setHintIdx((prev) => Math.min(sim.goal.hints.length, prev + 1))}
            className="px-3 py-1.5 text-xs font-semibold rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[var(--am)]" />
            {hintIdx === 0
              ? 'Show a hint'
              : hintIdx < sim.goal.hints.length
              ? `Next hint (${hintIdx}/${sim.goal.hints.length})`
              : 'All hints shown'}
          </button>
        </div>

        {hintIdx > 0 && (
          <div className="space-y-1.5 pt-1">
            {sim.goal.hints.slice(0, hintIdx).map((h, i) => (
              <p key={i} className="text-xs text-[var(--ink)] bg-[var(--sf-muted)]/70 px-2.5 py-1.5 rounded">
                <span className="font-mono-num font-bold mr-1.5">#{i + 1}</span>
                {h}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Why It Changes + Slider Delta */}
      <section className="p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-3">
        <h2 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-[var(--am)]" />
          Why It Changes
        </h2>
        <p className="text-sm text-[var(--ink)] leading-relaxed">{sim.idea(vals, calc)}</p>
        <div className="p-3 rounded-lg border border-[var(--ln)] bg-[var(--bg)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--mu)] mb-1">
            Live Parameter Delta
          </div>
          <p className="text-xs text-[var(--ink)] font-medium">{changeNote}</p>
        </div>
      </section>

      {/* Predict First */}
      <section className="p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-3">
        <h2 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[var(--tl)]" />
          Predict First
        </h2>
        {renderQuiz('p', sim.predict)}
      </section>

      {/* Check Yourself */}
      <section className="p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
            Check Yourself
          </h2>
          <button
            type="button"
            onClick={handleGenerateRandomQ}
            data-testid="new-random-q-btn"
            className="px-2.5 py-1 text-xs font-semibold rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[var(--ac)]" />
            New Random Question
          </button>
        </div>
        <div className="space-y-3">
          {randomQ && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ac)] font-mono-num">
                Procedural Practice Question
              </div>
              {renderQuiz(randomQ.key, randomQ.quiz)}
            </div>
          )}
          {sim.quiz.map((q, idx) => renderQuiz(String(idx), q))}
        </div>
      </section>

      {/* Lab Notes */}
      <section className="lg:col-span-2 p-4 rounded-xl border border-[var(--ln)] bg-[var(--sf)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--ink)] flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-[var(--ac)]" />
            My Lab Notes
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              data-testid="export-lab-report-btn"
              onClick={onExportLabReport}
              className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ac)]/40 bg-[var(--ac)]/10 text-[var(--ac)] hover:bg-[var(--ac)] hover:text-[var(--onac)] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Download Lab Report (.md)
            </button>
            <button
              type="button"
              onClick={onExportNotes}
              className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export all notes
            </button>
          </div>
        </div>
        <textarea
          rows={3}
          aria-label="Personal lab notes"
          value={labNote}
          onChange={(e) => onSaveLabNote(e.target.value)}
          placeholder="Record your observations, formulas tested, and discoveries in your own words…"
          className="w-full p-3 text-sm rounded-lg border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mu)] focus:outline-none focus:border-[var(--ac)]"
        />
      </section>
    </div>
  );
};
