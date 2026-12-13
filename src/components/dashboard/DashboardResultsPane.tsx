import { ShieldAlert } from 'lucide-react';
import { useState, type RefObject } from 'react';
import { getUiCopy } from '../../data/i18n';
import type { AnalysisMeta, CrisisAnalysis, Language } from '../../types/crisis';
import { ActionPlanner } from './ActionPlanner';
import { AnalysisHeader } from './AnalysisHeader';
import { IntelligenceCards } from './IntelligenceCards';
import { ShareableReportCard } from './ShareableReportCard';
import { VerifiedResourcesPanel } from './VerifiedResourcesPanel';

interface DashboardResultsPaneProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  analysis: CrisisAnalysis | null;
  meta: AnalysisMeta | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onToggleStep: (stepId: string) => void;
}

type MobileTab = 'plan' | 'help' | 'sitrep';

/**
 * Right command pane displaying triage trace, intelligence cards, planner, helplines, and SitRep.
 */
export function DashboardResultsPane({
  language,
  onLanguageChange,
  analysis,
  meta,
  headingRef,
  onToggleStep,
}: DashboardResultsPaneProps) {
  const copy = getUiCopy(language);
  const isHi = language === 'hi';
  const [mobileTab, setMobileTab] = useState<MobileTab>('plan');

  if (!analysis || !meta) {
    return (
      <section className="no-print rounded-xl border border-[#E4E4E7] bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-9 w-9 text-[#047857]" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-[#18181B]">{copy.emptyStateTitle}</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-600">{copy.emptyStateBody}</p>
      </section>
    );
  }

  return (
    <>
      <div className="no-print">
        <AnalysisHeader
          headingRef={headingRef}
          analysis={analysis}
          meta={meta}
          language={language}
          onLanguageChange={onLanguageChange}
        />
      </div>

      <div
        role="tablist"
        aria-label="Mobile result sections"
        className="no-print grid grid-cols-3 gap-1 rounded-lg border border-[#E4E4E7] bg-white p-1 lg:hidden"
      >
        {(['plan', 'help', 'sitrep'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={mobileTab === tab}
            onClick={() => setMobileTab(tab)}
            className={`min-h-[42px] rounded-md text-xs font-semibold ${
              mobileTab === tab ? 'bg-[#18181B] text-white' : 'text-zinc-700'
            }`}
          >
            {tab === 'plan'
              ? isHi
                ? 'कार्य योजना'
                : 'Action Plan'
              : tab === 'help'
                ? isHi
                  ? 'हेल्पलाइन'
                  : 'Verified Help'
                : isHi
                  ? 'रिपोर्ट'
                  : 'SitRep'}
          </button>
        ))}
      </div>

      <div className={`${mobileTab === 'plan' ? 'block' : 'hidden'} space-y-4 lg:block`}>
        <div className="no-print space-y-4">
          <IntelligenceCards analysis={analysis} language={language} />
          <ActionPlanner
            language={language}
            steps={analysis.actionSteps}
            safetyWarnings={analysis.safetyWarnings}
            onToggleStep={onToggleStep}
          />
        </div>
      </div>

      <div className={`${mobileTab === 'help' ? 'block' : 'hidden'} lg:block`}>
        <div className="no-print">
          <VerifiedResourcesPanel
            language={language}
            resourceKeys={analysis.recommendedResourceKeys}
            nearbyQueries={analysis.nearbySearchQueries}
            extractedLocation={analysis.extractedLocation}
          />
        </div>
      </div>

      <div className={`${mobileTab === 'sitrep' ? 'block' : 'hidden'} lg:block`}>
        <ShareableReportCard analysis={analysis} language={language} />
      </div>
    </>
  );
}
