import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ZodError } from 'zod';
import { runGeminiTriage } from '../src/utils/geminiRunner';
import { validateCrisisInput } from '../src/utils/validators';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const ipBuckets = new Map<string, number[]>();

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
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

function resolveApiKey(req: VercelRequest): string {
  const envKey = process.env.GEMINI_API_KEY?.trim();
  if (envKey) return envKey;
  const headerKey = req.headers['x-gemini-api-key'];
  const candidate = Array.isArray(headerKey) ? headerKey[0] : headerKey;
  return candidate?.trim() ?? '';
}

/**
 * Hardened Vercel Serverless endpoint for server-side multimodal crisis analysis.
 */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Use POST for crisis analysis.' });
    return;
  }

  if (isRateLimited(getClientIp(req), Date.now())) {
    res.status(429).json({
      error: 'RATE_LIMITED',
      message: 'Too many requests in a short time. Please wait a minute and try again.',
    });
    return;
  }

  const apiKey = resolveApiKey(req);
  if (!apiKey) {
    res.status(503).json({
      error: 'API_KEY_MISSING',
      message:
        'Server Gemini key is not configured. Use Offline Demo or add a session key in Settings.',
    });
    return;
  }

  let validatedInput;
  try {
    validatedInput = validateCrisisInput(req.body);
  } catch (error) {
    const msg = error instanceof ZodError ? error.issues[0]?.message : 'Invalid request payload.';
    res.status(400).json({ error: 'INVALID_INPUT', message: msg ?? 'Invalid request payload.' });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 32_000);
  try {
    const result = await runGeminiTriage({
      apiKey,
      input: validatedInput,
      signal: controller.signal,
    });
    res.status(200).json(result);
  } catch {
    res.status(502).json({
      error: 'AI_ANALYSIS_FAILED',
      message: 'Unable to complete crisis analysis right now. Call 112 in immediate danger.',
    });
  } finally {
    clearTimeout(timeout);
  }
}
