import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Navbar } from '../components/layout/Navbar';
import { getDemoSampleAnalysis } from '../data/demoSampleAnalysis';
import { useCrisisDashboard } from '../hooks/useCrisisDashboard';
import DashboardPage from '../pages/DashboardPage';
import { clearGeminiClientState } from '../services/geminiService';
import type { Language } from '../types/crisis';

function DashboardHarness() {
  const [language, setLanguage] = useState<Language>('en');
  const dashboard = useCrisisDashboard({
    language,
    selectedModel: 'gemini-4-hydrogen',
    onSaveIncident: vi.fn(),
  });

  return (
    <div>
      <Navbar
        onNavigate={vi.fn()}
        language={language}
        onLanguageChange={setLanguage}
        theme="light"
        onToggleTheme={vi.fn()}
        historyCount={0}
        onOpenHistory={vi.fn()}
        onOpenSettings={vi.fn()}
      />
      <DashboardPage
        language={language}
        onLanguageChange={setLanguage}
        selectedModel="gemini-4-hydrogen"
        serverKeyConfigured
        hasSessionKey={false}
        onOpenSettings={vi.fn()}
        dashboard={dashboard}
      />
    </div>
  );
}

describe('DashboardPage multimodal triage workflow and accessibility', () => {
  beforeEach(() => {
    clearGeminiClientState();
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads demo scenario, submits mocked Gemini analysis, toggles actions, copies SitRep, and passes axe', async () => {
    const user = userEvent.setup();
    const sample = getDemoSampleAnalysis('en');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            analysis: sample,
            meta: {
              model: 'gemini-4-hydrogen',
              latencyMs: 310,
              cacheHit: false,
              modalitiesUsed: ['text'],
              isDemo: false,
            },
          }),
          { status: 200 },
        ),
      ),
    );

    const { container } = render(<DashboardHarness />);
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole('button', { name: /Flooded School/i }));
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', {
      name: /Describe what is happening/i,
    });
    expect(textarea.value).toContain('40 children');

    await user.click(screen.getByRole('button', { name: /Analyze with Gemini/i }));
    await waitFor(() => expect(screen.getByText(sample.incidentTitle)).toBeInTheDocument());

    const stepButton = screen.getByRole('button', { name: /Keep everyone on the first floor/i });
    await user.click(stepButton);
    expect(stepButton).toHaveAttribute('aria-pressed', 'true');

    expect(screen.getAllByRole('link', { name: /112/i })[0]).toHaveAttribute('href', 'tel:112');
    expect(screen.getByRole('link', { name: '011-1078' })).toHaveAttribute('href', 'tel:011-1078');

    await user.click(screen.getByRole('tab', { name: 'SitRep' }));
    await user.click(screen.getByRole('button', { name: /Copy Summary/i }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copied'));

    const speakSpy = vi.spyOn(window.speechSynthesis, 'speak');
    await user.click(screen.getByRole('button', { name: /Read Aloud/i }));
    expect(speakSpy).toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Add Live Field Update/i), 'Water now above stairs');
    await user.click(screen.getByRole('button', { name: /Refresh Plan/i }));

    expect(await axe(container)).toHaveNoViolations();
  }, 20_000);

  it('displays accessible role="alert" banner when Gemini API returns rate limit error', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({ error: 'RATE_LIMITED', message: 'Too many requests (429).' }),
            { status: 429 },
          ),
        ),
    );

    render(<DashboardHarness />);
    await user.type(
      screen.getByRole('textbox', { name: /Describe what is happening/i }),
      'Bridge damaged',
    );
    await user.click(screen.getByRole('button', { name: /Analyze with Gemini/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/429|Too many/i));
  });
});
