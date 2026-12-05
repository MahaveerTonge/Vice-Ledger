import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Link2, Plus, Search, Trash2, X } from 'lucide-react';
import { CHAPTERS } from '../data/gta6Guide';
import { ChapterId, GuideItem, LinkSourceType, ResourceLink } from '../types';

interface LinksVaultViewProps {
  vaultLinks: ResourceLink[];
  itemLinks: Record<string, ResourceLink[]>;
  allItems: GuideItem[];
  unlockedChapters: ChapterId[];
  onAddVaultLink: (input: {
    label: string;
    url: string;
    chapterId?: ChapterId;
    note?: string;
  }) => boolean;
  onDeleteVaultLink: (linkId: string) => void;
  onDeleteItemLink: (itemId: string, linkId: string) => void;
  onJumpToChapter: (chapterId: ChapterId) => void;
}

const SOURCE_LABELS: Record<LinkSourceType, string> = {
  youtube: 'YouTube',
  reddit: 'Reddit',
  guide: 'Guide',
  map: 'Map',
  other: 'Web',
};

interface CombinedLinkEntry {
  link: ResourceLink;
  attachedItem?: GuideItem;
}

export function LinksVaultView({
  vaultLinks,
  itemLinks,
  allItems,
  unlockedChapters,
  onAddVaultLink,
  onDeleteVaultLink,
  onDeleteItemLink,
  onJumpToChapter,
}: LinksVaultViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [chapterId, setChapterId] = useState<ChapterId | 'general'>('ch1');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<LinkSourceType | 'all'>('all');

  const combinedLinks = useMemo<CombinedLinkEntry[]>(() => {
    const entries: CombinedLinkEntry[] = [];

    for (const v of vaultLinks) {
      if (!v.chapterId || unlockedChapters.includes(v.chapterId)) {
        entries.push({ link: v });
      }
    }

    const itemById = new Map(allItems.map((i) => [i.id, i]));
    for (const [itemId, links] of Object.entries(itemLinks)) {
      const item = itemById.get(itemId);
      if (!item || !unlockedChapters.includes(item.chapterId)) continue;
      for (const l of links) {
        entries.push({ link: l, attachedItem: item });
      }
    }

    return entries.sort(
      (a, b) =>
        new Date(b.link.addedAt).getTime() - new Date(a.link.addedAt).getTime()
    );
  }, [vaultLinks, itemLinks, allItems, unlockedChapters]);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedLinks.filter(({ link, attachedItem }) => {
      if (sourceFilter !== 'all' && link.sourceType !== sourceFilter) return false;
      if (q) {
        const match =
          link.label.toLowerCase().includes(q) ||
          link.url.toLowerCase().includes(q) ||
          (link.note ?? '').toLowerCase().includes(q) ||
          (attachedItem?.title.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [combinedLinks, searchQuery, sourceFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onAddVaultLink({
      label,
      url,
      chapterId: chapterId === 'general' ? undefined : chapterId,
      note,
    });
    if (!ok) {
      setFormError('Please enter a valid web address (e.g., https://youtube.com/...).');
      return;
    }
    setLabel('');
    setUrl('');
    setNote('');
    setFormError(null);
    setShowAddForm(false);
  };

  const chapterMap = useMemo(
    () => new Map(CHAPTERS.map((c) => [c.id, c])),
    []
  );

  return (
    <div className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono tabular-nums text-[#F25C84]">
            Personal Vault · {combinedLinks.length}{' '}
            {combinedLinks.length === 1 ? 'Saved Link' : 'Saved Links'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#F4F4F6]">
            Saved Videos, Reddit Threads &amp; Guides
          </h1>
          <p className="text-sm text-[#9BA3B8] max-w-2xl">
            Bookmark YouTube walkthroughs, Reddit missables threads, interactive maps,
            and blog tips in one place. Links attached to locked chapters remain hidden
            until unlocked.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 shrink-0" />
          Save Link
        </button>
      </section>

      {/* Inline Add Link Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-[#131722] border border-white/[0.1] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#F4F4F6]">
              Save a New Guide or Video Link
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormError(null);
              }}
              aria-label="Close form"
              className="p-1 text-[#6B738A] hover:text-[#F4F4F6]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="vault-label" className="text-xs font-medium text-[#9BA3B8]">
                Title
              </label>
              <input
                id="vault-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Chapter 1 All Secret Weapons Video"
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vault-url" className="text-xs font-medium text-[#9BA3B8]">
                URL
              </label>
              <input
                id="vault-url"
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setFormError(null);
                }}
                placeholder="https://youtube.com/watch?v=..."
                required
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vault-chapter" className="text-xs font-medium text-[#9BA3B8]">
                Chapter Tag
              </label>
              <select
                id="vault-chapter"
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value as ChapterId | 'general')}
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] focus:outline-none focus:border-[#F25C84]/70"
              >
                <option value="general">General / All Chapters</option>
                {CHAPTERS.filter((c) => unlockedChapters.includes(c.id)).map((c) => (
                  <option key={c.id} value={c.id}>
                    Chapter 0{c.number} — {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vault-note" className="text-xs font-medium text-[#9BA3B8]">
                Quick Note (Optional)
              </label>
              <input
                id="vault-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Check timestamp 4:32 for car trunk location"
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
              />
            </div>
          </div>

          {formError && <p className="text-xs text-[#F25C84]">{formError}</p>}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors whitespace-nowrap"
            >
              Add to Vault
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                setFormError(null);
              }}
              className="px-3 py-2 text-xs font-medium text-[#9BA3B8] hover:text-[#F4F4F6]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Source Filter */}
      {combinedLinks.length > 0 && (
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B738A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved video titles, domains, or notes..."
              className="w-full h-10 rounded-lg bg-[#131722] border border-white/[0.08] pl-10 pr-4 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#131722] border border-white/[0.08] self-start overflow-x-auto max-w-full">
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'youtube', label: 'YouTube' },
                { value: 'reddit', label: 'Reddit' },
                { value: 'guide', label: 'Guides' },
                { value: 'map', label: 'Maps' },
                { value: 'other', label: 'Web' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSourceFilter(opt.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  sourceFilter === opt.value
                    ? 'bg-[#1A1F2E] text-[#F4F4F6]'
                    : 'text-[#9BA3B8] hover:text-[#F4F4F6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Saved Links Table */}
      {filteredLinks.length > 0 ? (
        <div className="rounded-xl bg-[#131722] border border-white/[0.08] divide-y divide-white/[0.06]">
          {filteredLinks.map(({ link, attachedItem }) => {
            const chapterObj = link.chapterId ? chapterMap.get(link.chapterId) : undefined;
            return (
              <div
                key={`${attachedItem?.id ?? 'vault'}-${link.id}`}
                className="p-4 sm:px-5 flex items-start justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[15px] font-medium text-[#F4F4F6] hover:text-[#F25C84] transition-colors max-w-full"
                  >
                    <Link2 className="w-4 h-4 text-[#6B738A] shrink-0" />
                    <span className="truncate">{link.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#6B738A] shrink-0" />
                  </a>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9BA3B8]">
                    <span className="text-[#F5B951] font-medium">
                      {SOURCE_LABELS[link.sourceType]}
                    </span>
                    {chapterObj && (
                      <>
                        <span aria-hidden="true" className="text-[#6B738A]">
                          ·
                        </span>
                        <button
                          type="button"
                          onClick={() => onJumpToChapter(chapterObj.id)}
                          className="hover:text-[#F4F4F6] underline-offset-2 hover:underline"
                        >
                          Chapter 0{chapterObj.number} ({chapterObj.title})
                        </button>
                      </>
                    )}
                    {attachedItem && (
                      <>
                        <span aria-hidden="true" className="text-[#6B738A]">
                          ·
                        </span>
                        <span className="truncate max-w-xs">
                          Attached to: {attachedItem.title}
                        </span>
                      </>
                    )}
                  </div>

                  {link.note && (
                    <p className="text-xs text-[#9BA3B8] pt-1">{link.note}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    attachedItem
                      ? onDeleteItemLink(attachedItem.id, link.id)
                      : onDeleteVaultLink(link.id)
                  }
                  aria-label={`Delete link ${link.label}`}
                  className="p-2 text-[#6B738A] hover:text-[#F25C84] transition-colors rounded-md shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl bg-[#131722] border border-white/[0.08] p-10 text-center space-y-3">
          <div className="w-10 h-10 rounded-lg bg-[#1A1F2E] border border-white/[0.08] mx-auto flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-[#9BA3B8]" />
          </div>
          <p className="font-display text-base font-semibold text-[#F4F4F6]">
            {combinedLinks.length === 0
              ? 'No guide links saved yet'
              : 'No links match your filter'}
          </p>
          <p className="text-sm text-[#9BA3B8] max-w-md mx-auto">
            {combinedLinks.length === 0
              ? 'Save YouTube walkthroughs, Reddit checklists, or blog tips you find online so you never lose track of them mid-chapter.'
              : 'Clear your search or source filter to see all saved resources.'}
          </p>
          <div className="pt-2">
            {combinedLinks.length === 0 ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Your First Link
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSourceFilter('all');
                }}
                className="px-4 py-2 text-xs font-medium text-[#F4F4F6] bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] rounded-lg transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
