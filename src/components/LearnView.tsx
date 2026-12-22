import React, { useState } from 'react';
import { Track, TrackId, UserProgress } from '../types';
import { ACCENT_MAP, getLessonsByTrack } from '../data/curriculum';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';

interface LearnViewProps {
  tracks: Track[];
  progress: UserProgress;
  onSelectLesson: (lessonId: string) => void;
}

export const LearnView: React.FC<LearnViewProps> = ({ tracks, progress, onSelectLesson }) => {
  const [filter, setFilter] = useState<'all' | TrackId>('all');

  const visibleTracks = filter === 'all' ? tracks : tracks.filter((t) => t.id === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-enter">
      <div className="space-y-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Concept Lab
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
            Short-form visual lessons designed to take 3–4 minutes each. Play with the model, learn one mental rule, and crush 3 quick exercises.
          </p>
        </div>

        {/* Track Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
              filter === 'all'
                ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            All Tracks
          </button>
          {tracks.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
                filter === t.id
                  ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {t.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Track Sections */}
      <div className="space-y-10">
        {visibleTracks.map((track) => {
          const lessons = getLessonsByTrack(track.id);
          const accent = ACCENT_MAP[track.accent];
          const doneCount = lessons.filter((l) => Boolean(progress.completedLessons[l.id])).length;

          return (
            <section key={track.id} className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2 pb-2 border-b border-[var(--border)]">
                <div>
                  <div className={`text-[11px] font-bold uppercase tracking-widest ${accent.text}`}>
                    {track.levelTag}
                  </div>
                  <h2 className="font-display text-2xl font-bold">{track.title}</h2>
                </div>
                <span className="text-xs font-mono-num font-semibold text-[var(--ink-muted)]">
                  {doneCount} / {lessons.length} mastered
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {lessons.map((lesson) => {
                  const done = progress.completedLessons[lesson.id];
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => onSelectLesson(lesson.id)}
                      className="paper-card-hover rounded-3xl p-5 text-left flex flex-col justify-between gap-4 cursor-pointer group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center font-mono-num text-sm font-bold border ${
                              done
                                ? 'bg-[var(--emerald-soft)] text-[var(--emerald)] border-[var(--emerald-border)]'
                                : `${accent.bg} ${accent.text} ${accent.border}`
                            }`}
                          >
                            {done ? <CheckCircle2 className="w-4 h-4" /> : lesson.order}
                          </span>
                          <div>
                            <h3 className="font-bold text-base leading-snug group-hover:text-[var(--accent)] transition-colors">
                              {lesson.title}
                            </h3>
                            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                              {lesson.subtitle}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] font-mono-num pt-2 border-t border-[var(--border)]">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {lesson.durationMin}m
                          </span>
                          <span className="inline-flex items-center gap-1 text-[var(--amber)] font-semibold">
                            <Sparkles className="w-3.5 h-3.5" /> +{lesson.xpReward} XP
                          </span>
                        </div>
                        <span className="font-sans font-semibold text-[var(--ink)] inline-flex items-center gap-1 group-hover:text-[var(--accent)]">
                          {done ? `Best ${done.bestAccuracy}%` : 'Start'} <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
