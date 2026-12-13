import { History, Settings, ShieldCheck } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { AppRoute } from '../../hooks/useAppRoute';
import type { Language } from '../../types/crisis';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  historyCount: number;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

/**
 * Top civic dispatch navigation bar with skip-to-content link, route tabs, and EN/HI toggle.
 */
export function Navbar({
  route,
  onNavigate,
  language,
  onLanguageChange,
  historyCount,
  onOpenHistory,
  onOpenSettings,
}: NavbarProps) {
  const copy = getUiCopy(language);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E4E4E7] bg-white/95 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[#047857] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {copy.skipToMain}
      </a>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg text-left"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#047857] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-base font-bold leading-tight text-[#18181B]">
                {copy.brandName}
              </span>
              <span className="block text-xs font-medium text-zinc-600">{copy.brandTagline}</span>
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 sm:flex sm:pl-4"
          >
            <button
              type="button"
              onClick={() => onNavigate('/')}
              aria-current={route === '/' ? 'page' : undefined}
              className={`min-h-[40px] rounded-md px-3 text-sm font-semibold transition-colors ${
                route === '/' ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              {copy.navHome}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              aria-current={route === '/dashboard' ? 'page' : undefined}
              className={`min-h-[40px] rounded-md px-3 text-sm font-semibold transition-colors ${
                route === '/dashboard'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              {copy.navDashboard}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-0.5"
          >
            <button
              type="button"
              aria-pressed={language === 'en'}
              onClick={() => onLanguageChange('en')}
              className={`min-h-[38px] rounded-md px-2.5 text-xs font-semibold ${
                language === 'en' ? 'bg-white text-[#18181B] shadow-xs' : 'text-zinc-700'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={language === 'hi'}
              onClick={() => onLanguageChange('hi')}
              className={`min-h-[38px] rounded-md px-2.5 text-xs font-semibold ${
                language === 'hi' ? 'bg-white text-[#18181B] shadow-xs' : 'text-zinc-700'
              }`}
            >
              हिंदी
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenHistory}
            aria-label={`${copy.historyTitle} (${historyCount})`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm font-medium text-[#18181B] hover:bg-zinc-50"
          >
            <History className="h-4 w-4 text-zinc-700" aria-hidden="true" />
            <span className="hidden md:inline">{copy.historyTitle}</span>
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-zinc-800">
              {historyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={copy.navSettings}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm font-medium text-[#18181B] hover:bg-zinc-50"
          >
            <Settings className="h-4 w-4 text-zinc-700" aria-hidden="true" />
            <span className="hidden md:inline">{copy.navSettings}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
