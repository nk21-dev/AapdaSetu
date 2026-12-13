import { Volume2, VolumeX } from 'lucide-react';
import type { RefObject } from 'react';
import { useSpeechGuidance } from '../../hooks/useSpeechGuidance';
import type { AnalysisMeta, CrisisAnalysis, Language, SeverityLevel } from '../../types/crisis';
import { LanguageToggle } from '../layout/LanguageToggle';
import { TriageTraceBox } from './TriageTraceBox';

interface AnalysisHeaderProps {
  headingRef: RefObject<HTMLHeadingElement | null>;
  analysis: CrisisAnalysis;
  meta: AnalysisMeta;
  language: Language;
  onLanguageChange: (language: Language) => void;
}

const SEVERITY_BADGE: Record<SeverityLevel, { code: string; label: string; style: string }> = {
  critical: {
    code: 'P0',
    label: 'CRITICAL',
    style:
      'border-red-300 bg-[#FEF2F2] text-[#B91C1C] dark:border-red-800 dark:bg-[#450A0A] dark:text-[#FCA5A5]',
  },
  high: {
    code: 'P1',
    label: 'HIGH',
    style:
      'border-amber-300 bg-[#FFFBEB] text-[#B45309] dark:border-amber-800 dark:bg-[#451A03] dark:text-[#FCD34D]',
  },
  moderate: {
    code: 'P2',
    label: 'MODERATE',
    style:
      'border-blue-300 bg-[#EFF6FF] text-[#1D4ED8] dark:border-blue-800 dark:bg-[#172554] dark:text-[#93C5FD]',
  },
  low: {
    code: 'P3',
    label: 'LOW',
    style:
      'border-emerald-300 bg-[#ECFDF5] text-[#047857] dark:border-emerald-800 dark:bg-[#064E3B] dark:text-[#6EE7B7]',
  },
};

/**
 * Triage summary header with P0–P3 badge, honest AI triage tag, trace, and speech readout.
 */
export function AnalysisHeader({
  headingRef,
  analysis,
  meta,
  language,
  onLanguageChange,
}: AnalysisHeaderProps) {
  const { isSpeaking, isSupported, speak, stop } = useSpeechGuidance();
  const badge = SEVERITY_BADGE[analysis.severity];
  const isHi = language === 'hi';

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stop();
      return;
    }
    const stepsText = analysis.actionSteps.map((s, i) => `${i + 1}. ${s.instruction}`).join(' ');
    speak(`${analysis.incidentTitle}. ${analysis.summary}. ${stepsText}`, language);
  };

  return (
    <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0F1722]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${badge.style}`}
          >
            {badge.code} {badge.label}
          </span>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {isHi
              ? 'AI द्वारा सुझाई गई प्राथमिकता, आधिकारिक डिस्पैच स्थिति नहीं'
              : 'AI-suggested triage priority, not an official dispatch status'}
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold uppercase text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {analysis.crisisCategory.replace('_', ' ')}
          </span>
          {meta.modalitiesUsed.map((mod) => (
            <span
              key={mod}
              className="rounded-md bg-[#EAF3F1] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#0F766E] dark:bg-teal-900/50 dark:text-teal-300"
            >
              {mod}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle language={language} onLanguageChange={onLanguageChange} compact />
          {isSupported && (
            <button
              type="button"
              onClick={handleToggleSpeech}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {isSpeaking ? (
                <VolumeX className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              )}
              {isSpeaking ? (isHi ? 'रोकें' : 'Stop Audio') : isHi ? 'सुनें' : 'Read Aloud'}
            </button>
          )}
        </div>
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 text-xl font-bold tracking-tight text-slate-900 focus:outline-none dark:text-slate-50"
      >
        {analysis.incidentTitle}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {analysis.summary}
      </p>

      <TriageTraceBox confidenceNote={analysis.confidenceNote} meta={meta} language={language} />

      <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
        {isHi
          ? 'सहायक मार्गदर्शन: गंभीर खतरे में पहले 112 पर कॉल करें।'
          : 'Decision-support guide only. In immediate danger, call 112 first.'}
      </p>
    </header>
  );
}
