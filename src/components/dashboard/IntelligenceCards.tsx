import { AlertTriangle, Eye, HelpCircle, MapPin, Mic, Users } from 'lucide-react';
import type { CrisisAnalysis, Language } from '../../types/crisis';

interface IntelligenceCardsProps {
  analysis: CrisisAnalysis;
  language: Language;
}

/**
 * Structured triage facts: immediate danger, location/people, visual hazards, transcript, and 112 prep.
 */
export function IntelligenceCards({ analysis, language }: IntelligenceCardsProps) {
  const isHi = language === 'hi';

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-red-200 bg-[#FEF2F2] p-4">
        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#B91C1C]">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          {isHi ? 'तत्काल खतरा' : 'Immediate Danger'}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-[#18181B]">{analysis.immediateDanger}</p>
      </div>

      <div className="rounded-xl border border-[#E4E4E7] bg-white p-4">
        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-zinc-700">
          <MapPin className="h-4 w-4 text-[#047857]" aria-hidden="true" />
          {isHi ? 'स्थान व प्रभावित लोग' : 'Location & People'}
        </h3>
        <p className="mt-1.5 text-sm font-semibold text-[#18181B]">
          {analysis.extractedLocation || (isHi ? 'स्थान दर्ज नहीं' : 'Not specified')}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-600">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          {analysis.affectedPeople || (isHi ? 'संख्या अनिश्चित' : 'Count not confirmed')}
        </p>
      </div>

      {analysis.visualHazards.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-[#FFFBEB] p-4">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#B45309]">
            <Eye className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'तस्वीरों में दिखे खतरे' : 'Visual Hazards Spotted'}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#18181B]">
            {analysis.visualHazards.map((hazard, i) => (
              <li key={i}>{hazard}</li>
            ))}
          </ul>
        </div>
      )}

      {analysis.voiceTranscript.trim().length > 0 && (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-zinc-700">
            <Mic className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
            {isHi ? 'ऑडियो प्रतिलेख' : 'Voice Note Transcript'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-700">{analysis.voiceTranscript}</p>
        </div>
      )}

      {analysis.responderQuestions.length > 0 && (
        <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-4 sm:col-span-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1D4ED8]">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            {isHi
              ? '112 / 108 पर कॉल करते समय तैयार रखें'
              : 'Questions 112 / 108 Responders Will Ask You'}
          </h3>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {analysis.responderQuestions.map((q, i) => (
              <li key={i} className="text-xs font-medium text-[#18181B]">
                • {q}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
