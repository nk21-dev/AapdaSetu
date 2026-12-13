import { GoogleGenAI, HarmBlockThreshold, HarmCategory, type SafetySetting } from '@google/genai';
import {
  validateServerCrisisAnalysis,
  type AnalysisMeta,
  type CrisisAnalysis,
  type CrisisInput,
} from './_crisisSchema.js';
import {
  buildServerRequestParts,
  buildServerSystemInstruction,
  CRISIS_RESPONSE_SCHEMA,
} from './_promptBuilder.js';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.8-flash';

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

function getModalitiesUsed(input: CrisisInput): AnalysisMeta['modalitiesUsed'] {
  const modalities: AnalysisMeta['modalitiesUsed'] = [];
  if (input.text.trim().length > 0) modalities.push('text');
  if (input.images.length > 0) modalities.push('image');
  if (input.audio) modalities.push('audio');
  return modalities;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

/**
 * Executes server-side Gemini multimodal triage with automatic fallback and Zod validation.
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
  const models =
    input.preferredModel === FALLBACK_MODEL
      ? ([FALLBACK_MODEL, PRIMARY_MODEL] as const)
      : ([PRIMARY_MODEL, FALLBACK_MODEL] as const);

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
          systemInstruction: buildServerSystemInstruction(input.language),
          responseMimeType: 'application/json',
          responseSchema: CRISIS_RESPONSE_SCHEMA,
          safetySettings: SAFETY_SETTINGS,
          temperature: 0.2,
          maxOutputTokens: 2048,
          abortSignal: signal,
        },
      });
      if (!response.text) {
        throw new Error('Empty response received from Gemini.');
      }
      const parsedJson: unknown = JSON.parse(response.text);
      const analysis = validateServerCrisisAnalysis(parsedJson, {
        textOnly: input.images.length === 0 && !input.audio,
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
