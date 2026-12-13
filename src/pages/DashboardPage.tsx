import { AlertCircle } from 'lucide-react';
import { DashboardHeroStrip } from '../components/dashboard/DashboardHeroStrip';
import { DashboardResultsPane } from '../components/dashboard/DashboardResultsPane';
import { FollowUpBar } from '../components/dashboard/FollowUpBar';
import { InputStudio } from '../components/dashboard/InputStudio';
import { MobileDashboardBar } from '../components/dashboard/MobileDashboardBar';
import { DEMO_SCENARIOS } from '../data/demoScenarios';
import { getUiCopy } from '../data/i18n';
import type { useCrisisDashboard } from '../hooks/useCrisisDashboard';
import type { GeminiModelId, Language } from '../types/crisis';

interface DashboardPageProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  selectedModel: GeminiModelId;
  serverKeyConfigured: boolean;
  hasSessionKey: boolean;
  onOpenSettings: () => void;
  dashboard: ReturnType<typeof useCrisisDashboard>;
}

/**
 * Responsive Phone and PC Crisis Command Dashboard.
 */
export default function DashboardPage({
  language,
  onLanguageChange,
  selectedModel,
  serverKeyConfigured,
  hasSessionKey,
  onOpenSettings,
  dashboard,
}: DashboardPageProps) {
  const copy = getUiCopy(language);

  const handleLoadFloodDemo = () => {
    const floodScenario = DEMO_SCENARIOS[0];
    if (floodScenario) dashboard.selectScenario(floodScenario);
    dashboard.runOfflineDemo(language);
  };

  return (
    <main id="main-content" className="pb-24 lg:pb-12">
      <DashboardHeroStrip
        language={language}
        selectedModel={selectedModel}
        serverKeyConfigured={serverKeyConfigured}
        hasSessionKey={hasSessionKey}
        isAnalyzing={dashboard.isAnalyzing}
        analysis={dashboard.analysis}
        meta={dashboard.meta}
        hasText={dashboard.text.trim().length > 0}
        imageCount={dashboard.images.length}
        hasAudio={dashboard.voice.audioAttachment !== null}
        onOpenSettings={onOpenSettings}
      />

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 print:p-0 print:max-w-full">
        {dashboard.errorBanner && (
          <div
            role="alert"
            className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-[#FEF2F2] p-4 text-sm text-[#B91C1C] dark:border-red-800 dark:bg-[#450A0A] dark:text-[#FCA5A5]"
          >
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{dashboard.errorBanner}</span>
            </div>
            {dashboard.needsKeyHint && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => dashboard.runOfflineDemo()}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  {copy.demoPreviewAction}
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  {copy.navSettings}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start print:block">
          <div className="no-print space-y-4 lg:col-span-5">
            <InputStudio
              language={language}
              text={dashboard.text}
              location={dashboard.location}
              images={dashboard.images}
              mediaError={dashboard.mediaError}
              activeScenarioId={dashboard.activeScenarioId}
              isAnalyzing={dashboard.isAnalyzing}
              progressStage={dashboard.progressStage}
              voice={dashboard.voice}
              onTextChange={dashboard.setText}
              onLocationChange={dashboard.setLocation}
              onAddImages={dashboard.addImages}
              onRemoveImage={dashboard.removeImage}
              onSelectScenario={dashboard.selectScenario}
              onAnalyze={() => void dashboard.runAnalyze()}
              onCancel={dashboard.cancelAnalyze}
              onRunOfflineDemo={() => dashboard.runOfflineDemo()}
            />
            {dashboard.analysis && (
              <FollowUpBar
                language={language}
                isAnalyzing={dashboard.isAnalyzing}
                onSubmitUpdate={dashboard.submitFollowUp}
              />
            )}
          </div>

          <div id="triage-results-pane" className="space-y-4 lg:col-span-7">
            <DashboardResultsPane
              language={language}
              onLanguageChange={onLanguageChange}
              selectedModel={selectedModel}
              isAnalyzing={dashboard.isAnalyzing}
              loadingStageIndex={dashboard.loadingStageIndex}
              onCancel={dashboard.cancelAnalyze}
              analysis={dashboard.analysis}
              meta={dashboard.meta}
              headingRef={dashboard.resultHeadingRef}
              onToggleStep={dashboard.toggleStep}
              onLoadFloodDemo={handleLoadFloodDemo}
            />
          </div>
        </div>
      </div>

      <MobileDashboardBar language={language} hasResult={dashboard.analysis !== null} />
    </main>
  );
}
