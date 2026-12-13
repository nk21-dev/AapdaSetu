import { Activity, Cpu, FileStack, ShieldCheck } from 'lucide-react';
import { VERIFIED_RESOURCES } from '../../data/verifiedResources';
import type { AnalysisMeta, CrisisAnalysis, GeminiModelId, Language } from '../../types/crisis';

interface BentoStatusGridProps {
  language: Language;
  selectedModel: GeminiModelId;
  serverKeyConfigured: boolean;
  hasSessionKey: boolean;
  isAnalyzing: boolean;
  analysis: CrisisAnalysis | null;
  meta: AnalysisMeta | null;
  hasText: boolean;
  imageCount: number;
  hasAudio: boolean;
  onOpenSettings: () => void;
}

const SEVERITY_BADGE: Record<CrisisAnalysis['severity'], { label: string; style: string }> = {
  critical: { label: 'Critical P0', style: 'text-[#DC2626] dark:text-[#FCA5A5]' },
  high: { label: 'High P1', style: 'text-[#D97706] dark:text-[#FCD34D]' },
  moderate: { label: 'Moderate P2', style: 'text-[#1D4ED8] dark:text-[#93C5FD]' },
  low: { label: 'Low P3', style: 'text-[#047857] dark:text-[#6EE7B7]' },
};

/**
 * 4-tile Bento status strip displaying triage state, input count, engine, and directory status.
 */
export function BentoStatusGrid({
  language,
  selectedModel,
  serverKeyConfigured,
  hasSessionKey,
  isAnalyzing,
  analysis,
  meta,
  hasText,
  imageCount,
  hasAudio,
  onOpenSettings,
}: BentoStatusGridProps) {
  const isHi = language === 'hi';

  const statusText = isAnalyzing
    ? isHi
      ? 'विश्लेषण जारी'
      : 'Analyzing'
    : analysis
      ? SEVERITY_BADGE[analysis.severity].label
      : isHi
        ? 'तैयार'
        : 'Standby';
  const statusColor = analysis
    ? SEVERITY_BADGE[analysis.severity].style
    : 'text-[#0F172A] dark:text-[#F8FAFC]';

  const parts: string[] = [];
  if (hasText) parts.push(isHi ? 'टेक्स्ट' : 'Text');
  parts.push(
    isHi ? `${imageCount} फ़ोटो` : `${imageCount} ${imageCount === 1 ? 'Photo' : 'Photos'}`,
  );
  if (hasAudio) parts.push(isHi ? 'आवाज़' : 'Voice');

  const modelShort =
    selectedModel === 'gemini-4-hydrogen' ? 'Gemini 4 Hydrogen' : 'Gemini 3.8 Flash';
  const engineState = meta?.isDemo
    ? isHi
      ? 'डेमो पूर्वावलोकन'
      : 'Demo Preview'
    : hasSessionKey
      ? isHi
        ? 'सत्र कुंजी'
        : 'Session Key'
      : serverKeyConfigured
        ? isHi
          ? 'तैयार'
          : 'Ready'
        : isHi
          ? 'कुंजी आवश्यक'
          : 'Needs Key';

  const tileBase =
    'rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-2xs dark:border-[#1E293B] dark:bg-[#0F1722]';

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className={tileBase}>
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
          <Activity className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]" aria-hidden="true" />
          <span>{isHi ? 'ट्रायाज स्थिति' : 'Triage Status'}</span>
        </div>
        <p className={`mt-1.5 font-mono text-sm font-bold ${statusColor}`}>{statusText}</p>
      </div>

      <div className={tileBase}>
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
          <FileStack
            className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#93C5FD]"
            aria-hidden="true"
          />
          <span>{isHi ? 'संलग्न इनपुट' : 'Attached Inputs'}</span>
        </div>
        <p className="mt-1.5 truncate font-mono text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          {parts.join(' + ')}
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenSettings}
        className={`${tileBase} text-left transition-colors hover:border-[#0F766E]/50 dark:hover:border-[#14B8A6]/50`}
      >
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
          <Cpu className="h-3.5 w-3.5 text-[#D97706] dark:text-[#FCD34D]" aria-hidden="true" />
          <span>{isHi ? 'Gemini इंजन' : 'Gemini Engine'}</span>
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          <span>{modelShort}</span>
          <span className="rounded-md bg-[#EAF3F1] px-1.5 py-0.5 text-[11px] font-semibold text-[#0F766E] dark:bg-[#0F766E]/30 dark:text-[#14B8A6]">
            {engineState}
          </span>
        </p>
      </button>

      <div className={tileBase}>
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
          <ShieldCheck
            className="h-3.5 w-3.5 text-[#047857] dark:text-[#6EE7B7]"
            aria-hidden="true"
          />
          <span>{isHi ? 'सत्यापित सूची' : 'Verified Directory'}</span>
        </div>
        <p className="mt-1.5 font-mono text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          {isHi ? `${VERIFIED_RESOURCES.length} हेल्पलाइन` : 'Official Helplines'}
        </p>
      </div>
    </div>
  );
}
