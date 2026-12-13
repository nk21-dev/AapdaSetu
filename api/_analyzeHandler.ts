import { ZodError } from 'zod';
import { CrisisInputSchema } from './_crisisSchema.js';
import { runServerGeminiTriage } from './_geminiRunner.js';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const SERVER_TIMEOUT_MS = 54_000;
const ipBuckets = new Map<string, number[]>();

export interface ServerAnalyzeOutcome {
  status: number;
  payload: Record<string, unknown>;
}

function fail(status: number, code: string, message: string): ServerAnalyzeOutcome {
  return { status, payload: { error: code, code, message } };
}

function isRateLimited(ip: string, now: number): boolean {
  const recent = (ipBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  return false;
}

function classifyUpstreamError(error: unknown, usedSessionOverride: boolean): ServerAnalyzeOutcome {
  const msg = error instanceof Error ? error.message.toLowerCase() : '';
  const statusProp =
    typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 0;

  if (
    statusProp === 401 ||
    statusProp === 403 ||
    msg.includes('api_key_invalid') ||
    msg.includes('api key not valid') ||
    msg.includes('permission_denied') ||
    msg.includes('401') ||
    msg.includes('403')
  ) {
    return fail(
      401,
      'INVALID_API_KEY',
      usedSessionOverride
        ? 'Your session API key was rejected (401). Open API Settings and click "Use Server Key (Clear Session)".'
        : 'Gemini API key was rejected (401). Check server GEMINI_API_KEY or add a valid session key in API Settings.',
    );
  }

  if (
    statusProp === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota')
  ) {
    return fail(
      429,
      'RATE_LIMITED',
      'Gemini free-tier quota limit reached. Wait a moment or add your own key in Settings.',
    );
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return fail(504, 'SERVER_TIMEOUT', 'Analysis timed out on server (504). Please retry.');
  }

  return fail(
    502,
    'AI_ANALYSIS_FAILED',
    'Unable to complete crisis analysis right now. Call 112 in immediate danger.',
  );
}

/**
 * Shared Node ESM-safe crisis analysis handler used by `api/analyze.ts` and Vite dev middleware.
 */
export async function processAnalyzeRequest(params: {
  ip: string;
  body: unknown;
  headerKey?: string;
  serverEnvKey?: string;
}): Promise<ServerAnalyzeOutcome> {
  if (isRateLimited(params.ip, Date.now())) {
    return fail(
      429,
      'RATE_LIMITED',
      'Too many requests (429). Please wait a minute and try again.',
    );
  }

  const usedSessionOverride = Boolean(params.headerKey?.trim());
  const apiKey = params.headerKey?.trim() || params.serverEnvKey?.trim() || '';
  if (!apiKey) {
    return fail(
      401,
      'MISSING_API_KEY',
      'No Gemini API key is configured on the server. Add a session key in Settings or try Sample Output.',
    );
  }

  let validatedInput;
  try {
    validatedInput = CrisisInputSchema.parse(params.body);
  } catch (error) {
    const msg = error instanceof ZodError ? error.issues[0]?.message : 'Invalid request payload.';
    return fail(400, 'INVALID_INPUT', msg ?? 'Invalid request payload.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SERVER_TIMEOUT_MS);
  try {
    const result = await runServerGeminiTriage({
      apiKey,
      input: validatedInput,
      signal: controller.signal,
    });
    return { status: 200, payload: result as unknown as Record<string, unknown> };
  } catch (error) {
    return classifyUpstreamError(error, usedSessionOverride);
  } finally {
    clearTimeout(timeout);
  }
}
