import type { VercelRequest, VercelResponse } from '@vercel/node';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../../api/analyze';
import healthHandler from '../../api/health';
import { getDemoSampleAnalysis } from '../data/demoSampleAnalysis';

const runGeminiTriageMock = vi.fn<(...args: unknown[]) => Promise<unknown>>();

vi.mock('../../api/_geminiRunner.js', () => ({
  runServerGeminiTriage: (...args: unknown[]) => runGeminiTriageMock(...args),
}));

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: null as unknown,
    setHeader: vi.fn((k: string, v: string) => {
      res.headers[k] = v;
    }),
    status: vi.fn((code: number) => {
      res.statusCode = code;
      return res;
    }),
    json: vi.fn((payload: unknown) => {
      res.body = payload;
      return res;
    }),
  };
  return res;
}

async function callAnalyze(opts: {
  method?: string;
  ip?: string;
  headers?: Record<string, string>;
  body?: unknown;
}) {
  const res = createMockRes();
  const req = {
    method: opts.method ?? 'POST',
    headers: { 'x-forwarded-for': opts.ip ?? '10.0.0.10', ...opts.headers },
    body: opts.body,
    socket: { remoteAddress: opts.ip ?? '10.0.0.10' },
  };
  await handler(req as unknown as VercelRequest, res as unknown as VercelResponse);
  return res;
}

const VALID_BODY = {
  text: 'Bus overturned on NH-48',
  language: 'en',
  preferredModel: 'gemini-4-hydrogen',
  images: [],
};

describe('api/analyze Vercel endpoint handler', () => {
  beforeEach(() => {
    runGeminiTriageMock.mockReset();
    delete process.env.GEMINI_API_KEY;
  });

  it('rejects non-POST methods with 405 and missing API keys with 401', async () => {
    const res405 = await callAnalyze({ method: 'GET', ip: '10.0.0.1' });
    expect(res405.statusCode).toBe(405);

    const res401 = await callAnalyze({ ip: '10.0.0.2', body: {} });
    expect(res401.statusCode).toBe(401);
  });

  it('validates body (400), runs mocked triage (200), classifies upstream errors, and checks health', async () => {
    process.env.GEMINI_API_KEY = 'server-placeholder-key';

    const res400 = await callAnalyze({ ip: '10.0.0.3', body: { text: '' } });
    expect(res400.statusCode).toBe(400);
    expect((await callAnalyze({ ip: '10.0.0.8', body: '{bad-json' })).statusCode).toBe(400);

    const sample = getDemoSampleAnalysis('en');
    runGeminiTriageMock.mockResolvedValue({
      analysis: sample,
      meta: {
        model: 'gemini-4-hydrogen',
        latencyMs: 120,
        cacheHit: false,
        modalitiesUsed: ['text'],
        isDemo: false,
      },
    });

    const res200 = await callAnalyze({ ip: '10.0.0.4', body: JSON.stringify(VALID_BODY) });
    expect(res200.statusCode).toBe(200);
    expect((res200.body as { analysis: { incidentTitle: string } }).analysis.incidentTitle).toBe(
      sample.incidentTitle,
    );

    for (let i = 0; i < 15; i++) {
      await callAnalyze({ ip: '10.0.0.99', body: { text: '' } });
    }
    const limited = await callAnalyze({ ip: '10.0.0.99', body: { text: '' } });
    expect(limited.statusCode).toBe(429);

    runGeminiTriageMock.mockRejectedValueOnce(
      Object.assign(new Error('API_KEY_INVALID'), { status: 403 }),
    );
    const res401Auth = await callAnalyze({
      ip: '10.0.0.5',
      headers: { 'x-gemini-api-key': 'bad-placeholder' },
      body: VALID_BODY,
    });
    expect(res401Auth.statusCode).toBe(401);

    runGeminiTriageMock.mockRejectedValueOnce(
      Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 }),
    );
    const res429 = await callAnalyze({ ip: '10.0.0.6', body: VALID_BODY });
    expect(res429.statusCode).toBe(429);
    expect((res429.body as { message: string }).message).toContain('quota limit');

    runGeminiTriageMock.mockRejectedValueOnce(new Error('Network reset'));
    expect((await callAnalyze({ ip: '10.0.0.7', body: VALID_BODY })).statusCode).toBe(502);

    const healthRes = createMockRes();
    healthHandler(
      { method: 'GET', headers: {} } as unknown as VercelRequest,
      healthRes as unknown as VercelResponse,
    );
    expect(healthRes.statusCode).toBe(200);
    expect(healthRes.body).toEqual({ ok: true, serverKeyConfigured: true });
  });
});
