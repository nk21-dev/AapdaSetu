import { GoogleGenAI } from '@google/genai';
import type { AnalysisMeta, CrisisAnalysis, CrisisInput } from '../types/crisis';
import {
  FALLBACK_GEMINI_MODEL,
  GEMINI_SAFETY_SETTINGS,
  PRIMARY_GEMINI_MODEL,
} from './geminiSafety';
import {
  buildGeminiRequestParts,
  buildSystemInstruction,
  CRISIS_RESPONSE_SCHEMA,
} from './promptBuilder';
import { validateCrisisAnalysisPayload } from './validators';

export interface GeminiRunResult {
  analysis: CrisisAnalysis;
  meta: AnalysisMeta;
}

function getModalitiesUsed(input: CrisisInput): AnalysisMeta['modalitiesUsed'] {
  const modalities: AnalysisMeta['modalitiesUsed'] = [];
  if (input.text.trim().length > 0) modalities.push('text');
  if (input.images.length > 0) modalities.push('image');
  if (input.audio) modalities.push('audio');
  return modalities;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

/**
 * Executes structured crisis triage against Gemini with automatic model fallback
 * (`gemini-4-hydrogen` -> `gemini-3.8-flash`) and strict Zod output validation.
 */
export async function runGeminiTriage(params: {
  apiKey: string;
  input: CrisisInput;
  signal?: AbortSignal;
}): Promise<GeminiRunResult> {
  const { apiKey, input, signal } = params;
  const startedAt = Date.now();
  const client = new GoogleGenAI({ apiKey });
  const contents = [{ role: 'user', parts: buildGeminiRequestParts(input) }];
  const models =
    input.preferredModel === FALLBACK_GEMINI_MODEL
      ? ([FALLBACK_GEMINI_MODEL, PRIMARY_GEMINI_MODEL] as const)
      : ([PRIMARY_GEMINI_MODEL, FALLBACK_GEMINI_MODEL] as const);

  let lastError: unknown;
  for (const model of models) {
    if (signal?.aborted) {
      throw new DOMException('Analysis request was cancelled.', 'AbortError');
    }
    try {
      const response = await client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildSystemInstruction(input.language),
          responseMimeType: 'application/json',
          responseSchema: CRISIS_RESPONSE_SCHEMA,
          safetySettings: GEMINI_SAFETY_SETTINGS,
          temperature: 0.2,
          maxOutputTokens: 2048,
          abortSignal: signal,
        },
      });
      const rawText = response.text;
      if (!rawText) {
        throw new Error('Empty response received from Gemini.');
      }
      const parsedJson: unknown = JSON.parse(rawText);
      const textOnly = input.images.length === 0 && !input.audio;
      const analysis = validateCrisisAnalysisPayload(parsedJson, {
        textOnly,
        language: input.language,
      });
      return {
        analysis,
        meta: {
          model,
          latencyMs: Math.max(1, Date.now() - startedAt),
          cacheHit: false,
          modalitiesUsed: getModalitiesUsed(input),
          isDemo: false,
        },
      };
    } catch (error) {
      if (isAbortError(error) || signal?.aborted) {
        throw error;
      }
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Gemini analysis failed.');
}
