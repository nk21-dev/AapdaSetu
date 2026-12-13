import { useState, type RefObject } from 'react';
import type { AnalysisMeta, CrisisAnalysis, GeminiModelId, Language } from '../../types/crisis';
import { ActionPlanner } from './ActionPlanner';
import { AnalysisHeader } from './AnalysisHeader';
import { DashboardEmptyState } from './DashboardEmptyState';
import { DashboardLoadingState } from './DashboardLoadingState';
import { IntelligenceCards } from './IntelligenceCards';
import { ShareableReportCard } from './ShareableReportCard';
import { VerifiedResourcesPanel } from './VerifiedResourcesPanel';

interface DashboardResultsPaneProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  selectedModel: GeminiModelId;
  isAnalyzing: boolean;
  loadingStageIndex: number;
  onCancel: () => void;
  analysis: CrisisAnalysis | null;
  meta: AnalysisMeta | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onToggleStep: (stepId: string) => void;
  onLoadFloodDemo: () => void;
}

type MobileTab = 'plan' | 'contacts' | 'sitrep';

/**
 * Right command pane displaying live loading skeleton, Dispatch Readiness, or active triage output.
 */
export function DashboardResultsPane({
  language,
  onLanguageChange,
  selectedModel,
  isAnalyzing,
  loadingStageIndex,
  onCancel,
  analysis,
  meta,
  headingRef,
  onToggleStep,
  onLoadFloodDemo,
}: DashboardResultsPaneProps) {
  const isHi = language === 'hi';
  const [mobileTab, setMobileTab] = useState<MobileTab>('plan');

  if (isAnalyzing) {
    return (
      <DashboardLoadingState
        language={language}
        selectedModel={selectedModel}
        stageIndex={loadingStageIndex}
        onCancel={onCancel}
      />
    );
  }

  if (!analysis || !meta) {
    return <DashboardEmptyState language={language} onLoadFloodDemo={onLoadFloodDemo} />;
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
        className="no-print grid grid-cols-3 gap-1 rounded-xl border border-[#E2E8F0] bg-white p-1 lg:hidden dark:border-[#1E293B] dark:bg-[#0F1722]"
      >
        {(['plan', 'contacts', 'sitrep'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={mobileTab === tab}
            onClick={() => setMobileTab(tab)}
            className={`min-h-[44px] rounded-lg text-xs font-semibold ${
              mobileTab === tab ? 'bg-[#0F766E] text-white' : 'text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            {tab === 'plan'
              ? isHi
                ? 'योजना'
                : 'Plan'
              : tab === 'contacts'
                ? isHi
                  ? 'संपर्क'
                  : 'Contacts'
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

      <div className={`${mobileTab === 'contacts' ? 'block' : 'hidden'} lg:block`}>
        <div className="no-print">
          <VerifiedResourcesPanel
            language={language}
            resourceKeys={analysis.recommendedResourceKeys}
            nearbyQueries={analysis.nearbySearchQueries}
            extractedLocation={analysis.extractedLocation}
          />
        </div>
      </div>

      <div className={`print-sitrep-wrap ${mobileTab === 'sitrep' ? 'block' : 'hidden'} lg:block`}>
        <ShareableReportCard analysis={analysis} language={language} />
      </div>
    </>
  );
}
