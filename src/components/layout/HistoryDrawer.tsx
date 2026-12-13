import { Clock, Trash2, X } from 'lucide-react';
import { useRef } from 'react';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import type { IncidentHistoryItem, Language } from '../../types/crisis';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  items: IncidentHistoryItem[];
  onSelect: (item: IncidentHistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const SEVERITY_CODE: Record<IncidentHistoryItem['analysis']['severity'], string> = {
  critical: 'P0',
  high: 'P1',
  moderate: 'P2',
  low: 'P3',
};

/**
 * Accessible slide-over drawer listing recent triaged incidents from localStorage.
 */
export function HistoryDrawer({
  isOpen,
  onClose,
  language,
  items,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  useDialogA11y(isOpen, drawerRef, onClose);

  if (!isOpen) return null;
  const isHi = language === 'hi';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/60">
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        className="flex h-full w-full max-w-md flex-col border-l border-[#E2E8F0] bg-[#F7F8F6] shadow-2xl dark:border-[#1E293B] dark:bg-[#070D14]"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-5 py-4 dark:border-[#1E293B] dark:bg-[#0F1722]">
          <h2 id="history-title" className="text-lg font-bold text-[#18181B] dark:text-[#F8FAFC]">
            {isHi ? 'पिछली घटनाएं' : 'Saved Incident History'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'इतिहास बंद करें' : 'Close history'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 text-center text-sm text-zinc-600 dark:border-[#1E293B] dark:bg-[#111827] dark:text-slate-300">
              {isHi
                ? 'अभी कोई सहेजी गई रिपोर्ट नहीं है।'
                : 'No incidents saved yet. Analyzed reports appear here for quick reopening.'}
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-2xs dark:border-[#1E293B] dark:bg-[#0F1722]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded bg-[#18181B] px-2 py-0.5 font-mono text-xs font-semibold text-white dark:bg-slate-800 dark:text-[#F8FAFC]">
                    {SEVERITY_CODE[item.analysis.severity]} {item.analysis.crisisCategory}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={isHi ? 'रिपोर्ट हटाएं' : `Delete ${item.analysis.incidentTitle}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-zinc-500 hover:bg-red-50 hover:text-[#B91C1C] dark:text-slate-400 dark:hover:bg-[#450A0A] dark:hover:text-[#FCA5A5]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <h3 className="mt-2 text-sm font-bold text-[#18181B] dark:text-[#F8FAFC]">
                  {item.analysis.incidentTitle}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-slate-300">
                  {item.inputPreview}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-[#1E293B]">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="min-h-[36px] rounded-md bg-zinc-100 px-3 text-xs font-semibold text-[#18181B] hover:bg-zinc-200 dark:bg-slate-800 dark:text-[#F8FAFC] dark:hover:bg-slate-700"
                  >
                    {isHi ? 'खोलें' : 'Open Plan'}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1722]">
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-[44px] w-full rounded-xl border border-red-200 bg-[#FEF2F2] text-sm font-semibold text-[#B91C1C] hover:bg-red-100 dark:border-red-800 dark:bg-[#450A0A] dark:text-[#FCA5A5] dark:hover:bg-red-950"
            >
              {isHi ? 'सभी इतिहास हटाएं' : 'Clear All History'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
