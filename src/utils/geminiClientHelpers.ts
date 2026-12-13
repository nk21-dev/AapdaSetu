import type { AnalysisMeta, CrisisAnalysis } from '../types/crisis';

export class MissingApiKeyError extends Error {
  constructor(message = 'No Gemini API key configured. Try Sample Output or add a session key.') {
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

/**
 * Creates a combined timeout and external AbortSignal controller.
 */
export function createTimeoutController(timeoutMs: number, externalSignal?: AbortSignal) {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return {
    controller,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onAbort);
    },
  };
}

/**
 * Maps `/api/analyze` error status codes and error codes into typed client errors.
 */
export function throwForAnalyzeError(
  status: number,
  body: { error?: string; code?: string; message?: string },
): never {
  const errCode = body.error ?? body.code;
  if (errCode === 'INVALID_API_KEY' || status === 403) {
    throw new AnalysisRequestError(
      body.message ??
        'Gemini API key was rejected (401/403). Clear your session key in API Settings or check server configuration.',
    );
  }
  if (status === 429 || errCode === 'RATE_LIMITED') {
    throw new AnalysisRequestError(
      body.message ?? 'Rate limit reached (429). Please wait a minute and try again.',
    );
  }
  if (status === 504 || errCode === 'SERVER_TIMEOUT') {
    throw new AnalysisRequestError(
      body.message ?? 'Analysis timed out on server (504) — please retry.',
    );
  }
  if ([401, 503, 404].includes(status) || errCode === 'MISSING_API_KEY') {
    throw new MissingApiKeyError(body.message);
  }
  throw new AnalysisRequestError(
    body.message ??
      `Server error (${status || 'network'}) — could not reach crisis analysis service.`,
  );
}
