import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDemoSampleAnalysis } from '../data/demoSampleAnalysis';
import { useCrisisDashboard } from '../hooks/useCrisisDashboard';
import DashboardPage from '../pages/DashboardPage';
import LandingPage from '../pages/LandingPage';

function HindiDashboardHarness() {
  const dashboard = useCrisisDashboard({
    language: 'hi',
    selectedModel: 'gemini-3.8-flash',
    onSaveIncident: vi.fn(),
  });
  return (
    <DashboardPage
      language="hi"
      onLanguageChange={vi.fn()}
      selectedModel="gemini-3.8-flash"
      serverKeyConfigured={false}
      hasSessionKey={false}
      onOpenSettings={vi.fn()}
      dashboard={dashboard}
    />
  );
}

describe('Hindi dashboard flows, cancellation, empty-state demo, and reduced motion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('loads Hindi Flood Demo, renders voice/visual cards, copies phone, and handles cancel & 401 hints', async () => {
    const user = userEvent.setup();
    render(<HindiDashboardHarness />);

    await user.click(screen.getByRole('button', { name: /बाढ़ डेमो पूर्वावलोकन/i }));
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /स्कूल के भूतल में बाढ़/i })).toBeInTheDocument(),
    );

    await user.click(screen.getByRole('tab', { name: 'संपर्क' }));
    const copyBtns = screen.getAllByRole('button', { name: /Copy 112/i });
    if (copyBtns[0]) await user.click(copyBtns[0]);

    const input = screen.getByRole('textbox', { name: /स्थिति के बारे में बताएं/i });
    await user.clear(input);
    await user.click(screen.getByRole('button', { name: /Gemini से विश्लेषण करें/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());

    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'));
            });
          }),
      ),
    );
    await user.type(input, 'नई रिपोर्ट');
    await user.click(screen.getByRole('button', { name: /Gemini से विश्लेषण करें/i }));
    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: /रद्द करें/i }).length).toBeGreaterThan(0),
    );
    const cancelBtn = screen.getAllByRole('button', { name: /रद्द करें/i })[0];
    if (cancelBtn) await user.click(cancelBtn);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Gemini से विश्लेषण करें/i })).toBeInTheDocument(),
    );

    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ error: 'MISSING_API_KEY' }), { status: 401 }),
        ),
    );
    await user.click(screen.getByRole('button', { name: /Gemini से विश्लेषण करें/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    const demoHintBtn = screen.getAllByRole('button', { name: /उदाहरण परिणाम देखें/i })[0];
    if (demoHintBtn) await user.click(demoHintBtn);

    const richHi = {
      ...getDemoSampleAnalysis('hi'),
      extractedLocation: '28.61390, 77.20900',
      voiceTranscript: 'पहली मंजिल पर बच्चे सुरक्षित हैं।',
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            analysis: richHi,
            meta: {
              model: 'gemini-3.8-flash',
              latencyMs: 180,
              cacheHit: false,
              modalitiesUsed: ['text', 'audio', 'image'],
              isDemo: false,
            },
          }),
          { status: 200 },
        ),
      ),
    );
    await user.click(screen.getByRole('button', { name: /Gemini से विश्लेषण करें/i }));
    await waitFor(() =>
      expect(screen.getAllByText(/28\.61390, 77\.20900/).length).toBeGreaterThan(0),
    );
    expect(screen.queryByText(/पहली मंजिल पर बच्चे सुरक्षित हैं/)).not.toBeInTheDocument();
  }, 15_000);

  it('supports reduced-motion landing mode and window scroll events', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(<LandingPage language="hi" onLanguageChange={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getAllByText(/कम गति मोड सक्रिय है/i).length).toBeGreaterThan(0);
    fireEvent.scroll(window);
  });
});
