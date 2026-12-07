import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, MessageSquareWarning, X } from 'lucide-react';
import {
  ISSUE_CATEGORIES,
  IssueCategoryId,
  buildIssueUrl,
  describeEnvironment,
  useReportContextValue,
} from '../report/reportIssue';

/**
 * Global "Report a problem" button. Lives in the Navbar so it is reachable
 * from every page. The dialog builds a prefilled GitHub issue URL from the
 * current page, the page context registered by the active view, and the
 * browser environment.
 */
export function ReportProblemButton() {
  const [open, setOpen] = useState(false);
  const [categoryId, setCategoryId] = useState<IssueCategoryId>('explanation');
  const [summary, setSummary] = useState('');
  const summaryRef = useRef<HTMLInputElement>(null);
  const context = useReportContextValue();

  const category =
    ISSUE_CATEGORIES.find((c) => c.id === categoryId) ?? ISSUE_CATEGORIES[0];

  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
  const environment = useMemo(() => (open ? describeEnvironment() : ''), [open]);
  const issueUrl = useMemo(
    () =>
      buildIssueUrl({
        category,
        pageUrl,
        context,
        environment,
        summary,
      }),
    [category, pageUrl, context, environment, summary]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => summaryRef.current?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] hover:border-amber-500 transition-colors"
        title="Report a problem with this page"
      >
        <MessageSquareWarning className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Report</span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 bg-black/15 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-problem-title"
              className="w-full max-w-lg my-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl ring-1 ring-black/10 dark:ring-white/15"
            >
              <div className="flex items-start justify-between gap-3 p-4 border-b border-[var(--border)]">
                <div>
                  <h2 id="report-problem-title" className="font-serif-title text-lg font-bold">
                    Report a problem
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Opens a prefilled GitHub issue with this page already filled in.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close report dialog"
                  className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-sm">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">What kind of problem is it?</span>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value as IssueCategoryId)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm"
                  >
                    {ISSUE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <span className="block text-[11px] text-[var(--ink-muted)] leading-relaxed">
                    {category.description}
                  </span>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Short summary (optional)</span>
                  <input
                    ref={summaryRef}
                    type="text"
                    value={summary}
                    maxLength={120}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="e.g. The hint for step 3 rejects a correct move"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm"
                  />
                </label>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] p-2.5 text-[11px] space-y-1">
                  <div className="flex gap-1.5">
                    <span className="font-semibold shrink-0">Page:</span>
                    <span className="font-mono break-all text-[var(--ink-muted)]">{pageUrl}</span>
                  </div>
                  {context && (
                    <div className="flex gap-1.5">
                      <span className="font-semibold shrink-0">Context:</span>
                      <span className="text-[var(--ink-muted)]">{context}</span>
                    </div>
                  )}
                  <div className="text-[var(--ink-muted)]">
                    Browser details are attached automatically.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 p-4 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  Cancel
                </button>
                <a
                  href={issueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="btn-primary text-xs px-3 py-1.5 inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Continue on GitHub
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
