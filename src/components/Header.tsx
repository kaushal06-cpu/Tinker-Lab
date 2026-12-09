import React from 'react';
import { Compass, DraftingCompass, FlaskConical, Trophy, BarChart3, GraduationCap, Dices, Flame, MessageSquare } from 'lucide-react';

export type ActiveTab = 'explore' | 'missions' | 'quiz' | 'mastery' | 'teacher';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onSurpriseMe: () => void;
  onOpenTutor: () => void;
  tutorOpen?: boolean;
  streakDays: number;
  todayCount: number;
  dailyGoal: number;
  xp: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onSurpriseMe,
  onOpenTutor,
  tutorOpen,
  streakDays,
  todayCount,
  dailyGoal,
  xp,
}) => {
  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'explore', label: 'Explore', icon: <Compass className="w-4 h-4" /> },
    { id: 'missions', label: 'Missions', icon: <Trophy className="w-4 h-4" /> },
    { id: 'quiz', label: 'Quiz Arena', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'mastery', label: 'Mastery', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'teacher', label: 'Teacher', icon: <GraduationCap className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--ln)] bg-[var(--sf)]/95 backdrop-blur-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Zone 1: Tinker Lab Drafting Compass Emblem */}
        <button
          type="button"
          onClick={() => onSelectTab('explore')}
          className="flex items-center gap-2.5 text-left group focus:outline-none cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span
            className="w-9 h-9 rounded-lg bg-[#18181B] text-white border border-[var(--ln)]/50 flex items-center justify-center shadow-xs transition-transform group-hover:scale-105"
            aria-hidden="true"
          >
            <DraftingCompass className="w-5 h-5" />
          </span>
          <span className="font-display font-bold text-lg tracking-tight text-[var(--ink)]">
            Tinker Lab
          </span>
        </button>

        {/* Zone 2: Navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`px-3 py-1.5 text-sm font-semibold rounded-md flex items-center gap-1.5 transition-colors border-b-2 cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[var(--ac)] border-[var(--ac)] bg-[var(--sf-muted)]/75'
                    : 'text-[var(--mu)] border-transparent hover:text-[var(--ink)] hover:bg-[var(--sf-muted)]/50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Streak Readout + Tutor + Tactile "Surprise me" CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('mastery')}
            title={`Daily goal: ${todayCount}/${dailyGoal} · ${xp} XP`}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--ln)] bg-[var(--bg)] text-xs font-mono-num font-semibold text-[var(--ink)] hover:border-[var(--am)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Flame className={`w-3.5 h-3.5 ${todayCount >= dailyGoal ? 'text-[var(--ok)] fill-current' : 'text-[var(--am)]'}`} />
            <span>{streakDays}d</span>
            <span className="text-[var(--mu)]">·</span>
            <span className="text-[var(--ac)]">{xp} XP</span>
          </button>

          <button
            type="button"
            data-testid="tutor-open-btn"
            onClick={onOpenTutor}
            aria-label="Open Study Assistant"
            title="Ask Study Assistant"
            className={`px-2.5 py-1.5 rounded-md border text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tutorOpen
                ? 'border-[var(--ac)] bg-[var(--ac)]/10 text-[var(--ac)]'
                : 'border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)]'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-[var(--ac)]" />
            <span className="hidden sm:inline">Tutor</span>
          </button>

          <button
            type="button"
            onClick={onSurpriseMe}
            className="px-3 sm:px-3.5 py-1.5 rounded-md bg-[var(--ac)] text-[var(--onac)] text-sm font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
          >
            <Dices className="w-4 h-4" />
            <span>Surprise me</span>
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        className="md:hidden grid grid-cols-5 border-t border-[var(--ln)] px-1 py-1 bg-[var(--sf)]"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          const shortLabel = item.id === 'quiz' ? 'Quiz' : item.label;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-1 py-1.5 text-[11px] font-semibold rounded flex flex-col items-center justify-center gap-0.5 ${
                active ? 'text-[var(--ac)] bg-[var(--sf-muted)]' : 'text-[var(--mu)]'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full">{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
