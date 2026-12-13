import { getUiCopy } from '../../data/i18n';
import type { AnalysisMeta, CrisisAnalysis, GeminiModelId, Language } from '../../types/crisis';
import { BentoStatusGrid } from './BentoStatusGrid';
import { CivicRescueEmblem } from './CivicRescueEmblem';

interface DashboardHeroStripProps {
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

/**
 * Mint-Sage hero wash with page title, civic rescue emblem, and 4-tile Bento status strip.
 */
export function DashboardHeroStrip(props: DashboardHeroStripProps) {
  const copy = getUiCopy(props.language);
  const isHi = props.language === 'hi';

  return (
    <section
      aria-label={isHi ? 'संकट कमांड परिचय' : 'Crisis Command overview'}
      className="no-print border-b border-[#E2E8F0] bg-gradient-to-b from-[#EAF3F1] via-[#F2F7F5] to-[#F7F8F6] pb-6 pt-6 dark:border-[#1E293B] dark:from-[#0C1926] dark:via-[#0A131E] dark:to-[#070D14]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-9">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl dark:text-[#F8FAFC]">
                {isHi ? (
                  <>
                    संकट <span className="text-[#0F766E] dark:text-[#14B8A6]">सहायता केंद्र</span>
                  </>
                ) : (
                  <>
                    Crisis <span className="text-[#0F766E] dark:text-[#14B8A6]">Command Desk</span>
                  </>
                )}
              </h1>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-[#CBD5E1]">
                {copy.safetyBanner}
              </p>
            </div>

            <BentoStatusGrid {...props} />
          </div>

          <div className="hidden justify-end lg:col-span-3 lg:flex">
            <CivicRescueEmblem />
          </div>
        </div>
      </div>
    </section>
  );
}
