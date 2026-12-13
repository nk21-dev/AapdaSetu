import type { VercelRequest, VercelResponse } from '@vercel/node';
import { processAnalyzeRequest } from '../src/utils/analyzeServerHandler';

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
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

  const rawHeader = req.headers['x-gemini-api-key'];
  const headerKey = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
  const outcome = await processAnalyzeRequest({
    ip: getClientIp(req),
    body: req.body,
    headerKey,
    serverEnvKey: process.env.GEMINI_API_KEY,
  });

  res.status(outcome.status).json(outcome.payload);
}
