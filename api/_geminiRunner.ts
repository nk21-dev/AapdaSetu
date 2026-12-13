import { GoogleGenAI, HarmBlockThreshold, HarmCategory, type SafetySetting } from '@google/genai';
import { validateServerCrisisAnalysis, type CrisisAnalysis } from './_analysisSchema.js';
import { SERVER_GEMINI_MODELS, type AnalysisMeta, type CrisisInput } from './_crisisSchema.js';
import {
  buildServerRequestParts,
  buildServerSystemInstruction,
  CRISIS_RESPONSE_SCHEMA,
} from './_promptBuilder.js';

const SAFETY_SETTINGS: SafetySetting[] = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
];

function buildModelChain(preferred: CrisisInput['preferredModel']): readonly string[] {
  return [preferred, ...SERVER_GEMINI_MODELS.filter((m) => m !== preferred)];
}

function stripJsonFence(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
}

function isAuthError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : '';
  const status =
    typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 0;
  return (
    status === 401 ||
    status === 403 ||
    msg.includes('api_key_invalid') ||
    msg.includes('api key not valid')
  );
}

function createAttemptSignal(outer: AbortSignal | undefined, timeoutMs: number) {
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  outer?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  return {
    signal: ctrl.signal,
    cleanup: () => {
      clearTimeout(timer);
      outer?.removeEventListener('abort', onAbort);
    },
  };
}

/**
 * Executes server-side Gemini triage (`gemini-4-hydrogen` -> `gemini-3.8-flash` -> `gemini-3.5-flash-lite`)
 * with 4096-token budget, per-attempt timeout protection, and strict Zod output validation.
 */
export async function runServerGeminiTriage(params: {
  apiKey: string;
  input: CrisisInput;
  signal?: AbortSignal;
}): Promise<{ analysis: CrisisAnalysis; meta: AnalysisMeta }> {
  const { apiKey, input, signal } = params;
  const startedAt = Date.now();
  const client = new GoogleGenAI({ apiKey });
  const contents = [{ role: 'user', parts: buildServerRequestParts(input) }];
  const models = buildModelChain(input.preferredModel);
  const modalitiesUsed: AnalysisMeta['modalitiesUsed'] = [
    ...(input.text.trim() ? (['text'] as const) : []),
    ...(input.images.length > 0 ? (['image'] as const) : []),
    ...(input.audio ? (['audio'] as const) : []),
  ];

  let lastError: unknown;
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    if (!model) continue;
    if (signal?.aborted) {
      throw new DOMException('Analysis request was cancelled.', 'AbortError');
    }
    const perModelTimeout = i === 0 ? 25_000 : i === 1 ? 16_000 : 12_000;
    const attempt = createAttemptSignal(signal, perModelTimeout);
    try {
      const response = await client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildServerSystemInstruction(input.language),
          responseMimeType: 'application/json',
          responseSchema: CRISIS_RESPONSE_SCHEMA,
          safetySettings: SAFETY_SETTINGS,
          temperature: 0.2,
          maxOutputTokens: 4096,
          abortSignal: attempt.signal,
        },
      });
      if (!response.text) {
        throw new Error(`Empty response received from ${model}.`);
      }
      const parsedJson: unknown = JSON.parse(stripJsonFence(response.text));
      const analysis = validateServerCrisisAnalysis(parsedJson, {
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
          modalitiesUsed,
          isDemo: false,
        },
      };
    } catch (error) {
      if (signal?.aborted || isAuthError(error)) {
        throw error;
      }
      lastError = error;
    } finally {
      attempt.cleanup();
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Gemini analysis failed.');
}
