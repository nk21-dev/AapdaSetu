import { Send, Sparkles, XCircle } from 'lucide-react';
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
 * Primary Analyze, Cancel, and Offline Demo actions with live progress readout.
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

  return (
    <div className="space-y-2 pt-1">
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          disabled={isAnalyzing}
          onClick={onAnalyze}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#18181B] px-4 text-sm font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {isAnalyzing ? copy.analyzingAction : copy.analyzeAction}
        </button>
        {isAnalyzing ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-[#FEF2F2] px-4 text-sm font-semibold text-[#B91C1C]"
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            {copy.cancelAction}
          </button>
        ) : (
          <button
            type="button"
            onClick={onRunOfflineDemo}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg border border-[#047857] bg-[#ECFDF5] px-4 text-sm font-semibold text-[#047857] hover:bg-emerald-100"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {copy.demoPreviewAction}
          </button>
        )}
      </div>

      {isAnalyzing && progressStage && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] px-3 py-2 font-mono text-xs text-[#18181B]"
        >
          {progressStage}
        </p>
      )}
    </div>
  );
}
