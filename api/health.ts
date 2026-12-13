import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Lightweight health endpoint reporting whether server-side GEMINI_API_KEY is configured.
 * Never returns the key itself and always emits valid JSON.
 */
export default function handler(req: VercelRequest, res: VercelResponse): void {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method !== 'GET') {
      res.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED', code: 'METHOD_NOT_ALLOWED' });
      return;
    }
    const serverKeyConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.status(200).json({ ok: true, serverKeyConfigured });
  } catch {
    res.status(500).json({ ok: false, error: 'HEALTH_CHECK_FAILED', code: 'HEALTH_CHECK_FAILED' });
  }
}
