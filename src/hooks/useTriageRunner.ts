import { useCallback, useRef, useState } from 'react';
import {
  AnalysisRequestError,
  analyzeCrisisReport,
  MissingApiKeyError,
} from '../services/geminiService';
import type {
  AnalysisMeta,
  AudioAttachment,
  CrisisAnalysis,
  GeminiModelId,
  ImageAttachment,
  Language,
} from '../types/crisis';

interface RunTriageParams {
  text: string;
  location: string;
  language: Language;
  selectedModel: GeminiModelId;
  images: ImageAttachment[];
  audio: AudioAttachment | null;
}

/**
 * Handles async Gemini triage requests, live 3-stage stepper state, timeout/abort, and errors.
 */
export function useTriageRunner() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStageIndex, setLoadingStageIndex] = useState(0);
  const [progressStage, setProgressStage] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [needsKeyHint, setNeedsKeyHint] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const clearErrors = useCallback(() => {
    setErrorBanner(null);
    setNeedsKeyHint(false);
  }, []);

  const execute = useCallback(
    async (
      params: RunTriageParams,
    ): Promise<{ analysis: CrisisAnalysis; meta: AnalysisMeta } | null> => {
      clearErrors();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsAnalyzing(true);
      setLoadingStageIndex(0);
      setProgressStage(
        params.language === 'hi' ? '1. इनपुट पढ़ा जा रहा है...' : '1. Reading inputs...',
      );

      const stageTwoTimer = window.setTimeout(() => {
        setLoadingStageIndex(1);
        setProgressStage(
          params.language === 'hi'
            ? '2. खतरे और प्राथमिकता का आकलन...'
            : '2. Assessing hazards & urgency...',
        );
      }, 450);

      const stageThreeTimer = window.setTimeout(() => {
        setLoadingStageIndex(2);
        setProgressStage(
          params.language === 'hi'
            ? '3. सत्यापित हेल्पलाइन जोड़ी जा रही हैं...'
            : '3. Resolving verified helplines...',
        );
      }, 1150);

      try {
        return await analyzeCrisisReport(
          {
            text: params.text,
            location: params.location.trim() || undefined,
            language: params.language,
            preferredModel: params.selectedModel,
            images: params.images,
            audio: params.audio ?? undefined,
          },
          { signal: controller.signal },
        );
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setErrorBanner(params.language === 'hi' ? 'विश्लेषण रद्द किया गया।' : 'Analysis cancelled.');
        } else if (err instanceof MissingApiKeyError) {
          setNeedsKeyHint(true);
          setErrorBanner(err.message);
        } else if (err instanceof AnalysisRequestError) {
          setErrorBanner(err.message);
        } else {
          setErrorBanner(
            err instanceof Error ? err.message : 'Unable to complete triage. Call 112 if urgent.',
          );
        }
        return null;
      } finally {
        window.clearTimeout(stageTwoTimer);
        window.clearTimeout(stageThreeTimer);
        setIsAnalyzing(false);
        setLoadingStageIndex(0);
        setProgressStage('');
      }
    },
    [clearErrors],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    isAnalyzing,
    loadingStageIndex,
    progressStage,
    errorBanner,
    needsKeyHint,
    clearErrors,
    execute,
    cancel,
  };
}
