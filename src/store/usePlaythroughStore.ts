import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SAVE_SLOTS } from '../data/gta6Guide';
import {
  ChapterId,
  GuideItem,
  LinkSourceType,
  PlaythroughState,
  ResourceLink,
  SaveSlotEntry,
} from '../types';

const STORAGE_KEY = 'vice_ledger_playthrough_v1';

const DEFAULT_STATE: PlaythroughState = {
  version: 1,
  unlockedChapters: ['ch1'],
  completedIds: [],
  customItems: [],
  itemNotes: {},
  itemLinks: {},
  vaultLinks: [],
  saveSlots: DEFAULT_SAVE_SLOTS,
};

export function detectSourceType(url: string): LinkSourceType {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('reddit.com') || lower.includes('redd.it')) return 'reddit';
  if (lower.includes('map') || lower.includes('mapgenie') || lower.includes('interactive')) return 'map';
  if (
    lower.includes('ign.com') ||
    lower.includes('gamespot') ||
    lower.includes('polygon') ||
    lower.includes('powerpyx') ||
    lower.includes('wiki') ||
    lower.includes('guide') ||
    lower.includes('blog')
  ) {
    return 'guide';
  }
  return 'other';
}

export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function loadInitialState(): PlaythroughState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PlaythroughState>;
    const unlocked = Array.isArray(parsed.unlockedChapters) && parsed.unlockedChapters.length > 0
      ? (parsed.unlockedChapters.filter((c): c is ChapterId =>
          ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'].includes(c)
        ))
      : (['ch1'] as ChapterId[]);

    if (!unlocked.includes('ch1')) {
      unlocked.unshift('ch1');
    }

    const mergedSlots: SaveSlotEntry[] = DEFAULT_SAVE_SLOTS.map((slot) => {
      const saved = Array.isArray(parsed.saveSlots)
        ? parsed.saveSlots.find((s) => s.id === slot.id)
        : undefined;
      return saved ? { ...slot, ...saved } : slot;
    });

    return {
      version: 1,
      unlockedChapters: unlocked,
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
      itemNotes: parsed.itemNotes && typeof parsed.itemNotes === 'object' ? parsed.itemNotes : {},
      itemLinks: parsed.itemLinks && typeof parsed.itemLinks === 'object' ? parsed.itemLinks : {},
      vaultLinks: Array.isArray(parsed.vaultLinks) ? parsed.vaultLinks : [],
      saveSlots: mergedSlots,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function usePlaythroughStore() {
  const [state, setState] = useState<PlaythroughState>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted sandboxes
    }
  }, [state]);

  const toggleComplete = useCallback((itemId: string) => {
    setState((prev) => {
      const exists = prev.completedIds.includes(itemId);
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((id) => id !== itemId)
          : [...prev.completedIds, itemId],
      };
    });
  }, []);

  const unlockChapter = useCallback((chapterId: ChapterId) => {
    setState((prev) => {
      if (prev.unlockedChapters.includes(chapterId)) return prev;
      return {
        ...prev,
        unlockedChapters: [...prev.unlockedChapters, chapterId],
      };
    });
  }, []);

  const lockChapter = useCallback((chapterId: ChapterId) => {
    if (chapterId === 'ch1') return;
    setState((prev) => ({
      ...prev,
      unlockedChapters: prev.unlockedChapters.filter((id) => id !== chapterId),
    }));
  }, []);

  const addCustomItem = useCallback(
    (
      item: Omit<GuideItem, 'id' | 'isCustom' | 'createdAt' | 'stageGroup' | 'stageOrder'>,
      initialLink?: { label: string; url: string }
    ): GuideItem => {
      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const created: GuideItem = {
        ...item,
        id,
        stageGroup: 'Personal Additions & Saved Tips',
        stageOrder: 99,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const nextLinks = { ...prev.itemLinks };
        if (initialLink?.url) {
          const validUrl = normalizeUrl(initialLink.url);
          if (validUrl) {
            nextLinks[id] = [
              {
                id: `lnk-${Date.now()}`,
                label: initialLink.label.trim() || new URL(validUrl).hostname.replace(/^www\./, ''),
                url: validUrl,
                sourceType: detectSourceType(validUrl),
                chapterId: item.chapterId,
                addedAt: new Date().toISOString(),
              },
            ];
          }
        }
        return {
          ...prev,
          customItems: [created, ...prev.customItems],
          itemLinks: nextLinks,
        };
      });

      return created;
    },
    []
  );

  const updateCustomItem = useCallback(
    (
      id: string,
      updates: Partial<
        Pick<
          GuideItem,
          'title' | 'chapterId' | 'category' | 'urgency' | 'cutoffLabel' | 'location' | 'reward' | 'tip'
        >
      >
    ) => {
      setState((prev) => ({
        ...prev,
        customItems: prev.customItems.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        ),
      }));
    },
    []
  );

  const deleteCustomItem = useCallback((id: string) => {
    let removedItem: GuideItem | undefined;
    let removedLinks: ResourceLink[] | undefined;
    let removedNote: string | undefined;
    let wasCompleted = false;

    setState((prev) => {
      removedItem = prev.customItems.find((i) => i.id === id);
      removedLinks = prev.itemLinks[id];
      removedNote = prev.itemNotes[id];
      wasCompleted = prev.completedIds.includes(id);

      const nextNotes = { ...prev.itemNotes };
      delete nextNotes[id];
      const nextLinks = { ...prev.itemLinks };
      delete nextLinks[id];

      return {
        ...prev,
        customItems: prev.customItems.filter((i) => i.id !== id),
        completedIds: prev.completedIds.filter((cid) => cid !== id),
        itemNotes: nextNotes,
        itemLinks: nextLinks,
      };
    });

    return () => {
      if (!removedItem) return;
      const itemToRestore = removedItem;
      setState((prev) => ({
        ...prev,
        customItems: [itemToRestore, ...prev.customItems],
        completedIds: wasCompleted ? [...prev.completedIds, id] : prev.completedIds,
        itemNotes: removedNote !== undefined ? { ...prev.itemNotes, [id]: removedNote } : prev.itemNotes,
        itemLinks: removedLinks ? { ...prev.itemLinks, [id]: removedLinks } : prev.itemLinks,
      }));
    };
  }, []);

  const setItemNote = useCallback((itemId: string, note: string) => {
    setState((prev) => {
      const next = { ...prev.itemNotes };
      if (!note.trim()) {
        delete next[itemId];
      } else {
        next[itemId] = note;
      }
      return { ...prev, itemNotes: next };
    });
  }, []);

  const addItemLink = useCallback(
    (itemId: string, input: { label: string; url: string; chapterId?: ChapterId }) => {
      const validUrl = normalizeUrl(input.url);
      if (!validUrl) return false;
      const link: ResourceLink = {
        id: `lnk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: input.label.trim() || new URL(validUrl).hostname.replace(/^www\./, ''),
        url: validUrl,
        sourceType: detectSourceType(validUrl),
        chapterId: input.chapterId,
        addedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        itemLinks: {
          ...prev.itemLinks,
          [itemId]: [...(prev.itemLinks[itemId] ?? []), link],
        },
      }));
      return true;
    },
    []
  );

  const deleteItemLink = useCallback((itemId: string, linkId: string) => {
    setState((prev) => ({
      ...prev,
      itemLinks: {
        ...prev.itemLinks,
        [itemId]: (prev.itemLinks[itemId] ?? []).filter((l) => l.id !== linkId),
      },
    }));
  }, []);

  const addVaultLink = useCallback(
    (input: { label: string; url: string; chapterId?: ChapterId; note?: string }) => {
      const validUrl = normalizeUrl(input.url);
      if (!validUrl) return false;
      const link: ResourceLink = {
        id: `vlnk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: input.label.trim() || new URL(validUrl).hostname.replace(/^www\./, ''),
        url: validUrl,
        sourceType: detectSourceType(validUrl),
        chapterId: input.chapterId,
        note: input.note?.trim() || undefined,
        addedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        vaultLinks: [link, ...prev.vaultLinks],
      }));
      return true;
    },
    []
  );

  const deleteVaultLink = useCallback((linkId: string) => {
    setState((prev) => ({
      ...prev,
      vaultLinks: prev.vaultLinks.filter((l) => l.id !== linkId),
    }));
  }, []);

  const toggleSaveSlot = useCallback((slotId: string) => {
    setState((prev) => ({
      ...prev,
      saveSlots: prev.saveSlots.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              isLogged: !slot.isLogged,
              updatedAt: !slot.isLogged ? new Date().toISOString() : slot.updatedAt,
            }
          : slot
      ),
    }));
  }, []);

  const updateSaveSlot = useCallback(
    (slotId: string, updates: Partial<Pick<SaveSlotEntry, 'checkpointNote' | 'defaultLabel'>>) => {
      setState((prev) => ({
        ...prev,
        saveSlots: prev.saveSlots.map((slot) =>
          slot.id === slotId
            ? { ...slot, ...updates, updatedAt: new Date().toISOString() }
            : slot
        ),
      }));
    },
    []
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importBackupJson = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<PlaythroughState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Backup file must contain a valid JSON object.' };
      }
      const unlocked = Array.isArray(parsed.unlockedChapters)
        ? parsed.unlockedChapters.filter((c): c is ChapterId =>
            ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'].includes(c)
          )
        : (['ch1'] as ChapterId[]);
      if (!unlocked.includes('ch1')) unlocked.unshift('ch1');

      const mergedSlots: SaveSlotEntry[] = DEFAULT_SAVE_SLOTS.map((slot) => {
        const saved = Array.isArray(parsed.saveSlots)
          ? parsed.saveSlots.find((s) => s.id === slot.id)
          : undefined;
        return saved ? { ...slot, ...saved } : slot;
      });

      setState({
        version: 1,
        unlockedChapters: unlocked,
        completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
        itemNotes: parsed.itemNotes && typeof parsed.itemNotes === 'object' ? parsed.itemNotes : {},
        itemLinks: parsed.itemLinks && typeof parsed.itemLinks === 'object' ? parsed.itemLinks : {},
        vaultLinks: Array.isArray(parsed.vaultLinks) ? parsed.vaultLinks : [],
        saveSlots: mergedSlots,
      });

      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON. Make sure you selected a Vice Ledger backup file.' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    toggleComplete,
    unlockChapter,
    lockChapter,
    addCustomItem,
    updateCustomItem,
    deleteCustomItem,
    setItemNote,
    addItemLink,
    deleteItemLink,
    addVaultLink,
    deleteVaultLink,
    toggleSaveSlot,
    updateSaveSlot,
    exportBackupJson,
    importBackupJson,
    resetProgress,
  };
}
