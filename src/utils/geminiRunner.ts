import { GoogleGenAI } from '@google/genai';
import {
  GEMINI_MODELS,
  type AnalysisMeta,
  type CrisisAnalysis,
  type CrisisInput,
} from '../types/crisis';
import { GEMINI_SAFETY_SETTINGS } from './geminiSafety';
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

function stripJsonFence(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
}

/**
 * Executes client-side fallback triage with `gemini-4-hydrogen` -> `gemini-3.8-flash` -> `gemini-3.5-flash-lite`
 * using a 4096-token budget and strict Zod output validation.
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
  const models = [
    input.preferredModel,
    ...GEMINI_MODELS.filter((m) => m !== input.preferredModel),
  ] as const;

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
          maxOutputTokens: 4096,
          abortSignal: signal,
        },
      });
      if (!response.text) {
        throw new Error(`Empty response received from ${model}.`);
      }
      const parsedJson: unknown = JSON.parse(stripJsonFence(response.text));
      const analysis = validateCrisisAnalysisPayload(parsedJson, {
        textOnly: input.images.length === 0 && !input.audio,
        hasImages: input.images.length > 0,
        hasAudio: Boolean(input.audio),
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
