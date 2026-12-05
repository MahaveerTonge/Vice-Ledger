import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_LABELS, CHAPTERS, URGENCY_LABELS } from '../data/gta6Guide';
import { ChapterId, GuideItem, ItemCategory, ItemUrgency } from '../types';

interface CustomItemModalProps {
  open: boolean;
  defaultChapterId: ChapterId;
  unlockedChapters: ChapterId[];
  editingItem?: GuideItem | null;
  onClose: () => void;
  onSave: (
    data: {
      title: string;
      chapterId: ChapterId;
      category: ItemCategory;
      urgency: ItemUrgency;
      cutoffLabel: string;
      location: string;
      reward: string;
      tip: string;
    },
    initialLink?: { label: string; url: string }
  ) => void;
}

export function CustomItemModal({
  open,
  defaultChapterId,
  unlockedChapters,
  editingItem,
  onClose,
  onSave,
}: CustomItemModalProps) {
  const [title, setTitle] = useState('');
  const [chapterId, setChapterId] = useState<ChapterId>(defaultChapterId);
  const [category, setCategory] = useState<ItemCategory>('missable');
  const [urgency, setUrgency] = useState<ItemUrgency>('critical-cutoff');
  const [cutoffLabel, setCutoffLabel] = useState('');
  const [location, setLocation] = useState('');
  const [reward, setReward] = useState('');
  const [tip, setTip] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setTitle(editingItem.title);
      setChapterId(editingItem.chapterId);
      setCategory(editingItem.category);
      setUrgency(editingItem.urgency);
      setCutoffLabel(editingItem.cutoffLabel);
      setLocation(editingItem.location);
      setReward(editingItem.reward);
      setTip(editingItem.tip);
      setLinkLabel('');
      setLinkUrl('');
    } else {
      setTitle('');
      setChapterId(defaultChapterId);
      setCategory('missable');
      setUrgency('critical-cutoff');
      setCutoffLabel('');
      setLocation('');
      setReward('');
      setTip('');
      setLinkLabel('');
      setLinkUrl('');
    }
    setError(null);
  }, [open, editingItem, defaultChapterId]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a title for this checklist item.');
      return;
    }

    onSave(
      {
        title: title.trim(),
        chapterId,
        category,
        urgency,
        cutoffLabel: cutoffLabel.trim() || 'Before chapter ends',
        location: location.trim() || 'Leonida',
        reward: reward.trim() || 'Personal objective',
        tip: tip.trim() || 'Added from personal playthrough notes.',
      },
      !editingItem && linkUrl.trim()
        ? { label: linkLabel.trim(), url: linkUrl.trim() }
        : undefined
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-item-modal-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#131722] border border-white/[0.1] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <h2
            id="custom-item-modal-title"
            className="font-display text-lg font-semibold text-[#F4F4F6]"
          >
            {editingItem ? 'Edit Personal Checklist Entry' : 'Add Custom Missable or Tip'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#9BA3B8] hover:text-[#F4F4F6] rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="item-title" className="text-xs font-medium text-[#9BA3B8]">
              Title
            </label>
            <input
              id="item-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              placeholder="e.g., Grab secret rooftop rifle behind Vice Marina"
              required
              autoFocus
              className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="item-chapter" className="text-xs font-medium text-[#9BA3B8]">
                Chapter
              </label>
              <select
                id="item-chapter"
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value as ChapterId)}
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] focus:outline-none focus:border-[#F25C84]/70"
              >
                {CHAPTERS.map((c) => {
                  const unlocked = unlockedChapters.includes(c.id);
                  return (
                    <option key={c.id} value={c.id}>
                      {unlocked ? `Ch 0${c.number} · ${c.title}` : `Chapter 0${c.number} (Locked)`}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="item-category" className="text-xs font-medium text-[#9BA3B8]">
                Category
              </label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] focus:outline-none focus:border-[#F25C84]/70"
              >
                {(Object.keys(CATEGORY_LABELS) as ItemCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="item-urgency" className="text-xs font-medium text-[#9BA3B8]">
                Timing
              </label>
              <select
                id="item-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as ItemUrgency)}
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] focus:outline-none focus:border-[#F25C84]/70"
              >
                {(Object.keys(URGENCY_LABELS) as ItemUrgency[]).map((key) => (
                  <option key={key} value={key}>
                    {URGENCY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="item-cutoff" className="text-xs font-medium text-[#9BA3B8]">
                Do Before / Mission Window
              </label>
              <input
                id="item-cutoff"
                type="text"
                value={cutoffLabel}
                onChange={(e) => setCutoffLabel(e.target.value)}
                placeholder="e.g., Before Mission #20 (Tourist Trap)"
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="item-location" className="text-xs font-medium text-[#9BA3B8]">
                Location
              </label>
              <input
                id="item-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Key Lento Dock / Rusty Anchor"
                className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="item-reward" className="text-xs font-medium text-[#9BA3B8]">
              Reward / Free Loot (Optional)
            </label>
            <input
              id="item-reward"
              type="text"
              value={reward}
              onChange={(e) => setReward(e.target.value)}
              placeholder="e.g., Unique weapon, free car, outfit, or cash stash"
              className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="item-tip" className="text-xs font-medium text-[#9BA3B8]">
              Guide Tip / Notes
            </label>
            <textarea
              id="item-tip"
              rows={3}
              value={tip}
              onChange={(e) => setTip(e.target.value)}
              placeholder="Write down what triggers it or what not to miss..."
              className="w-full rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70 resize-y"
            />
          </div>

          {!editingItem && (
            <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
              <p className="text-xs font-medium text-[#9BA3B8]">
                Attach Reference Link (Optional — YouTube, Reddit, Blog)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  placeholder="Link title (e.g., Video timestamp)"
                  className="rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
                />
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://youtube.com/..."
                  className="rounded-lg bg-[#0B0D14] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
                />
              </div>
            </div>
          )}

          {error && <p className="text-xs text-[#F25C84]">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#9BA3B8] hover:text-[#F4F4F6] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors whitespace-nowrap"
            >
              {editingItem ? 'Save Changes' : 'Add to Checklist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
