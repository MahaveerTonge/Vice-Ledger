import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS, CHAPTERS } from '../data/gta6Guide';
import {
  ChapterDefinition,
  ChapterId,
  GuideItem,
  ItemCategory,
  ResourceLink,
} from '../types';
import { ChecklistRow } from './ChecklistRow';

interface ChapterGuideViewProps {
  chapter: ChapterDefinition;
  items: GuideItem[];
  completedIds: string[];
  unlockedChapters: ChapterId[];
  itemNotes: Record<string, string>;
  itemLinks: Record<string, ResourceLink[]>;
  onToggleComplete: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onAddItemLink: (itemId: string, label: string, url: string) => boolean;
  onDeleteItemLink: (itemId: string, linkId: string) => void;
  onLockChapter: (chapterId: ChapterId) => void;
  onGoToChapter: (chapterId: ChapterId) => void;
  onOpenAddModal: (chapterId: ChapterId) => void;
  onEditCustomItem: (item: GuideItem) => void;
  onDeleteCustomItem: (id: string) => void;
}

type StatusFilter = 'all' | 'remaining' | 'completed' | 'critical';

const CATEGORY_FILTER_OPTIONS: Array<{ value: ItemCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All Types' },
  { value: 'missable', label: CATEGORY_LABELS.missable },
  { value: 'side-quest', label: CATEGORY_LABELS['side-quest'] },
  { value: 'loot-weapon', label: CATEGORY_LABELS['loot-weapon'] },
  { value: 'vehicle', label: CATEGORY_LABELS.vehicle },
  { value: 'collectible', label: CATEGORY_LABELS.collectible },
  { value: 'exploration', label: CATEGORY_LABELS.exploration },
];

export function ChapterGuideView({
  chapter,
  items,
  completedIds,
  unlockedChapters,
  itemNotes,
  itemLinks,
  onToggleComplete,
  onSaveNote,
  onAddItemLink,
  onDeleteItemLink,
  onLockChapter,
  onGoToChapter,
  onOpenAddModal,
  onEditCustomItem,
  onDeleteCustomItem,
}: ChapterGuideViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState(false);

  const nextChapter = CHAPTERS.find((c) => c.number === chapter.number + 1);

  const stats = useMemo(() => {
    const total = items.length;
    const completed = items.filter((i) => completedIds.includes(i.id)).length;
    const criticalRemaining = items.filter(
      (i) => i.urgency !== 'optional' && !completedIds.includes(i.id)
    ).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, criticalRemaining, percent };
  }, [items, completedIds]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const done = completedIds.includes(item.id);
      if (statusFilter === 'remaining' && done) return false;
      if (statusFilter === 'completed' && !done) return false;
      if (statusFilter === 'critical' && item.urgency === 'optional') return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;

      if (q) {
        const noteText = (itemNotes[item.id] ?? '').toLowerCase();
        const match =
          item.title.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.reward.toLowerCase().includes(q) ||
          item.cutoffLabel.toLowerCase().includes(q) ||
          item.tip.toLowerCase().includes(q) ||
          noteText.includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [items, completedIds, statusFilter, categoryFilter, searchQuery, itemNotes]);

  const groupedSections = useMemo(() => {
    const map = new Map<string, { order: number; groupName: string; items: GuideItem[] }>();
    for (const item of filteredItems) {
      const existing = map.get(item.stageGroup);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(item.stageGroup, {
          order: item.stageOrder,
          groupName: item.stageGroup,
          items: [item],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.order - b.order);
  }, [filteredItems]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || statusFilter !== 'all' || categoryFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="space-y-7 pb-12">
      {/* Chapter Atmospheric Header */}
      <section className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#131722] min-h-[210px] sm:min-h-[240px] flex flex-col justify-end">
        {!bannerError ? (
          <img
            src={chapter.bannerImage}
            alt={`${chapter.title} — ${chapter.region}`}
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
          />
        ) : (
          <div
            className={`absolute inset-0 bg-gradient-to-br ${chapter.fallbackGradient}`}
            aria-hidden="true"
          />
        )}
        {/* Measured Contrast Scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B0D14] via-[#0B0D14]/75 to-[#0B0D14]/30"
          aria-hidden="true"
        />

        {/* Top-Right Re-Lock Action for Chapters 2-5 */}
        {chapter.id !== 'ch1' && (
          <div className="relative z-10 flex justify-end px-5 pt-4">
            <button
              type="button"
              onClick={() => onLockChapter(chapter.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F4F4F6]/90 hover:text-white bg-[#0B0D14]/70 hover:bg-[#0B0D14]/90 border border-white/15 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              Re-lock Spoilers
            </button>
          </div>
        )}

        {/* Header Copy */}
        <div className="relative z-10 p-5 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#D6DAE6]">
              <span className="font-mono tabular-nums text-[#F25C84] font-medium">
                Chapter 0{chapter.number}
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span>{chapter.region}</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {chapter.missionCount} Story Missions
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              {chapter.title}
            </h1>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-left md:text-right">
              <p className="text-xs text-[#D6DAE6]">Chapter Progress</p>
              <p className="font-mono text-lg font-semibold tabular-nums text-white">
                {stats.completed}/{stats.total}{' '}
                <span className="text-sm font-normal text-[#9BA3B8]">
                  ({stats.percent}%)
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Point of No Return Warning Panel (Single-elevation, subtle all-around border) */}
      <section className="rounded-xl bg-[#131722] border border-[#F5B951]/25 p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5B951]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Point of No Return · {chapter.cutoffMission}</span>
          </div>
          {stats.criticalRemaining > 0 ? (
            <span className="font-mono text-xs tabular-nums text-[#F5B951]">
              {stats.criticalRemaining} time-sensitive{' '}
              {stats.criticalRemaining === 1 ? 'item' : 'items'} left
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34D399]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All critical cutoffs cleared
            </span>
          )}
        </div>

        <p className="text-sm text-[#D6DAE6] leading-relaxed">
          {chapter.cutoffSummary}
        </p>

        <p className="text-xs text-[#9BA3B8] leading-relaxed pt-2 border-t border-white/[0.06]">
          <span className="text-[#F4F4F6] font-medium">Save &amp; Cash Note:</span>{' '}
          {chapter.financialOrSaveNote}
        </p>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Live Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B738A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search Chapter ${chapter.number} missables, weapons, locations, or notes...`}
              className="w-full h-10 rounded-lg bg-[#131722] border border-white/[0.08] pl-10 pr-9 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B738A] hover:text-[#F4F4F6]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Segmented Control */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#131722] border border-white/[0.08] self-start overflow-x-auto max-w-full"
            role="group"
            aria-label="Filter by completion status"
          >
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'remaining', label: 'Remaining' },
                { value: 'critical', label: 'Cutoffs Only' },
                { value: 'completed', label: 'Done' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === opt.value
                    ? 'bg-[#1A1F2E] text-[#F4F4F6]'
                    : 'text-[#9BA3B8] hover:text-[#F4F4F6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="group"
          aria-label="Filter by category"
        >
          {CATEGORY_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategoryFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === opt.value
                  ? 'bg-[#F25C84]/15 border-[#F25C84]/50 text-[#F4F4F6]'
                  : 'bg-transparent border-white/[0.08] text-[#9BA3B8] hover:text-[#F4F4F6] hover:border-white/20'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Grouped Checklist Tables */}
      {groupedSections.length > 0 ? (
        <div className="space-y-6">
          {groupedSections.map((group, idx) => {
            const groupDone = group.items.filter((i) =>
              completedIds.includes(i.id)
            ).length;
            return (
              <section key={group.groupName} className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-4 px-1">
                  <h2 className="font-display text-base sm:text-lg font-semibold text-[#F4F4F6]">
                    0{idx + 1}. {group.groupName}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-[#6B738A] shrink-0">
                    {groupDone}/{group.items.length} done
                  </span>
                </div>

                <div className="rounded-xl bg-[#131722] border border-white/[0.08] overflow-hidden">
                  {group.items.map((item) => (
                    <ChecklistRow
                      key={item.id}
                      item={item}
                      isCompleted={completedIds.includes(item.id)}
                      isExpanded={expandedId === item.id}
                      note={itemNotes[item.id] ?? ''}
                      links={itemLinks[item.id] ?? []}
                      onToggleComplete={onToggleComplete}
                      onToggleExpand={(id) =>
                        setExpandedId((prev) => (prev === id ? null : id))
                      }
                      onSaveNote={onSaveNote}
                      onAddLink={(itemId, label, url) =>
                        onAddItemLink(itemId, label, url)
                      }
                      onDeleteLink={onDeleteItemLink}
                      onEditCustom={item.isCustom ? onEditCustomItem : undefined}
                      onDeleteCustom={item.isCustom ? onDeleteCustomItem : undefined}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl bg-[#131722] border border-white/[0.08] p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-[#F4F4F6]">
            No items match your current filters
          </p>
          <p className="text-sm text-[#9BA3B8] max-w-md mx-auto">
            {hasActiveFilters
              ? 'Try clearing your search or switching category filters, or log a new personal tip for this chapter.'
              : 'Add a custom missable, loot find, or video reminder to start tracking.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 text-xs font-medium text-[#F4F4F6] bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenAddModal(chapter.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Custom Item
            </button>
          </div>
        </div>
      )}

      {/* Next Chapter Handoff Footer */}
      {nextChapter && (
        <section className="rounded-xl bg-[#131722] border border-white/[0.08] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#9BA3B8]">Next Story Milestone</p>
            <p className="text-sm font-medium text-[#F4F4F6]">
              {stats.criticalRemaining === 0
                ? `All Chapter ${chapter.number} critical missables are complete.`
                : `${stats.criticalRemaining} critical ${
                    stats.criticalRemaining === 1 ? 'item remains' : 'items remain'
                  } before finishing Chapter ${chapter.number}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGoToChapter(nextChapter.id)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#F4F4F6] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {unlockedChapters.includes(nextChapter.id)
              ? `Continue to Chapter ${nextChapter.number}`
              : `Open Chapter ${nextChapter.number} Gate`}
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </section>
      )}
    </div>
  );
}
