import { useCallback, useRef, useState } from 'react';
import { analyzeCrisisReport, MissingApiKeyError } from '../services/geminiService';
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
 * Handles async Gemini triage requests, multi-stage progress text, timeout/abort, and errors.
 */
export function useTriageRunner() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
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
      setProgressStage(
        params.language === 'hi'
          ? '1/2 • विवरण सत्यापित हो रहा है...'
          : '1/2 • Validating multimodal report...',
      );
      const timer = window.setTimeout(() => {
        setProgressStage(
          params.language === 'hi'
            ? `2/2 • ${params.selectedModel} से प्राथमिकता तय हो रही है...`
            : `2/2 • Triaging risks with ${params.selectedModel}...`,
        );
      }, 650);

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
        } else {
          setErrorBanner(
            err instanceof Error ? err.message : 'Unable to complete triage. Call 112 if urgent.',
          );
        }
        return null;
      } finally {
        window.clearTimeout(timer);
        setIsAnalyzing(false);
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
    progressStage,
    errorBanner,
    needsKeyHint,
    clearErrors,
    execute,
    cancel,
  };
}
