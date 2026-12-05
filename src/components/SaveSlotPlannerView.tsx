import { useState } from 'react';
import { Check, HardDrive, Lock, Pencil } from 'lucide-react';
import { ChapterId, SaveSlotEntry } from '../types';

interface SaveSlotPlannerViewProps {
  saveSlots: SaveSlotEntry[];
  unlockedChapters: ChapterId[];
  onToggleSlot: (slotId: string) => void;
  onUpdateSlot: (
    slotId: string,
    updates: Partial<Pick<SaveSlotEntry, 'checkpointNote' | 'defaultLabel'>>
  ) => void;
}

function formatSavedTime(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function SaveSlotPlannerView({
  saveSlots,
  unlockedChapters,
  onToggleSlot,
  onUpdateSlot,
}: SaveSlotPlannerViewProps) {
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const permanentSlots = saveSlots.filter((s) => s.kind === 'permanent');
  const rotatingSlots = saveSlots.filter((s) => s.kind === 'rotating');
  const loggedCount = saveSlots.filter((s) => s.isLogged).length;

  const startEditing = (slot: SaveSlotEntry) => {
    setEditingSlotId(slot.id);
    setDraftNote(slot.checkpointNote);
  };

  const commitEdit = (slotId: string) => {
    onUpdateSlot(slotId, { checkpointNote: draftNote.trim() });
    setEditingSlotId(null);
  };

  const renderSlotList = (slots: SaveSlotEntry[]) => (
    <div className="rounded-xl bg-[#131722] border border-white/[0.08] divide-y divide-white/[0.06]">
      {slots.map((slot) => {
        const isSpoilerLocked =
          slot.chapterId !== undefined && !unlockedChapters.includes(slot.chapterId);
        const chapterNum = slot.chapterId ? slot.chapterId.replace('ch', '') : null;

        const displayTitle = isSpoilerLocked
          ? `Chapter ${chapterNum} Anchor Slot (Spoiler Shielded)`
          : slot.defaultLabel;

        const displayNote = isSpoilerLocked
          ? `Unlocks automatically when you reach Chapter ${chapterNum}.`
          : slot.checkpointNote;

        const isEditing = editingSlotId === slot.id && !isSpoilerLocked;

        return (
          <div
            key={slot.id}
            className="px-4 sm:px-5 py-3.5 flex items-start gap-3.5 hover:bg-white/[0.02] transition-colors"
          >
            {/* Slot Logged Checkbox */}
            <button
              type="button"
              disabled={isSpoilerLocked}
              onClick={() => onToggleSlot(slot.id)}
              aria-label={`Mark Save Slot ${slot.slotNumber} as ${
                slot.isLogged ? 'empty' : 'saved'
              }`}
              className="mt-0.5 -ml-1.5 p-1.5 rounded-md disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84] shrink-0"
            >
              <span
                className={`flex items-center justify-center w-5 h-5 rounded-[5px] border transition-colors ${
                  slot.isLogged
                    ? 'bg-[#34D399] border-[#34D399] text-[#0B0D14]'
                    : 'border-white/25 bg-transparent hover:border-[#34D399]/70'
                }`}
              >
                {slot.isLogged && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
              </span>
            </button>

            {/* Slot Number */}
            <span className="font-mono text-xs tabular-nums text-[#9BA3B8] pt-1 w-14 shrink-0">
              Slot {String(slot.slotNumber).padStart(2, '0')}
            </span>

            {/* Slot Info & Inline Note Editor */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <p
                  className={`text-sm font-medium ${
                    isSpoilerLocked ? 'text-[#6B738A]' : 'text-[#F4F4F6]'
                  }`}
                >
                  {displayTitle}
                </p>
                {isSpoilerLocked && (
                  <Lock className="w-3.5 h-3.5 text-[#6B738A] shrink-0" />
                )}
              </div>

              {isEditing ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit(slot.id);
                      if (e.key === 'Escape') setEditingSlotId(null);
                    }}
                    placeholder="Checkpoint detail (mission, cash in Family Savings...)"
                    autoFocus
                    className="flex-1 rounded-md bg-[#0B0D14] border border-white/15 px-3 py-1.5 text-xs text-[#F4F4F6] focus:outline-none focus:border-[#F25C84]/70"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => commitEdit(slot.id)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-md whitespace-nowrap"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSlotId(null)}
                      className="px-2 py-1.5 text-xs text-[#9BA3B8] hover:text-[#F4F4F6]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#9BA3B8]">
                  <span>{displayNote}</span>
                  {slot.isLogged && slot.updatedAt && !isSpoilerLocked && (
                    <>
                      <span aria-hidden="true" className="text-[#6B738A]">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-[#34D399]">
                        Logged {formatSavedTime(slot.updatedAt)}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Edit Button */}
            {!isSpoilerLocked && !isEditing && (
              <button
                type="button"
                onClick={() => startEditing(slot)}
                aria-label={`Edit note for Save Slot ${slot.slotNumber}`}
                className="p-2 text-[#6B738A] hover:text-[#F4F4F6] transition-colors rounded-md shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono tabular-nums text-[#F5B951]">
            No Mission Replay Protection · {loggedCount}/15 Slots Logged
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#F4F4F6]">
            Manual Save-Slot Rotation Planner
          </h1>
          <p className="text-sm text-[#9BA3B8] max-w-2xl">
            Because GTA VI omits a Mission Replay and Chapter Select menu, keep Slots
            01–10 permanently locked at chapter starts and cutoffs, and rotate Slots
            11–15 during daily sessions.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#9BA3B8] shrink-0">
          <HardDrive className="w-4 h-4 text-[#F25C84]" />
          <span className="font-mono tabular-nums text-[#F4F4F6]">
            {loggedCount} active backups
          </span>
        </div>
      </section>

      {/* Permanent Slots */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-4 px-1">
          <h2 className="font-display text-lg font-semibold text-[#F4F4F6]">
            01. Permanent Chapter Anchors (Never Overwrite)
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#6B738A]">
            Slots 01–10
          </span>
        </div>
        {renderSlotList(permanentSlots)}
      </section>

      {/* Rotating Slots */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-4 px-1">
          <h2 className="font-display text-lg font-semibold text-[#F4F4F6]">
            02. Rotating Session Backups
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#6B738A]">
            Slots 11–15
          </span>
        </div>
        {renderSlotList(rotatingSlots)}
      </section>
    </div>
  );
}
