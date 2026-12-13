import { CapabilitiesSection } from '../components/landing/CapabilitiesSection';
import { Footer } from '../components/landing/Footer';
import { HeroSection } from '../components/landing/HeroSection';
import { QuickHelplinesStrip } from '../components/landing/QuickHelplinesStrip';
import { TrustSection } from '../components/landing/TrustSection';
import type { AppRoute } from '../hooks/useAppRoute';
import type { Language } from '../types/crisis';

interface LandingPageProps {
  language: Language;
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
  onOpenSettings: () => void;
}

/**
 * Dedicated Opening Landing Page (/) showcasing capabilities, trust, and verified helplines.
 */
export default function LandingPage({ language, onNavigate, onOpenSettings }: LandingPageProps) {
  return (
    <>
      <main id="main-content">
        <HeroSection language={language} onNavigate={onNavigate} />
        <CapabilitiesSection language={language} />
        <TrustSection language={language} />
        <QuickHelplinesStrip language={language} />
      </main>
      <Footer language={language} onNavigate={onNavigate} onOpenSettings={onOpenSettings} />
    </>
  );
}
