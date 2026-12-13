import { useCallback, useRef, useState } from 'react';
import { getDemoSampleAnalysis } from '../data/demoSampleAnalysis';
import type { DemoScenario } from '../data/demoScenarios';
import type {
  AnalysisMeta,
  CrisisAnalysis,
  GeminiModelId,
  IncidentHistoryItem,
  Language,
} from '../types/crisis';
import { useCrisisDraft } from './useCrisisDraft';
import { useTriageRunner } from './useTriageRunner';
import { useVoiceRecorder } from './useVoiceRecorder';

interface UseCrisisDashboardParams {
  language: Language;
  selectedModel: GeminiModelId;
  onSaveIncident: (entry: {
    inputPreview: string;
    language: Language;
    analysis: CrisisAnalysis;
    meta: AnalysisMeta;
  }) => void;
}

/**
 * Coordinates multimodal input, Gemini triage requests, cancellation, and offline demo state.
 */
export function useCrisisDashboard({
  language,
  selectedModel,
  onSaveIncident,
}: UseCrisisDashboardParams) {
  const draft = useCrisisDraft();
  const voice = useVoiceRecorder();
  const runner = useTriageRunner();
  const [analysis, setAnalysis] = useState<CrisisAnalysis | null>(null);
  const [meta, setMeta] = useState<AnalysisMeta | null>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const focusResultHeading = useCallback(() => {
    window.setTimeout(() => resultHeadingRef.current?.focus(), 40);
  }, []);

  const selectScenario = useCallback(
    (scenario: DemoScenario) => {
      draft.applyScenario(scenario);
      runner.clearErrors();
    },
    [draft, runner],
  );

  const runOfflineDemo = useCallback(
    (overrideLang?: Language) => {
      const targetLang = overrideLang ?? language;
      runner.clearErrors();
      setAnalysis(getDemoSampleAnalysis(targetLang));
      setMeta({
        model: 'offline-demo-sample',
        latencyMs: 0,
        cacheHit: true,
        modalitiesUsed: draft.images.length > 0 ? ['text', 'image'] : ['text'],
        isDemo: true,
      });
      focusResultHeading();
    },
    [draft.images.length, focusResultHeading, language, runner],
  );

  const runAnalyze = useCallback(
    async (overrideText?: string) => {
      const reportText = overrideText ?? draft.text;
      const result = await runner.execute({
        text: reportText,
        location: draft.location,
        language,
        selectedModel,
        images: draft.images,
        audio: voice.audioAttachment,
      });
      if (!result) return;
      setAnalysis(result.analysis);
      setMeta(result.meta);
      onSaveIncident({ inputPreview: reportText, language, ...result });
      focusResultHeading();
    },
    [
      draft,
      focusResultHeading,
      language,
      onSaveIncident,
      runner,
      selectedModel,
      voice.audioAttachment,
    ],
  );

  const toggleStep = useCallback((stepId: string) => {
    setAnalysis((prev) =>
      prev
        ? {
            ...prev,
            actionSteps: prev.actionSteps.map((s) =>
              s.id === stepId ? { ...s, completed: !s.completed } : s,
            ),
          }
        : null,
    );
  }, []);

  const loadHistoryItem = useCallback(
    (item: IncidentHistoryItem) => {
      setAnalysis(item.analysis);
      setMeta(item.meta);
      runner.clearErrors();
      focusResultHeading();
    },
    [focusResultHeading, runner],
  );

  const submitFollowUp = useCallback(
    (updateText: string) => {
      const merged = `${draft.text.trim()}\n[Update]: ${updateText}`.trim();
      draft.setText(merged);
      void runAnalyze(merged);
    },
    [draft, runAnalyze],
  );

  return {
    ...draft,
    voice,
    analysis,
    meta,
    isAnalyzing: runner.isAnalyzing,
    loadingStageIndex: runner.loadingStageIndex,
    progressStage: runner.progressStage,
    errorBanner: runner.errorBanner,
    needsKeyHint: runner.needsKeyHint,
    resultHeadingRef,
    selectScenario,
    runOfflineDemo,
    runAnalyze,
    cancelAnalyze: runner.cancel,
    toggleStep,
    loadHistoryItem,
    submitFollowUp,
  };
}
