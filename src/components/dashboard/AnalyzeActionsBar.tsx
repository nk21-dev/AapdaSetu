import { Loader2, Send, Sparkles, XCircle } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { Language } from '../../types/crisis';

interface AnalyzeActionsBarProps {
  language: Language;
  isAnalyzing: boolean;
  progressStage: string;
  onAnalyze: () => void;
  onCancel: () => void;
  onRunOfflineDemo: () => void;
}

/**
 * Single Deep Rescue Teal primary CTA with instant spinner and subtle sample output button.
 */
export function AnalyzeActionsBar({
  language,
  isAnalyzing,
  progressStage,
  onAnalyze,
  onCancel,
  onRunOfflineDemo,
}: AnalyzeActionsBarProps) {
  const copy = getUiCopy(language);
  const isHi = language === 'hi';

  return (
    <div className="space-y-2.5 pt-1">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          disabled={isAnalyzing}
          onClick={onAnalyze}
          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-bold text-white shadow-xs hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-75 dark:bg-teal-700 dark:hover:bg-teal-600"
        >
          {isAnalyzing ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {isAnalyzing ? (isHi ? 'विश्लेषण जारी...' : 'Analyzing...') : copy.analyzeAction}
        </button>

        {isAnalyzing ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-red-300 bg-[#FEF2F2] px-4 text-sm font-semibold text-[#B91C1C] hover:bg-red-100 dark:border-red-800 dark:bg-[#450A0A] dark:text-[#FCA5A5]"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            {copy.cancelAction}
          </button>
        ) : (
          <button
            type="button"
            onClick={onRunOfflineDemo}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Sparkles className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6]" aria-hidden="true" />
            {copy.demoPreviewAction}
          </button>
        )}
      </div>

      {isAnalyzing && progressStage && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#E2E8F0] bg-[#F7F8F6] px-3 py-2 font-mono text-xs text-[#0F172A] dark:border-[#1E293B] dark:bg-[#070D14] dark:text-[#F8FAFC]"
        >
          {progressStage}
        </p>
      )}
    </div>
  );
}
