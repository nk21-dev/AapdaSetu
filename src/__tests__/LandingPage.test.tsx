import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import LandingPage from '../pages/LandingPage';
import type { Language } from '../types/crisis';

function LandingHarness({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [language, setLanguage] = useState<Language>('en');
  return <LandingPage language={language} onLanguageChange={setLanguage} onNavigate={onNavigate} />;
}

describe('LandingPage rendering, navigation, bilingual toggle, and WCAG compliance', () => {
  it('renders Hero, Story Bridge, Branching Feature Tree, Footer, and navigates cleanly', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const { container } = render(<LandingHarness onNavigate={onNavigate} />);

    expect(screen.getByRole('heading', { level: 1, name: /Bring clarity/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /One bridge from panic/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Six capabilities branching/i }),
    ).toBeInTheDocument();

    expect(screen.getAllByText('Water enters the school').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Smart Input').length).toBeGreaterThan(0);

    const repoLink = screen.getByRole('link', { name: /GitHub Repository/i });
    expect(repoLink).toHaveAttribute('href', 'https://github.com/nk21-dev/LIFEBridge-AI');

    const dashboardBtns = screen.getAllByRole('button', { name: /Enter Crisis Dashboard/i });
    const heroBtn = dashboardBtns[0];
    expect(heroBtn).toBeDefined();
    if (heroBtn) await user.click(heroBtn);
    expect(onNavigate).toHaveBeenCalledWith('/dashboard');

    await user.click(screen.getByRole('button', { name: /Try Flood Rescue Demo/i }));
    expect(onNavigate).toHaveBeenCalledWith('/dashboard?demo=flood');

    await user.click(
      screen.getByRole('button', { name: /6:41 PM: Gemini reads the whole scene/i }),
    );
    const verifiedNode = screen.getAllByRole('button', { name: 'Verified Help' })[0];
    if (verifiedNode) await user.click(verifiedNode);

    await user.click(screen.getByRole('button', { name: 'हिंदी' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /संकट में स्पष्टता लाएं/i }),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  }, 15_000);
});
