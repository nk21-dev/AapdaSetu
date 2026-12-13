import type { AnalysisMeta, CrisisAnalysis, CrisisInput } from '../types/crisis';
import { buildCrisisCacheKey, LruCache } from '../utils/lruCache';
import { clearSessionGeminiKey, getSessionGeminiKey } from '../utils/sessionKeyStore';
import { validateCrisisAnalysisPayload, validateCrisisInput } from '../utils/validators';

const REQUEST_TIMEOUT_MS = 35_000;

export class MissingApiKeyError extends Error {
  constructor(message = 'No Gemini API key configured. Try Offline Demo or add a session key.') {
    super(message);
    this.name = 'MissingApiKeyError';
  }
}

export class AnalysisRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AnalysisRequestError';
  }
}

export interface AnalyzeResponse {
  analysis: CrisisAnalysis;
  meta: AnalysisMeta;
}

const responseCache = new LruCache<AnalyzeResponse>(10);
const inFlightRequests = new Map<string, Promise<AnalyzeResponse>>();

/**
 * Clears in-memory response cache and any session-stored Gemini API key.
 */
export function clearGeminiClientState(): void {
  responseCache.clear();
  clearSessionGeminiKey();
}

function createTimeoutController(externalSignal?: AbortSignal): {
  controller: AbortController;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  return {
    controller,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onAbort);
    },
  };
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

  const body = (await res.json().catch(() => ({}))) as {
    error?: string;
    message?: string;
    analysis?: unknown;
    meta?: AnalysisMeta;
  };

  if (res.status === 503 || res.status === 404 || body.error === 'API_KEY_MISSING') {
    throw new MissingApiKeyError(body.message);
  }
  if (!res.ok || !body.analysis || !body.meta) {
    throw new AnalysisRequestError(
      body.message ?? 'Could not reach crisis analysis service. Please try again.',
    );
  }

  return {
    analysis: validateCrisisAnalysisPayload(body.analysis),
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

  const { controller, cleanup } = createTimeoutController(options?.signal);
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
