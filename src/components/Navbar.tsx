import React from 'react';
import { ViewMode } from '../types';
import { Flame, Moon, Sun, Volume2, VolumeX, BookOpen, Dumbbell, BarChart3, Compass } from 'lucide-react';

interface NavbarProps {
  view: ViewMode;
  onNavigate: (v: ViewMode) => void;
  streakDays: number;
  xp: number;
  darkMode: boolean;
  soundEnabled: boolean;
  onToggleDark: () => void;
  onToggleSound: () => void;
  reviewCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  view,
  onNavigate,
  streakDays,
  xp,
  darkMode,
  soundEnabled,
  onToggleDark,
  onToggleSound,
  reviewCount,
}) => {
  const navItems: Array<{ id: ViewMode; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'home', label: 'Home', icon: <Compass className="w-4 h-4" /> },
    { id: 'learn', label: 'Learn', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'gym', label: 'Brain Gym', icon: <Dumbbell className="w-4 h-4" /> },
    { id: 'progress', label: 'Progress', icon: <BarChart3 className="w-4 h-4" />, badge: reviewCount > 0 ? reviewCount : undefined },
  ];

  const activeTab = view === 'lesson' ? 'learn' : view === 'review' ? 'progress' : view;

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--bg)]/85 border-b border-[var(--border)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <span className="w-8 h-8 rounded-xl bg-[var(--ink)] text-[var(--bg)] flex items-center justify-center font-display font-bold text-lg shadow-xs group-hover:scale-105 transition-transform">
            ∑
          </span>
          <span className="font-display text-lg font-bold tracking-tight hidden sm:inline">
            Aptitude
          </span>
        </button>

        {/* Primary Nav */}
        <nav className="flex items-center gap-1 bg-[var(--bg-subtle)] p-1 rounded-2xl border border-[var(--border)]">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {item.icon}
                <span className="hidden md:inline">{item.label}</span>
                <span className="md:hidden sr-only">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono-num font-bold bg-[var(--coral)] text-white leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Stats + Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--amber-soft)] border border-[var(--amber-border)] text-[var(--amber)] text-xs font-mono-num font-bold"
            title="Daily streak"
          >
            <Flame className="w-3.5 h-3.5" />
            {streakDays}
          </div>
          <div
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] text-xs font-mono-num font-bold"
            title="Mental XP"
          >
            {xp} <span className="text-[10px] opacity-80">XP</span>
          </div>
          <button
            onClick={onToggleSound}
            className="w-8 h-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer transition-colors"
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-label="Toggle sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleDark}
            className="w-8 h-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer transition-colors"
            title={darkMode ? 'Light mode' : 'Dark mode'}
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
