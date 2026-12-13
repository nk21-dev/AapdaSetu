import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { clearGeminiClientState } from '../services/geminiService';

describe('App routing, theme toggle, SettingsModal, and HistoryDrawer', () => {
  beforeEach(() => {
    clearGeminiClientState();
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url === '/api/health') {
          return Promise.resolve(
            new Response(JSON.stringify({ serverKeyConfigured: true }), { status: 200 }),
          );
        }
        return Promise.resolve(
          new Response(
            JSON.stringify({
              analysis: {
                incidentTitle: 'Saved Highway Crash Report',
                crisisCategory: 'accident',
                severity: 'high',
                confidenceNote: 'Verified mock report.',
                summary: 'Crash summary.',
                immediateDanger: 'Traffic hazard.',
                extractedLocation: 'NH-48',
                affectedPeople: '2 passengers',
                actionSteps: [
                  {
                    id: 's1',
                    priority: 'immediate',
                    instruction: 'Move off road',
                    rationale: 'Safety',
                    timeframe: 'Now',
                    completed: false,
                  },
                ],
                safetyWarnings: ['Stay clear of fuel leak'],
                recommendedResourceKeys: ['erss_112'],
                nearbySearchQueries: ['Hospital'],
                voiceTranscript: '',
                visualHazards: [],
                responderQuestions: ['Exact km marker?'],
                sitRepSummary: 'SITREP NH-48.',
              },
              meta: {
                model: 'gemini-4-hydrogen',
                latencyMs: 120,
                cacheHit: false,
                modalitiesUsed: ['text'],
                isDemo: false,
              },
            }),
            { status: 200 },
          ),
        );
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('navigates from Landing / to /dashboard?demo=flood, toggles theme, manages settings and history', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: /Bring clarity/i })).toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: /Try Flood Rescue Demo/i }));

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: /Crisis Command Desk/i }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole('heading', { name: /School Ground Floor Flooded/i }),
    ).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByRole('button', { name: /API Settings/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Primary Triage Model/i), 'gemini-3.8-flash');
    const keyInput = screen.getByLabelText(/Optional Session Key/i);
    await user.type(keyInput, 'test-key');
    await user.click(screen.getByRole('button', { name: /Save Session Key/i }));
    expect(screen.getByText(/Saved for this browser session/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Use Server Key/i }));
    expect(screen.getByText(/Session key cleared/i)).toBeInTheDocument();

    const modalSampleBtn = screen.getAllByRole('button', { name: /Try Sample Output/i }).at(-1);
    if (modalSampleBtn) await user.click(modalSampleBtn);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    const hindiButtons = screen.getAllByRole('button', { name: 'हिंदी' });
    if (hindiButtons[0]) await user.click(hindiButtons[0]);
    const enButtons = screen.getAllByRole('button', { name: 'EN' });
    if (enButtons[0]) await user.click(enButtons[0]);

    await user.type(
      screen.getByRole('textbox', { name: /Describe what is happening/i }),
      'NH48 crash',
    );
    await user.click(screen.getByRole('button', { name: /Analyze with Gemini/i }));
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Saved Highway Crash Report' }),
      ).toBeInTheDocument(),
    );

    await user.click(screen.getByRole('button', { name: /History/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Open Plan/i }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /History/i }));
    await user.click(screen.getByRole('button', { name: /Delete Saved Highway Crash Report/i }));
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: /LIFEBridge AI Home/i }));
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: /Bring clarity/i })).toBeInTheDocument(),
    );
  }, 25_000);
});
