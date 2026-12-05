import { AlertTriangle, ArrowLeft, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { CHAPTERS } from '../data/gta6Guide';
import { ChapterDefinition, ChapterId, GuideItem } from '../types';

interface SpoilerGateProps {
  chapter: ChapterDefinition;
  unlockedChapters: ChapterId[];
  allItems: GuideItem[];
  completedIds: string[];
  onUnlock: (chapterId: ChapterId) => void;
  onGoToChapter: (chapterId: ChapterId) => void;
}

export function SpoilerGate({
  chapter,
  unlockedChapters,
  allItems,
  completedIds,
  onUnlock,
  onGoToChapter,
}: SpoilerGateProps) {
  const prevChapter = CHAPTERS.find((c) => c.number === chapter.number - 1);
  const isPrevUnlocked = prevChapter
    ? unlockedChapters.includes(prevChapter.id)
    : false;

  const remainingCriticalInPrev =
    prevChapter && isPrevUnlocked
      ? allItems.filter(
          (item) =>
            item.chapterId === prevChapter.id &&
            item.urgency !== 'optional' &&
            !completedIds.includes(item.id)
        )
      : [];

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-14">
      <div className="bg-[#131722] border border-white/[0.08] rounded-xl p-6 sm:p-9 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-lg bg-[#1A1F2E] border border-white/[0.08] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-[#F5B951]" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-mono tabular-nums text-[#9BA3B8]">
              Chapter 0{chapter.number} · Spoiler Shield Active
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F4F4F6]">
              Chapter {chapter.number} is hidden until you reach it
            </h1>
            <p className="text-sm text-[#9BA3B8] leading-relaxed">
              Chapter title, region name, mission cutoffs, and missable rewards stay
              redacted so nothing ahead gets spoiled while you play. Search results
              also exclude locked chapters automatically.
            </p>
          </div>
        </div>

        {/* Ready Check for Previous Chapter */}
        {prevChapter && isPrevUnlocked && (
          <div className="border-t border-white/[0.08] pt-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-base font-semibold text-[#F4F4F6]">
                Before You Leave Chapter {prevChapter.number}
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#9BA3B8]">
                {remainingCriticalInPrev.length} critical left
              </span>
            </div>

            {remainingCriticalInPrev.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 text-sm text-[#F5B951]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>
                    You still have{' '}
                    <span className="font-mono tabular-nums font-medium">
                      {remainingCriticalInPrev.length}
                    </span>{' '}
                    time-sensitive or permanent-cutoff items unchecked in Chapter{' '}
                    {prevChapter.number} ({prevChapter.title}).
                  </p>
                </div>

                <ul className="divide-y divide-white/[0.06] border-t border-b border-white/[0.06]">
                  {remainingCriticalInPrev.slice(0, 4).map((item) => (
                    <li
                      key={item.id}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
                    >
                      <span className="text-[#F4F4F6]">{item.title}</span>
                      <span className="text-xs text-[#9BA3B8] shrink-0">
                        {item.cutoffLabel}
                      </span>
                    </li>
                  ))}
                </ul>

                {remainingCriticalInPrev.length > 4 && (
                  <p className="text-xs text-[#6B738A]">
                    And {remainingCriticalInPrev.length - 4} more critical items in
                    Chapter {prevChapter.number}.
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 text-sm text-[#34D399]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <p>
                  Every critical missable in Chapter {prevChapter.number} (
                  {prevChapter.title}) is checked off. You are safe to proceed.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Action Row */}
        <div className="border-t border-white/[0.08] pt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onUnlock(chapter.id)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#131722] focus-visible:ring-[#F25C84]"
          >
            <Unlock className="w-4 h-4 shrink-0" />
            Unlock Chapter {chapter.number}
          </button>

          {prevChapter && (
            <button
              type="button"
              onClick={() => onGoToChapter(prevChapter.id)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F4F4F6] bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              Return to Chapter {prevChapter.number}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
