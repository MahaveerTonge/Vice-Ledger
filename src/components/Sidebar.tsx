import { Bookmark, Database, HardDrive, Lock, X } from 'lucide-react';
import { CHAPTERS } from '../data/gta6Guide';
import { ActiveView, ChapterId, GuideItem } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  unlockedChapters: ChapterId[];
  completedIds: string[];
  allItems: GuideItem[];
  totalSavedLinks: number;
  loggedSaveSlots: number;
  totalSaveSlots: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: ActiveView) => void;
  onOpenBackup: () => void;
}

export function Sidebar({
  activeView,
  unlockedChapters,
  completedIds,
  allItems,
  totalSavedLinks,
  loggedSaveSlots,
  totalSaveSlots,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onOpenBackup,
}: SidebarProps) {
  const unlockedItems = allItems.filter((item) => unlockedChapters.includes(item.chapterId));
  const unlockedCompletedCount = unlockedItems.filter((item) =>
    completedIds.includes(item.id)
  ).length;
  const overallPercent =
    unlockedItems.length > 0
      ? Math.round((unlockedCompletedCount / unlockedItems.length) * 100)
      : 0;

  const handleNavigate = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#0F121B] border-r border-white/[0.08]">
      {/* Brand Zone */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => handleNavigate({ type: 'chapter', chapterId: 'ch1' })}
          className="font-display text-lg font-semibold tracking-tight text-[#F4F4F6] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84] rounded"
        >
          Vice Ledger
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 -mr-2 text-[#9BA3B8] hover:text-[#F4F4F6] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Navigation Body */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-7">
        {/* Campaign Chapters */}
        <div>
          <p className="px-2.5 mb-2 text-xs font-medium text-[#6B738A]">
            Campaign Chapters
          </p>
          <nav className="space-y-1" aria-label="GTA VI Chapters">
            {CHAPTERS.map((chapter) => {
              const isUnlocked = unlockedChapters.includes(chapter.id);
              const isActive =
                activeView.type === 'chapter' && activeView.chapterId === chapter.id;
              const chapterItems = allItems.filter((i) => i.chapterId === chapter.id);
              const doneCount = chapterItems.filter((i) =>
                completedIds.includes(i.id)
              ).length;

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() =>
                    handleNavigate({ type: 'chapter', chapterId: chapter.id })
                  }
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-lg text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84] ${
                    isActive
                      ? 'bg-[#1A1F2E] text-[#F4F4F6]'
                      : 'text-[#9BA3B8] hover:bg-white/[0.04] hover:text-[#F4F4F6]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        isActive
                          ? 'text-[#F25C84] font-semibold'
                          : isUnlocked
                          ? 'text-[#9BA3B8]'
                          : 'text-[#6B738A]'
                      }`}
                    >
                      0{chapter.number}
                    </span>
                    <span className="text-sm font-medium truncate">
                      {isUnlocked ? chapter.title : `Chapter ${chapter.number}`}
                    </span>
                  </div>

                  {isUnlocked ? (
                    <span className="font-mono text-xs tabular-nums text-[#6B738A] shrink-0">
                      {doneCount}/{chapterItems.length}
                    </span>
                  ) : (
                    <Lock
                      className="w-3.5 h-3.5 text-[#6B738A] shrink-0"
                      aria-label="Spoiler locked"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Companion Tools */}
        <div>
          <p className="px-2.5 mb-2 text-xs font-medium text-[#6B738A]">
            Companion Tools
          </p>
          <nav className="space-y-1" aria-label="Companion Tools">
            <button
              type="button"
              onClick={() => handleNavigate({ type: 'links' })}
              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-lg text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84] ${
                activeView.type === 'links'
                  ? 'bg-[#1A1F2E] text-[#F4F4F6]'
                  : 'text-[#9BA3B8] hover:bg-white/[0.04] hover:text-[#F4F4F6]'
              }`}
            >
              <span className="flex items-center gap-2.5 text-sm font-medium whitespace-nowrap">
                <Bookmark
                  className={`w-4 h-4 shrink-0 ${
                    activeView.type === 'links' ? 'text-[#F25C84]' : 'text-[#6B738A]'
                  }`}
                />
                Saved Links
              </span>
              <span className="font-mono text-xs tabular-nums text-[#6B738A]">
                {totalSavedLinks}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate({ type: 'saves' })}
              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-lg text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84] ${
                activeView.type === 'saves'
                  ? 'bg-[#1A1F2E] text-[#F4F4F6]'
                  : 'text-[#9BA3B8] hover:bg-white/[0.04] hover:text-[#F4F4F6]'
              }`}
            >
              <span className="flex items-center gap-2.5 text-sm font-medium whitespace-nowrap">
                <HardDrive
                  className={`w-4 h-4 shrink-0 ${
                    activeView.type === 'saves' ? 'text-[#F25C84]' : 'text-[#6B738A]'
                  }`}
                />
                Save Slots
              </span>
              <span className="font-mono text-xs tabular-nums text-[#6B738A]">
                {loggedSaveSlots}/{totalSaveSlots}
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* Bottom Progress & Backup Footer */}
      <div className="p-4 border-t border-white/[0.08] space-y-3.5 shrink-0">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9BA3B8]">Unlocked Progress</span>
            <span className="font-mono tabular-nums text-[#F4F4F6]">
              {overallPercent}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#F25C84] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${overallPercent / 100})` }}
            />
          </div>
          <p className="text-xs text-[#6B738A] font-mono tabular-nums">
            {unlockedCompletedCount} of {unlockedItems.length} checked ·{' '}
            {unlockedChapters.length}/5 unlocked
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenBackup();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#9BA3B8] hover:text-[#F4F4F6] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84]"
        >
          <Database className="w-3.5 h-3.5 shrink-0" />
          Backup &amp; Restore
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {navContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] h-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
