import type { VercelRequest, VercelResponse } from '@vercel/node';
import { processAnalyzeRequest } from './_analyzeHandler.js';

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
}

function parseRequestBody(rawBody: unknown): { ok: true; data: unknown } | { ok: false } {
  if (typeof rawBody !== 'string') {
    return { ok: true, data: rawBody ?? {} };
  }
  if (!rawBody.trim()) {
    return { ok: true, data: {} };
  }
  try {
    return { ok: true, data: JSON.parse(rawBody) as unknown };
  } catch {
    return { ok: false };
  }
}

/**
 * Self-contained Node ESM Vercel Serverless endpoint for multimodal crisis triage.
 */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method !== 'POST') {
      res.status(405).json({
        error: 'METHOD_NOT_ALLOWED',
        code: 'METHOD_NOT_ALLOWED',
        message: 'Use POST for crisis analysis.',
      });
      return;
    }

    const parsed = parseRequestBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({
        error: 'INVALID_JSON',
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON.',
      });
      return;
    }

    const rawHeader = req.headers['x-gemini-api-key'];
    const headerKey = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    const outcome = await processAnalyzeRequest({
      ip: getClientIp(req),
      body: parsed.data,
      headerKey,
      serverEnvKey: process.env.GEMINI_API_KEY,
    });

    res.status(outcome.status).json(outcome.payload);
  } catch {
    res.status(500).json({
      error: 'INTERNAL_SERVER_ERROR',
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Unexpected server error while analyzing crisis report.',
    });
  }
}
