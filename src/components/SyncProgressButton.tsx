import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Share2, Upload, X } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';

/**
 * Moves progress between devices without a backend: the current progress is
 * packed into a short code that can be copied and merged on another device.
 */
export function SyncProgressButton() {
  const { progress, exportProgressCode, importProgressCode } = useProgress();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [incoming, setIncoming] = useState('');
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const savedGames = Object.keys(progress.games).length;

  const openDialog = () => {
    setCode(exportProgressCode());
    setIncoming('');
    setCopied(false);
    setMessage(null);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setMessage({ kind: 'ok', text: 'Sync code copied to the clipboard.' });
    } catch {
      setMessage({
        kind: 'error',
        text: 'Could not copy automatically. Select the code and copy it manually.',
      });
    }
  };

  const mergeCode = () => {
    const result = importProgressCode(incoming);
    if (!result.ok) {
      setMessage({ kind: 'error', text: result.error });
      return;
    }
    setCode(result.code);
    setIncoming('');
    setMessage({
      kind: 'ok',
      text: `Merged ${result.mergedGames} game${result.mergedGames === 1 ? '' : 's'}. This device now has progress for ${result.totalGames} game${result.totalGames === 1 ? '' : 's'}.`,
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-[var(--left)] transition-colors"
        title="Sync progress to another device"
      >
        <Share2 className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Sync</span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-sm overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="sync-progress-title"
              className="w-full max-w-lg my-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 p-4 border-b border-[var(--border)]">
                <div>
                  <h2 id="sync-progress-title" className="font-serif-title text-lg font-bold">
                    Sync progress
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Progress is saved on this device ({savedGames} game
                    {savedGames === 1 ? '' : 's'}). Copy the code below to another device and merge it
                    there.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close sync dialog"
                  className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-4 text-sm">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">Your progress code</span>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="btn-secondary text-xs px-2.5 py-1 inline-flex items-center gap-1"
                    >
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <textarea
                    readOnly
                    value={code}
                    rows={4}
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] font-mono text-[10px] leading-relaxed break-all resize-none"
                    aria-label="Your progress sync code"
                  />
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    This code only contains game progress flags. Keep it private if you care about
                    sharing which games you have played.
                  </p>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-[var(--border)]">
                  <label className="text-xs font-semibold block" htmlFor="sync-import-code">
                    Merge a code from another device
                  </label>
                  <textarea
                    id="sync-import-code"
                    value={incoming}
                    onChange={(e) => setIncoming(e.target.value)}
                    rows={3}
                    placeholder="Paste a progress code here…"
                    className="w-full px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] leading-relaxed break-all resize-none"
                  />
                  <button
                    type="button"
                    onClick={mergeCode}
                    disabled={!incoming.trim()}
                    className="btn-primary text-xs px-3 py-1.5 inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" /> Merge progress
                  </button>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Merging never removes progress: a game stays completed if either device has it.
                  </p>
                </div>

                {message && (
                  <p
                    className={`text-xs rounded-lg px-3 py-2 border ${
                      message.kind === 'ok'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200'
                        : 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/50 dark:border-red-800 dark:text-red-200'
                    }`}
                  >
                    {message.text}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 p-4 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
