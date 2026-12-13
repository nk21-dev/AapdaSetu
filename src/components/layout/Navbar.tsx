import { Activity, History, Moon, Settings, Shield, Sun } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { AppRoute } from '../../hooks/useAppRoute';
import type { ThemeMode } from '../../hooks/useTheme';
import type { Language } from '../../types/crisis';
import { LanguageToggle } from './LanguageToggle';

interface NavbarProps {
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  historyCount: number;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

/**
 * Clean top navigation bar for the Crisis Command Dashboard with home link and utility controls.
 */
export function Navbar({
  onNavigate,
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  historyCount,
  onOpenHistory,
  onOpenSettings,
}: NavbarProps) {
  const copy = getUiCopy(language);
  const isDark = theme === 'dark';

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0F1722]/95">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {copy.skipToMain}
      </a>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          aria-label="LIFEBridge AI Home"
          className="flex min-h-[44px] items-center gap-3 rounded-xl text-left"
        >
          <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-white shadow-xs">
            <Shield className="h-5 w-5" aria-hidden="true" />
            <Activity className="absolute h-2.5 w-2.5 text-white" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              {copy.brandName}
            </span>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              {copy.brandTagline}
            </span>
          </span>
        </button>

        <nav
          aria-label="Dashboard controls"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          <LanguageToggle language={language} onLanguageChange={onLanguageChange} />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-teal-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            aria-label={`${copy.historyTitle} (${historyCount})`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <History className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
            <span className="hidden md:inline">{copy.historyTitle}</span>
            <span className="rounded-md bg-[#EAF3F1] px-1.5 py-0.5 font-mono text-xs font-bold text-[#0F766E] dark:bg-teal-900/60 dark:text-teal-300">
              {historyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={copy.navSettings}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Settings className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
            <span className="hidden md:inline">{copy.navSettings}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
