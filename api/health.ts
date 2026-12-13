import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Lightweight health check reporting whether server-side GEMINI_API_KEY is configured.
 * Never returns the key itself.
 */
export default function handler(req: VercelRequest, res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' });
    return;
  }
  const serverKeyConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  res.status(200).json({ ok: true, serverKeyConfigured });
}
