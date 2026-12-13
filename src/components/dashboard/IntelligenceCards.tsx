import { AlertTriangle, Eye, HelpCircle, MapPin, Mic, Users } from 'lucide-react';
import type { CrisisAnalysis, Language } from '../../types/crisis';
import { hasGpsCoordinates } from '../../utils/validators';

interface IntelligenceCardsProps {
  analysis: CrisisAnalysis;
  language: Language;
}

/**
 * Structured triage facts with explicit location provenance and responder questions.
 */
export function IntelligenceCards({ analysis, language }: IntelligenceCardsProps) {
  const isHi = language === 'hi';
  const hasGps = hasGpsCoordinates(analysis.extractedLocation);
  const locationBadge = hasGps
    ? isHi
      ? 'ब्राउज़र GPS निर्देशांक'
      : 'Browser GPS Coordinates'
    : isHi
      ? 'उपयोगकर्ता द्वारा दर्ज (असत्यापित)'
      : 'User-Entered Location (Unverified)';

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-2xl border border-red-200 bg-[#FEF2F2] p-4 dark:border-red-800 dark:bg-[#450A0A]/70">
        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#DC2626] dark:text-[#FCA5A5]">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          {isHi ? 'तत्काल खतरा' : 'Immediate Danger'}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-slate-900 dark:text-slate-50">
          {analysis.immediateDanger}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1722]">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            <MapPin className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            {isHi ? 'स्थान व प्रभावित लोग' : 'Location & People'}
          </h3>
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              hasGps
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
            }`}
          >
            {locationBadge}
          </span>
        </div>
        <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-50">
          {analysis.extractedLocation || (isHi ? 'स्थान दर्ज नहीं' : 'Not specified')}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          {analysis.affectedPeople || (isHi ? 'संख्या अनिश्चित' : 'Count not confirmed')}
        </p>
      </div>

      {analysis.visualHazards.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] p-4 dark:border-amber-800 dark:bg-[#451A03]/60">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#D97706] dark:text-[#FCD34D]">
            <Eye className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'तस्वीरों में दिखे खतरे' : 'Visual Hazards Spotted'}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-900 dark:text-slate-50">
            {analysis.visualHazards.map((hazard, i) => (
              <li key={i}>{hazard}</li>
            ))}
          </ul>
        </div>
      )}

      {analysis.voiceTranscript.trim().length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1722]">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            <Mic className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
            {isHi ? 'ऑडियो प्रतिलेख' : 'Voice Note Transcript'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {analysis.voiceTranscript}
          </p>
        </div>
      )}

      {analysis.responderQuestions.length > 0 && (
        <div className="rounded-2xl border border-blue-200 bg-[#EFF6FF] p-4 sm:col-span-2 dark:border-blue-800 dark:bg-[#172554]/70">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1D4ED8] dark:text-[#93C5FD]">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            {isHi
              ? '112 / 108 पर कॉल करते समय तैयार रखें'
              : 'Questions 112 / 108 Responders Will Ask You'}
          </h3>
          <ul className="mt-2 grid list-disc gap-1.5 pl-4 sm:grid-cols-2">
            {analysis.responderQuestions.map((q, i) => (
              <li key={i} className="text-xs font-medium text-slate-900 dark:text-slate-50">
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
