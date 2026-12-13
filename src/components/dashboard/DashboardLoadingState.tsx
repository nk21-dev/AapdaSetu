import { CheckCircle2, Circle, Loader2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GeminiModelId, Language } from '../../types/crisis';

interface DashboardLoadingStateProps {
  language: Language;
  selectedModel: GeminiModelId;
  stageIndex: number;
  onCancel: () => void;
}

/**
 * Instant loading skeleton and live stage stepper with elapsed timer and AbortController cancel.
 */
export function DashboardLoadingState({
  language,
  selectedModel,
  stageIndex,
  onCancel,
}: DashboardLoadingStateProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const isHi = language === 'hi';

  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  const stages = isHi
    ? ['1. इनपुट पढ़ा जा रहा है', '2. खतरे और प्राथमिकता का आकलन', '3. सत्यापित हेल्पलाइन जोड़ी जा रही हैं']
    : ['1. Reading inputs', '2. Assessing hazards & urgency', '3. Resolving verified helplines'];

  return (
    <section
      aria-label={isHi ? 'विश्लेषण प्रगति' : 'Crisis analysis in progress'}
      aria-busy="true"
      className="no-print space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#1E293B] dark:bg-[#0F1722]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Loader2
            className="h-5 w-5 animate-spin text-[#0F766E] dark:text-[#14B8A6]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {isHi ? 'Gemini रिपोर्ट तैयार कर रहा है' : 'Triaging crisis report'}
            </h2>
            <p className="font-mono text-xs text-[#475569] dark:text-[#CBD5E1]">
              {selectedModel} ({(elapsedMs / 1000).toFixed(1)}s)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-300 bg-[#FEF2F2] px-3.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-100 dark:border-red-800 dark:bg-[#450A0A] dark:text-[#FCA5A5]"
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
          {isHi ? 'रद्द करें' : 'Cancel'}
        </button>
      </div>

      <ol className="space-y-2.5" aria-live="polite">
        {stages.map((label, idx) => {
          const isDone = idx < stageIndex;
          const isCurrent = idx === stageIndex;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                isCurrent
                  ? 'border-[#0F766E] bg-[#EAF3F1] text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#0F766E]/25 dark:text-[#14B8A6]'
                  : 'border-[#E2E8F0] bg-[#F7F8F6] text-[#475569] dark:border-[#1E293B] dark:bg-[#070D14] dark:text-[#CBD5E1]'
              }`}
            >
              {isDone ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#047857] dark:text-[#6EE7B7]"
                  aria-hidden="true"
                />
              ) : isCurrent ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
              )}
              <span>{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="space-y-3 pt-1" aria-hidden="true">
        <div className="h-20 rounded-xl bg-[#EAF3F1]/70 motion-safe:animate-pulse dark:bg-slate-800/70" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="h-24 rounded-xl bg-[#F7F8F6] motion-safe:animate-pulse dark:bg-slate-800/50" />
          <div className="h-24 rounded-xl bg-[#F7F8F6] motion-safe:animate-pulse dark:bg-slate-800/50" />
        </div>
      </div>
    </section>
  );
}
