import { useRef, useState } from 'react';
import { AlertTriangle, Download, RotateCcw, Upload, X } from 'lucide-react';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onResetProgress: () => void;
  onNotify: (message: string) => void;
}

export function BackupModal({
  open,
  onClose,
  onExportJson,
  onImportJson,
  onResetProgress,
  onNotify,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!open) return null;

  const handleDownloadBackup = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `vice-ledger-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Playthrough backup downloaded.');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportJson(content);
      if (!res.ok) {
        setImportError(res.error ?? 'Invalid backup file.');
      } else {
        onNotify('Playthrough restored from backup.');
        onClose();
      }
    };
    reader.onerror = () => {
      setImportError('Could not read the selected file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmingReset(false);
    onNotify('All local progress has been reset to Chapter 1.');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#131722] border border-white/[0.1] p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <h2
            id="backup-modal-title"
            className="font-display text-lg font-semibold text-[#F4F4F6]"
          >
            Backup &amp; Local Storage
          </h2>
          <button
            type="button"
            onClick={() => {
              setConfirmingReset(false);
              setImportError(null);
              onClose();
            }}
            aria-label="Close backup dialog"
            className="p-1.5 text-[#9BA3B8] hover:text-[#F4F4F6] rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#9BA3B8] leading-relaxed">
          Your checklist progress, unlocked chapters, personal notes, saved links, and
          save-slot log are stored automatically in this browser. Download a JSON backup
          anytime to keep a safe copy or transfer devices.
        </p>

        {/* Export / Import Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0B0D14] bg-[#F25C84] hover:bg-[#FF7197] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F4F4F6] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] rounded-lg transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4 shrink-0" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {importError && <p className="text-xs text-[#F25C84]">{importError}</p>}

        {/* Guarded Reset Section */}
        <div className="border-t border-white/[0.08] pt-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F4F4F6]">Start Fresh Playthrough</p>
              <p className="text-xs text-[#6B738A]">
                Clears all checked items, notes, custom entries, and re-locks Chapters 2–5.
              </p>
            </div>
            {!confirmingReset && (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F5B951] hover:bg-[#F5B951]/10 border border-[#F5B951]/30 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {confirmingReset && (
            <div className="rounded-lg bg-[#0B0D14] border border-[#F5B951]/30 p-3.5 space-y-3">
              <div className="flex items-start gap-2 text-xs text-[#F5B951]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  This permanently erases your local browser data. Export a JSON backup
                  first if you might want it later.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="px-3.5 py-1.5 text-xs font-medium text-[#0B0D14] bg-[#F5B951] hover:bg-[#F5B951]/90 rounded-md whitespace-nowrap"
                >
                  Yes, Reset Everything
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#9BA3B8] hover:text-[#F4F4F6]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
