import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDemoSampleAnalysis } from '../data/demoSampleAnalysis';
import {
  AnalysisRequestError,
  MissingApiKeyError,
  analyzeCrisisReport,
  clearGeminiClientState,
  fetchGeminiHealth,
} from '../services/geminiService';
import type { CrisisInput } from '../types/crisis';
import { setSessionGeminiKey } from '../utils/sessionKeyStore';

const generateContentMock = vi.fn();

vi.mock('@google/genai', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    GoogleGenAI: class {
      models = { generateContent: generateContentMock };
    },
  };
});

const SAMPLE_INPUT: CrisisInput = {
  text: 'Water entered ground floor of primary school near Ward 4',
  location: 'Ward 4 School',
  language: 'en',
  preferredModel: 'gemini-4-hydrogen',
  images: [],
};

describe('geminiService caching, fallback, cancellation, and typed errors', () => {
  beforeEach(() => {
    clearGeminiClientState();
    sessionStorage.clear();
    generateContentMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('caches repeated identical analysis requests via in-memory LRU cache', async () => {
    const sample = getDemoSampleAnalysis('en');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          analysis: sample,
          meta: {
            model: 'gemini-4-hydrogen',
            latencyMs: 420,
            cacheHit: false,
            modalitiesUsed: ['text'],
            isDemo: false,
          },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const first = await analyzeCrisisReport(SAMPLE_INPUT);
    const second = await analyzeCrisisReport(SAMPLE_INPUT);
    expect(first.meta.cacheHit).toBe(false);
    expect(second.meta.cacheHit).toBe(true);
    expect(second.meta.latencyMs).toBe(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('falls back cleanly from gemini-4-hydrogen to gemini-3.8-flash on 404 + session token', async () => {
    setSessionGeminiKey('test-placeholder-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })));

    const sample = getDemoSampleAnalysis('en');
    generateContentMock
      .mockRejectedValueOnce(new Error('Primary model temporarily unavailable'))
      .mockResolvedValueOnce({ text: JSON.stringify(sample) });

    const res = await analyzeCrisisReport(SAMPLE_INPUT);
    expect(res.meta.model).toBe('gemini-3.8-flash');
    expect(generateContentMock).toHaveBeenCalledTimes(2);

    generateContentMock.mockResolvedValueOnce({ text: '' });
    await expect(
      analyzeCrisisReport({
        ...SAMPLE_INPUT,
        preferredModel: 'gemini-3.8-flash',
        text: 'Empty check',
      }),
    ).rejects.toThrow();
  });

  it('throws typed MissingApiKeyError on 401 and AnalysisRequestError on 429', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ error: 'MISSING_API_KEY' }), { status: 401 }),
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ error: 'RATE_LIMITED' }), { status: 429 }),
        ),
    );

    await expect(analyzeCrisisReport(SAMPLE_INPUT)).rejects.toBeInstanceOf(MissingApiKeyError);
    await expect(
      analyzeCrisisReport({ ...SAMPLE_INPUT, text: 'Another urgent update' }),
    ).rejects.toBeInstanceOf(AnalysisRequestError);
  });

  it('supports AbortController cancellation and /api/health checks', async () => {
    const controller = new AbortController();
    controller.abort();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new DOMException('Aborted', 'AbortError')));

    await expect(
      analyzeCrisisReport(SAMPLE_INPUT, { signal: controller.signal }),
    ).rejects.toThrow();

    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ serverKeyConfigured: true }), { status: 200 }),
        ),
    );
    await expect(fetchGeminiHealth()).resolves.toEqual({ serverKeyConfigured: true });
  });
});
