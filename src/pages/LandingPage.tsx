import { BridgeStorySection } from '../components/landing/BridgeStorySection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { HeroSection } from '../components/landing/HeroSection';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingHeader } from '../components/landing/LandingHeader';
import type { AppRoute } from '../hooks/useAppRoute';
import type { Language } from '../types/crisis';

interface LandingPageProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
}

/**
 * Complete Opening Landing Page (/) with Hero, zig-zag story bridge, Features Bento, and Footer.
 */
export default function LandingPage({ language, onLanguageChange, onNavigate }: LandingPageProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#07090D] text-stone-50">
      <LandingHeader
        language={language}
        onLanguageChange={onLanguageChange}
        onNavigate={onNavigate}
      />
      <main id="main-content" className="flex flex-1 flex-col">
        <HeroSection language={language} onNavigate={onNavigate} />
        <BridgeStorySection language={language} />
        <FeaturesSection language={language} onNavigate={onNavigate} />
      </main>
      <LandingFooter language={language} onNavigate={onNavigate} />
    </div>
  );
}
