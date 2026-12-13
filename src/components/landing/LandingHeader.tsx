import { Activity, ArrowRight, Shield } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { AppRoute } from '../../hooks/useAppRoute';
import type { Language } from '../../types/crisis';

interface LandingHeaderProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
}

/**
 * Minimal dark transparent header exclusively for the full-screen Landing Page (/).
 */
export function LandingHeader({ language, onLanguageChange, onNavigate }: LandingHeaderProps) {
  const copy = getUiCopy(language);
  const isHi = language === 'hi';

  return (
    <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        {copy.skipToMain}
      </a>

      <div className="flex items-center gap-3">
        <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400/20 to-teal-500/25 text-amber-300 ring-1 ring-amber-400/35">
          <Shield className="h-5 w-5" aria-hidden="true" />
          <Activity className="absolute h-2.5 w-2.5 text-teal-300" aria-hidden="true" />
        </span>
        <div>
          <span className="block text-base font-extrabold tracking-tight text-stone-50">
            {copy.brandName}
          </span>
          <span className="block text-xs font-medium text-slate-300">{copy.brandTagline}</span>
        </div>
      </div>

      <nav aria-label="Landing controls" className="flex items-center gap-2.5">
        <div
          role="group"
          aria-label="Language switch"
          className="inline-flex rounded-full border border-slate-700/80 bg-slate-900/80 p-1 backdrop-blur"
        >
          <button
            type="button"
            aria-pressed={language === 'en'}
            onClick={() => onLanguageChange('en')}
            className={`min-h-[38px] rounded-full px-3 text-xs font-semibold transition-colors ${
              language === 'en' ? 'bg-slate-800 text-stone-50' : 'text-slate-300 hover:text-white'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            aria-pressed={language === 'hi'}
            onClick={() => onLanguageChange('hi')}
            className={`min-h-[38px] rounded-full px-3 text-xs font-semibold transition-colors ${
              language === 'hi' ? 'bg-slate-800 text-stone-50' : 'text-slate-300 hover:text-white'
            }`}
          >
            हिंदी
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/dashboard')}
          className="hidden min-h-[44px] items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/75 px-4 text-xs font-semibold text-slate-100 backdrop-blur transition-colors hover:border-slate-500 hover:bg-slate-800 sm:inline-flex"
        >
          {isHi ? 'डैशबोर्ड खोलें' : 'Enter Dashboard'}
          <ArrowRight className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
