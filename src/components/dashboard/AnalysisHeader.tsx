import { ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import type { RefObject } from 'react';
import { useSpeechGuidance } from '../../hooks/useSpeechGuidance';
import type { AnalysisMeta, CrisisAnalysis, Language, SeverityLevel } from '../../types/crisis';

interface AnalysisHeaderProps {
  headingRef: RefObject<HTMLHeadingElement | null>;
  analysis: CrisisAnalysis;
  meta: AnalysisMeta;
  language: Language;
  onLanguageChange: (language: Language) => void;
}

const SEVERITY_BADGE: Record<SeverityLevel, { code: string; label: string; style: string }> = {
  critical: { code: 'P0', label: 'CRITICAL', style: 'border-red-300 bg-[#FEF2F2] text-[#B91C1C]' },
  high: { code: 'P1', label: 'HIGH', style: 'border-amber-300 bg-[#FFFBEB] text-[#B45309]' },
  moderate: { code: 'P2', label: 'MODERATE', style: 'border-blue-300 bg-[#EFF6FF] text-[#1D4ED8]' },
  low: { code: 'P3', label: 'LOW', style: 'border-emerald-300 bg-[#ECFDF5] text-[#047857]' },
};

/**
 * Triage summary header with P0–P3 badge, transparency trace, and bilingual voice readout.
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
    const stepsText = analysis.actionSteps
      .map((step, i) => `${i + 1}. ${step.instruction}`)
      .join(' ');
    speak(`${analysis.incidentTitle}. ${analysis.summary}. ${stepsText}`, language);
  };

  return (
    <header className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${badge.style}`}
          >
            {badge.code} • {badge.label}
          </span>
          <span className="rounded-md border border-[#E4E4E7] bg-[#F7F6F2] px-2.5 py-1 font-mono text-xs font-semibold uppercase text-zinc-700">
            {analysis.crisisCategory.replace('_', ' ')}
          </span>
          {meta.modalitiesUsed.map((mod) => (
            <span
              key={mod}
              className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] uppercase text-zinc-700"
            >
              {mod}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-0.5">
            <button
              type="button"
              aria-pressed={language === 'en'}
              onClick={() => onLanguageChange('en')}
              className={`min-h-[36px] rounded px-2 text-xs font-semibold ${
                language === 'en' ? 'bg-white text-[#18181B]' : 'text-zinc-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={language === 'hi'}
              onClick={() => onLanguageChange('hi')}
              className={`min-h-[36px] rounded px-2 text-xs font-semibold ${
                language === 'hi' ? 'bg-white text-[#18181B]' : 'text-zinc-600'
              }`}
            >
              हिंदी
            </button>
          </div>

          {isSupported && (
            <button
              type="button"
              onClick={handleToggleSpeech}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#18181B] hover:bg-zinc-50"
            >
              {isSpeaking ? (
                <VolumeX className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#047857]" aria-hidden="true" />
              )}
              {isSpeaking ? (isHi ? 'रोकें' : 'Stop Audio') : isHi ? 'सुनें' : 'Read Aloud'}
            </button>
          )}
        </div>
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 text-xl font-bold tracking-tight text-[#18181B] focus:outline-none"
      >
        {analysis.incidentTitle}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-700">{analysis.summary}</p>

      <div className="mt-4 rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-3">
        <p className="text-xs font-bold text-[#18181B]">
          {isHi ? 'यह प्राथमिकता कैसे तय की गई' : 'How This Was Triaged'}
        </p>
        <p className="mt-1 text-xs text-zinc-700">{analysis.confidenceNote}</p>
        <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-zinc-600">
          <span>Model: {meta.model}</span>
          <span>Latency: {meta.latencyMs}ms</span>
          <span>{meta.cacheHit ? 'Cache: HIT (0 tokens)' : 'Cache: LIVE'}</span>
          {meta.isDemo && <span className="font-semibold text-[#047857]">OFFLINE DEMO</span>}
          <span className="inline-flex items-center gap-1 font-sans font-semibold text-[#047857]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {isHi ? 'सभी नंबर सत्यापित सूची से' : 'Numbers resolved from audited directory'}
          </span>
        </div>
      </div>

      <p className="mt-3 text-xs text-zinc-600">
        {isHi
          ? 'सहायक मार्गदर्शन: गंभीर खतरे में पहले 112 पर कॉल करें।'
          : 'Decision-support guide only. In immediate danger, call 112 first.'}
      </p>
    </header>
  );
}
