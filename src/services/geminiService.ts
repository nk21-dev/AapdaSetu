import type { AnalysisMeta, CrisisInput } from '../types/crisis';
import {
  AnalysisRequestError,
  type AnalyzeResponse,
  createTimeoutController,
  MissingApiKeyError,
  throwForAnalyzeError,
} from '../utils/geminiClientHelpers';
import { buildCrisisCacheKey, LruCache } from '../utils/lruCache';
import { clearSessionGeminiKey, getSessionGeminiKey } from '../utils/sessionKeyStore';
import { validateCrisisAnalysisPayload, validateCrisisInput } from '../utils/validators';

export { AnalysisRequestError, MissingApiKeyError };

const REQUEST_TIMEOUT_MS = 58_000;
const responseCache = new LruCache<AnalyzeResponse>(10);
const inFlightRequests = new Map<string, Promise<AnalyzeResponse>>();

/**
 * Clears in-memory response cache and any session-stored Gemini API key.
 */
export function clearGeminiClientState(): void {
  responseCache.clear();
  clearSessionGeminiKey();
}

/**
 * Checks `/api/health` to report whether a server-side GEMINI_API_KEY is active.
 */
export async function fetchGeminiHealth(): Promise<{ serverKeyConfigured: boolean }> {
  try {
    const res = await fetch('/api/health', { method: 'GET' });
    if (!res.ok) return { serverKeyConfigured: false };
    const data = (await res.json()) as { serverKeyConfigured?: unknown };
    return { serverKeyConfigured: data.serverKeyConfigured === true };
  } catch {
    return { serverKeyConfigured: false };
  }
}

async function executeAnalyzeCall(
  input: CrisisInput,
  signal: AbortSignal,
): Promise<AnalyzeResponse> {
  const sessionKey = getSessionGeminiKey();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (sessionKey) {
    headers['x-gemini-api-key'] = sessionKey;
  }

  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers,
    body: JSON.stringify(input),
    signal,
  });

  if (res.status === 404 && sessionKey) {
    const { runGeminiTriage } = await import('../utils/geminiRunner');
    return runGeminiTriage({ apiKey: sessionKey, input, signal });
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (!res.ok && contentType.includes('text/html')) {
    if (res.status === 504) {
      throw new AnalysisRequestError('Analysis timed out on server (504) — please retry.');
    }
    throw new AnalysisRequestError(`Server error (${res.status}) — unable to reach analysis API.`);
  }

  const body = (
    contentType.includes('application/json') || !contentType.includes('text/html')
      ? await res.json().catch(() => ({}))
      : {}
  ) as {
    error?: string;
    code?: string;
    message?: string;
    analysis?: unknown;
    meta?: AnalysisMeta;
  };

  if (!res.ok || !body.analysis || !body.meta) {
    throwForAnalyzeError(res.status, body);
  }

  return {
    analysis: validateCrisisAnalysisPayload(body.analysis, {
      textOnly: input.images.length === 0 && !input.audio,
      hasImages: input.images.length > 0,
      hasAudio: Boolean(input.audio),
      language: input.language,
    }),
    meta: body.meta,
  };
}

/**
 * Submits a validated crisis report to `/api/analyze` with LRU caching,
 * duplicate-request protection, 35s timeout, and AbortController cancellation.
 */
export async function analyzeCrisisReport(
  rawInput: CrisisInput,
  options?: { signal?: AbortSignal; forceRefresh?: boolean },
): Promise<AnalyzeResponse> {
  const input = validateCrisisInput(rawInput);
  const cacheKey = buildCrisisCacheKey(input);

  if (!options?.forceRefresh) {
    const cached = responseCache.get(cacheKey);
    if (cached) {
      return {
        analysis: cached.analysis,
        meta: { ...cached.meta, cacheHit: true, latencyMs: 0 },
      };
    }
  }

  const existing = inFlightRequests.get(cacheKey);
  if (existing && !options?.forceRefresh) {
    return existing;
  }

  const { controller, cleanup } = createTimeoutController(REQUEST_TIMEOUT_MS, options?.signal);
  const promise = executeAnalyzeCall(input, controller.signal)
    .then((result) => {
      responseCache.set(cacheKey, result);
      return result;
    })
    .finally(() => {
      cleanup();
      inFlightRequests.delete(cacheKey);
    });

  inFlightRequests.set(cacheKey, promise);
  return promise;
}
