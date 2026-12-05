import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Plus, X } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { ChapterGuideView } from './components/ChapterGuideView';
import { CustomItemModal } from './components/CustomItemModal';
import { LinksVaultView } from './components/LinksVaultView';
import { SaveSlotPlannerView } from './components/SaveSlotPlannerView';
import { Sidebar } from './components/Sidebar';
import { SpoilerGate } from './components/SpoilerGate';
import { CHAPTERS, CURATED_GUIDE_ITEMS } from './data/gta6Guide';
import { usePlaythroughStore } from './store/usePlaythroughStore';
import { ActiveView, ChapterId, GuideItem } from './types';

interface ToastState {
  message: string;
  onUndo?: () => void;
}

export default function App() {
  const store = usePlaythroughStore();
  const [activeView, setActiveView] = useState<ActiveView>({
    type: 'chapter',
    chapterId: 'ch1',
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customModalChapter, setCustomModalChapter] = useState<ChapterId>('ch1');
  const [editingItem, setEditingItem] = useState<GuideItem | null>(null);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, onUndo?: () => void) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, onUndo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const allItems = useMemo(
    () => [...CURATED_GUIDE_ITEMS, ...store.state.customItems],
    [store.state.customItems]
  );

  const totalSavedLinks = useMemo(() => {
    const unlocked = new Set(store.state.unlockedChapters);
    const vaultCount = store.state.vaultLinks.filter(
      (l) => !l.chapterId || unlocked.has(l.chapterId)
    ).length;
    const itemById = new Map(allItems.map((i) => [i.id, i]));
    let attachedCount = 0;
    for (const [itemId, links] of Object.entries(store.state.itemLinks)) {
      const item = itemById.get(itemId);
      if (item && unlocked.has(item.chapterId)) {
        attachedCount += links.length;
      }
    }
    return vaultCount + attachedCount;
  }, [allItems, store.state.itemLinks, store.state.unlockedChapters, store.state.vaultLinks]);

  const loggedSaveSlots = useMemo(
    () => store.state.saveSlots.filter((s) => s.isLogged).length,
    [store.state.saveSlots]
  );

  const activeChapter = useMemo(() => {
    if (activeView.type !== 'chapter') return null;
    return CHAPTERS.find((c) => c.id === activeView.chapterId) ?? CHAPTERS[0];
  }, [activeView]);

  const isActiveChapterUnlocked = activeChapter
    ? store.state.unlockedChapters.includes(activeChapter.id)
    : false;

  const activeChapterItems = useMemo(() => {
    if (!activeChapter) return [];
    return allItems.filter((item) => item.chapterId === activeChapter.id);
  }, [allItems, activeChapter]);

  const breadcrumbText = useMemo(() => {
    if (activeView.type === 'links') return 'Saved Links';
    if (activeView.type === 'saves') return 'Save Slots';
    if (!activeChapter) return 'Chapter 01';
    return isActiveChapterUnlocked
      ? `Chapter 0${activeChapter.number} · ${activeChapter.title}`
      : `Chapter 0${activeChapter.number} · Spoiler Shielded`;
  }, [activeChapter, activeView.type, isActiveChapterUnlocked]);

  const handleOpenAddModal = (chapterId?: ChapterId) => {
    const fallbackChapter: ChapterId =
      chapterId ?? (activeView.type === 'chapter' ? activeView.chapterId : 'ch1');
    setEditingItem(null);
    setCustomModalChapter(fallbackChapter);
    setCustomModalOpen(true);
  };

  const handleEditCustomItem = (item: GuideItem) => {
    setEditingItem(item);
    setCustomModalChapter(item.chapterId);
    setCustomModalOpen(true);
  };

  const handleDeleteCustomItem = (id: string) => {
    const undo = store.deleteCustomItem(id);
    showToast('Personal entry deleted.', () => {
      undo();
      setToast(null);
    });
  };

  const handleUnlockChapter = (chapterId: ChapterId) => {
    store.unlockChapter(chapterId);
    const ch = CHAPTERS.find((c) => c.id === chapterId);
    if (ch) {
      showToast(`Chapter ${ch.number} (${ch.title}) unlocked.`);
    }
  };

  const handleLockChapter = (chapterId: ChapterId) => {
    store.lockChapter(chapterId);
    const ch = CHAPTERS.find((c) => c.id === chapterId);
    if (ch) {
      showToast(`Chapter ${ch.number} re-shielded.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D14] text-[#F4F4F6] flex">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activeView={activeView}
        unlockedChapters={store.state.unlockedChapters}
        completedIds={store.state.completedIds}
        allItems={allItems}
        totalSavedLinks={totalSavedLinks}
        loggedSaveSlots={loggedSaveSlots}
        totalSaveSlots={store.state.saveSlots.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectView={setActiveView}
        onOpenBackup={() => setBackupModalOpen(true)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (1-row, contextual breadcrumb + 1 primary CTA) */}
        <header className="sticky top-0 z-30 h-16 bg-[#0B0D14]/90 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#9BA3B8] hover:text-[#F4F4F6] rounded-md shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#6B738A] whitespace-nowrap shrink-0">
                Vice Ledger
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:inline text-[#6B738A] shrink-0"
              >
                /
              </span>
              <span className="font-medium text-[#F4F4F6] truncate">
                {breadcrumbText}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAddModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25C84]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            Add Item
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1060px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
          {activeView.type === 'chapter' && activeChapter && (
            isActiveChapterUnlocked ? (
              <ChapterGuideView
                key={activeChapter.id}
                chapter={activeChapter}
                items={activeChapterItems}
                completedIds={store.state.completedIds}
                unlockedChapters={store.state.unlockedChapters}
                itemNotes={store.state.itemNotes}
                itemLinks={store.state.itemLinks}
                onToggleComplete={store.toggleComplete}
                onSaveNote={store.setItemNote}
                onAddItemLink={(itemId, label, url) => {
                  const ok = store.addItemLink(itemId, {
                    label,
                    url,
                    chapterId: activeChapter.id,
                  });
                  if (ok) showToast('Reference link attached.');
                  return ok;
                }}
                onDeleteItemLink={(itemId, linkId) => {
                  store.deleteItemLink(itemId, linkId);
                  showToast('Link removed.');
                }}
                onLockChapter={handleLockChapter}
                onGoToChapter={(chapterId) =>
                  setActiveView({ type: 'chapter', chapterId })
                }
                onOpenAddModal={handleOpenAddModal}
                onEditCustomItem={handleEditCustomItem}
                onDeleteCustomItem={handleDeleteCustomItem}
              />
            ) : (
              <SpoilerGate
                chapter={activeChapter}
                unlockedChapters={store.state.unlockedChapters}
                allItems={allItems}
                completedIds={store.state.completedIds}
                onUnlock={handleUnlockChapter}
                onGoToChapter={(chapterId) =>
                  setActiveView({ type: 'chapter', chapterId })
                }
              />
            )
          )}

          {activeView.type === 'links' && (
            <LinksVaultView
              vaultLinks={store.state.vaultLinks}
              itemLinks={store.state.itemLinks}
              allItems={allItems}
              unlockedChapters={store.state.unlockedChapters}
              onAddVaultLink={(input) => {
                const ok = store.addVaultLink(input);
                if (ok) showToast('Link saved to vault.');
                return ok;
              }}
              onDeleteVaultLink={(linkId) => {
                store.deleteVaultLink(linkId);
                showToast('Link removed from vault.');
              }}
              onDeleteItemLink={(itemId, linkId) => {
                store.deleteItemLink(itemId, linkId);
                showToast('Link removed.');
              }}
              onJumpToChapter={(chapterId) =>
                setActiveView({ type: 'chapter', chapterId })
              }
            />
          )}

          {activeView.type === 'saves' && (
            <SaveSlotPlannerView
              saveSlots={store.state.saveSlots}
              unlockedChapters={store.state.unlockedChapters}
              onToggleSlot={store.toggleSaveSlot}
              onUpdateSlot={(slotId, updates) => {
                store.updateSaveSlot(slotId, updates);
                showToast('Save slot note updated.');
              }}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Custom Checklist Item Modal */}
      <CustomItemModal
        open={customModalOpen}
        defaultChapterId={customModalChapter}
        unlockedChapters={store.state.unlockedChapters}
        editingItem={editingItem}
        onClose={() => {
          setCustomModalOpen(false);
          setEditingItem(null);
        }}
        onSave={(data, initialLink) => {
          if (editingItem) {
            store.updateCustomItem(editingItem.id, data);
            showToast('Personal entry updated.');
          } else {
            store.addCustomItem(data, initialLink);
            showToast('Added to checklist.');
            if (
              activeView.type !== 'chapter' ||
              activeView.chapterId !== data.chapterId
            ) {
              setActiveView({ type: 'chapter', chapterId: data.chapterId });
            }
          }
        }}
      />

      {/* Backup & Restore Modal */}
      <BackupModal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        onExportJson={store.exportBackupJson}
        onImportJson={store.importBackupJson}
        onResetProgress={store.resetProgress}
        onNotify={(msg) => showToast(msg)}
      />

      {/* Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-lg bg-[#1A1F2E] border border-white/15 text-sm text-[#F4F4F6] shadow-lg"
        >
          <span>{toast.message}</span>
          {toast.onUndo && (
            <button
              type="button"
              onClick={toast.onUndo}
              className="text-xs font-semibold text-[#F25C84] hover:text-[#FF7197] whitespace-nowrap"
            >
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-[#6B738A] hover:text-[#F4F4F6]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
