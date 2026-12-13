import { AlertCircle } from 'lucide-react';
import { DashboardResultsPane } from '../components/dashboard/DashboardResultsPane';
import { FollowUpBar } from '../components/dashboard/FollowUpBar';
import { InputStudio } from '../components/dashboard/InputStudio';
import { MobileDashboardBar } from '../components/dashboard/MobileDashboardBar';
import { getUiCopy } from '../data/i18n';
import type { useCrisisDashboard } from '../hooks/useCrisisDashboard';
import type { Language } from '../types/crisis';

interface DashboardPageProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onOpenSettings: () => void;
  dashboard: ReturnType<typeof useCrisisDashboard>;
}

/**
 * Responsive Phone + PC Crisis Command Dashboard (/dashboard).
 */
export default function DashboardPage({
  language,
  onLanguageChange,
  onOpenSettings,
  dashboard,
}: DashboardPageProps) {
  const copy = getUiCopy(language);
  const isHi = language === 'hi';

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:pb-12">
      <div className="no-print mb-5 border-b border-[#E4E4E7] pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#18181B]">
          {isHi ? 'संकट नियंत्रण और कार्य डैशबोर्ड' : 'Crisis Command & Action Desk'}
        </h1>
        <p className="mt-1 text-sm text-zinc-700">{copy.safetyBanner}</p>
      </div>

      {dashboard.errorBanner && (
        <div
          role="alert"
          className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]"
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
                className="min-h-[40px] rounded-lg bg-[#047857] px-3 text-xs font-semibold text-white"
              >
                {copy.demoPreviewAction}
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="min-h-[40px] rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#18181B]"
              >
                {copy.navSettings}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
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
            analysis={dashboard.analysis}
            meta={dashboard.meta}
            headingRef={dashboard.resultHeadingRef}
            onToggleStep={dashboard.toggleStep}
          />
        </div>
      </div>

      <MobileDashboardBar language={language} hasResult={dashboard.analysis !== null} />
    </main>
  );
}
