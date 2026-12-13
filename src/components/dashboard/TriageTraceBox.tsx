import { ShieldCheck } from 'lucide-react';
import type { AnalysisMeta, Language } from '../../types/crisis';

interface TriageTraceBoxProps {
  confidenceNote: string;
  meta: AnalysisMeta;
  language: Language;
}

/**
 * Transparency trace showing how Gemini triaged the report and audited helpline resolution.
 */
export function TriageTraceBox({ confidenceNote, meta, language }: TriageTraceBoxProps) {
  const isHi = language === 'hi';

  return (
    <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F7F8F6] p-3.5 dark:border-[#1E293B] dark:bg-[#070D14]">
      <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
        {isHi ? 'यह प्राथमिकता कैसे तय की गई' : 'How This Was Triaged'}
      </p>
      <p className="mt-1 text-xs text-[#475569] dark:text-[#CBD5E1]">{confidenceNote}</p>
      <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#475569] dark:text-[#CBD5E1]">
        <span>Model: {meta.model}</span>
        <span>Latency: {meta.latencyMs}ms</span>
        <span>{meta.cacheHit ? 'Cache: HIT (0 tokens)' : 'Cache: LIVE'}</span>
        {meta.isDemo && (
          <span className="font-semibold text-[#0F766E] dark:text-[#14B8A6]">DEMO MODE</span>
        )}
        <span className="inline-flex items-center gap-1 font-sans font-semibold text-[#047857] dark:text-[#6EE7B7]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {isHi ? 'सभी नंबर सत्यापित सूची से' : 'Numbers resolved from audited directory'}
        </span>
      </div>
    </div>
  );
}
