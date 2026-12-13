import { ZodError } from 'zod';
import { runGeminiTriage } from './geminiRunner';
import { validateCrisisInput } from './validators';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const ipBuckets = new Map<string, number[]>();

export interface ServerAnalyzeOutcome {
  status: number;
  payload: Record<string, unknown>;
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

function resolveGeminiApiKey(headerKey?: string, serverEnvKey?: string): string {
  const override = headerKey?.trim();
  if (override) return override;
  return serverEnvKey?.trim() ?? '';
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
    return {
      status: 403,
      payload: {
        error: 'INVALID_API_KEY',
        message: usedSessionOverride
          ? 'Your session API key was rejected (401/403). Open API Settings and click "Use Server Key (Clear Session)".'
          : 'Gemini API key was rejected (401/403). Check server GEMINI_API_KEY or add a valid session key in API Settings.',
      },
    };
  }

  if (
    statusProp === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota')
  ) {
    return {
      status: 429,
      payload: {
        error: 'RATE_LIMITED',
        message: 'Gemini API rate limit reached (429). Wait a minute or try Sample Output.',
      },
    };
  }

  return {
    status: 502,
    payload: {
      error: 'AI_ANALYSIS_FAILED',
      message: 'Unable to complete crisis analysis right now. Call 112 in immediate danger.',
    },
  };
}

/**
 * Shared server-side crisis analysis pipeline used by Vercel `api/analyze.ts` and Vite dev middleware.
 */
export async function processAnalyzeRequest(params: {
  ip: string;
  body: unknown;
  headerKey?: string;
  serverEnvKey?: string;
}): Promise<ServerAnalyzeOutcome> {
  if (isRateLimited(params.ip, Date.now())) {
    return {
      status: 429,
      payload: {
        error: 'RATE_LIMITED',
        message: 'Too many requests (429). Please wait a minute and try again.',
      },
    };
  }

  const usedSessionOverride = Boolean(params.headerKey?.trim());
  const apiKey = resolveGeminiApiKey(params.headerKey, params.serverEnvKey);
  if (!apiKey) {
    return {
      status: 401,
      payload: {
        error: 'MISSING_API_KEY',
        message:
          'No Gemini API key is configured on the server. Add a session key in Settings or try Sample Output.',
      },
    };
  }

  let validatedInput;
  try {
    validatedInput = validateCrisisInput(params.body);
  } catch (error) {
    const msg = error instanceof ZodError ? error.issues[0]?.message : 'Invalid request payload.';
    return {
      status: 400,
      payload: { error: 'INVALID_INPUT', message: msg ?? 'Invalid request payload.' },
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 32_000);
  try {
    const result = await runGeminiTriage({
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
