import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ExternalLink,
  Link2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { CATEGORY_LABELS, URGENCY_LABELS } from '../data/gta6Guide';
import { GuideItem, LinkSourceType, ResourceLink } from '../types';

interface ChecklistRowProps {
  item: GuideItem;
  isCompleted: boolean;
  isExpanded: boolean;
  note: string;
  links: ResourceLink[];
  onToggleComplete: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onAddLink: (id: string, label: string, url: string) => boolean;
  onDeleteLink: (itemId: string, linkId: string) => void;
  onEditCustom?: (item: GuideItem) => void;
  onDeleteCustom?: (id: string) => void;
}

const SOURCE_LABELS: Record<LinkSourceType, string> = {
  youtube: 'YouTube',
  reddit: 'Reddit',
  guide: 'Guide',
  map: 'Map',
  other: 'Web',
};

export function ChecklistRow({
  item,
  isCompleted,
  isExpanded,
  note,
  links,
  onToggleComplete,
  onToggleExpand,
  onSaveNote,
  onAddLink,
  onDeleteLink,
  onEditCustom,
  onDeleteCustom,
}: ChecklistRowProps) {
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  const urgencyColor =
    item.urgency === 'critical-cutoff'
      ? 'text-[#F5B951]'
      : item.urgency === 'mission-window'
      ? 'text-[#F25C84]'
      : 'text-[#9BA3B8]';

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onAddLink(item.id, linkLabel, linkUrl);
    if (!ok) {
      setLinkError('Enter a valid website, YouTube, or Reddit URL.');
      return;
    }
    setLinkLabel('');
    setLinkUrl('');
    setLinkError(null);
    setShowLinkForm(false);
  };

  return (
    <div className="border-b border-white/[0.06] last:border-b-0">
      {/* Primary Row */}
      <div className="flex items-start gap-3 py-3.5 px-4 sm:px-5 hover:bg-white/[0.02] transition-colors duration-150">
        {/* Touch-friendly Checkbox Button */}
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={`Mark "${item.title}" as ${isCompleted ? 'incomplete' : 'complete'}`}
          onClick={() => onToggleComplete(item.id)}
          className="mt-0.5 -ml-1.5 p-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84] shrink-0"
        >
          <span
            className={`flex items-center justify-center w-5 h-5 rounded-[5px] border transition-colors duration-150 ${
              isCompleted
                ? 'bg-[#F25C84] border-[#F25C84] text-[#0B0D14]'
                : 'border-white/25 bg-transparent hover:border-[#F25C84]/70'
            }`}
          >
            {isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
          </span>
        </button>

        {/* Main Title & Unboxed Inline Metadata */}
        <button
          type="button"
          onClick={() => onToggleExpand(item.id)}
          className="flex-1 min-w-0 text-left space-y-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84] rounded"
        >
          <p
            className={`text-[15px] font-medium leading-snug transition-colors ${
              isCompleted ? 'line-through text-[#6B738A]' : 'text-[#F4F4F6]'
            }`}
          >
            {item.title}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9BA3B8]">
            <span className={`font-medium ${isCompleted ? 'text-[#6B738A]' : urgencyColor}`}>
              {URGENCY_LABELS[item.urgency]}
            </span>
            <span aria-hidden="true" className="text-[#6B738A]">
              ·
            </span>
            <span>{CATEGORY_LABELS[item.category]}</span>
            <span aria-hidden="true" className="text-[#6B738A]">
              ·
            </span>
            <span className="text-[#9BA3B8]">{item.cutoffLabel}</span>
            {item.isCustom && (
              <>
                <span aria-hidden="true" className="text-[#6B738A]">
                  ·
                </span>
                <span className="text-[#F25C84]">Personal Entry</span>
              </>
            )}
            {note.trim().length > 0 && (
              <>
                <span aria-hidden="true" className="text-[#6B738A]">
                  ·
                </span>
                <span className="text-[#F4F4F6]">Note saved</span>
              </>
            )}
            {links.length > 0 && (
              <>
                <span aria-hidden="true" className="text-[#6B738A]">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#F4F4F6]">
                  {links.length} {links.length === 1 ? 'link' : 'links'}
                </span>
              </>
            )}
          </div>
        </button>

        {/* Expand Affordance */}
        <button
          type="button"
          onClick={() => onToggleExpand(item.id)}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Hide item details' : 'Show item details'}
          className="p-2 -mr-1 text-[#9BA3B8] hover:text-[#F4F4F6] rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84]"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-150 ${
              isExpanded ? 'rotate-180 text-[#F4F4F6]' : ''
            }`}
          />
        </button>
      </div>

      {/* Expanded Inline Inspector */}
      {isExpanded && (
        <div className="bg-[#0F131D] border-t border-white/[0.06] px-4 sm:px-5 py-5 pl-12 sm:pl-14 space-y-5">
          {/* Structured Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#6B738A] mb-1">Location</p>
              <p className="text-[#F4F4F6]">{item.location || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-xs text-[#6B738A] mb-1">Reward &amp; Unlock</p>
              <p className="text-[#F4F4F6]">{item.reward || 'Not specified'}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-[#6B738A] mb-1">How Not to Miss It</p>
            <p className="text-sm text-[#D6DAE6] leading-relaxed max-w-3xl">
              {item.tip}
            </p>
          </div>

          {/* Personal Note Editor */}
          <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`note-${item.id}`}
                className="text-xs font-medium text-[#9BA3B8]"
              >
                Personal Note
              </label>
              {note.trim().length > 0 && (
                <span className="text-xs text-[#6B738A]">Saved in browser</span>
              )}
            </div>
            <textarea
              id={`note-${item.id}`}
              rows={2}
              value={note}
              onChange={(e) => onSaveNote(item.id, e.target.value)}
              placeholder="Write a quick reminder, video timestamp, or map cue..."
              className="w-full rounded-lg bg-[#131722] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70 focus:ring-1 focus:ring-[#F25C84]/40 resize-y"
            />
          </div>

          {/* Attached Reference Links */}
          <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#9BA3B8]">
                Saved Videos &amp; Guides
              </p>
              {!showLinkForm && (
                <button
                  type="button"
                  onClick={() => setShowLinkForm(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F25C84] hover:text-[#FF7197] transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Attach Link
                </button>
              )}
            </div>

            {links.length > 0 && (
              <ul className="divide-y divide-white/[0.05]">
                {links.map((lnk) => (
                  <li
                    key={lnk.id}
                    className="py-2 flex items-center justify-between gap-3 text-sm"
                  >
                    <a
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 min-w-0 text-[#F4F4F6] hover:text-[#F25C84] transition-colors"
                    >
                      <Link2 className="w-3.5 h-3.5 text-[#6B738A] shrink-0" />
                      <span className="truncate font-medium">{lnk.label}</span>
                      <span className="text-xs text-[#6B738A] shrink-0">
                        · {SOURCE_LABELS[lnk.sourceType]}
                      </span>
                      <ExternalLink className="w-3 h-3 text-[#6B738A] shrink-0" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onDeleteLink(item.id, lnk.id)}
                      aria-label={`Remove link ${lnk.label}`}
                      className="p-1.5 text-[#6B738A] hover:text-[#F25C84] transition-colors rounded shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {showLinkForm && (
              <form
                onSubmit={handleLinkSubmit}
                className="space-y-2.5 pt-1"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    placeholder="Title (e.g., YouTube location guide)"
                    className="rounded-lg bg-[#131722] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
                  />
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => {
                      setLinkUrl(e.target.value);
                      setLinkError(null);
                    }}
                    placeholder="https://youtube.com/... or reddit.com/..."
                    className="rounded-lg bg-[#131722] border border-white/[0.08] px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#6B738A] focus:outline-none focus:border-[#F25C84]/70"
                    required
                  />
                </div>
                {linkError && (
                  <p className="text-xs text-[#F25C84]">{linkError}</p>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-md transition-colors whitespace-nowrap"
                  >
                    Save Link
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowLinkForm(false);
                      setLinkError(null);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-[#9BA3B8] hover:text-[#F4F4F6] transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Custom Entry Management */}
          {item.isCustom && (onEditCustom || onDeleteCustom) && (
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.06]">
              {onEditCustom && (
                <button
                  type="button"
                  onClick={() => onEditCustom(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#9BA3B8] hover:text-[#F4F4F6] bg-white/[0.04] hover:bg-white/[0.08] rounded-md transition-colors whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Entry
                </button>
              )}
              {onDeleteCustom && (
                <button
                  type="button"
                  onClick={() => onDeleteCustom(item.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F25C84] hover:bg-[#F25C84]/10 rounded-md transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
