import type { AppRoute } from '../../hooks/useAppRoute';
import type { Language } from '../../types/crisis';

interface FooterProps {
  language: Language;
  onNavigate: (route: AppRoute) => void;
  onOpenSettings: () => void;
}

/**
 * Accessible civic footer with safety disclaimer and direct navigation links.
 */
export function Footer({ language, onNavigate, onOpenSettings }: FooterProps) {
  const isHi = language === 'hi';

  return (
    <footer className="no-print border-t border-[#E4E4E7] bg-white py-8 dark:border-[#1E293B] dark:bg-[#111827]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-sm font-bold text-[#18181B] dark:text-[#F8FAFC]">
            {isHi ? 'लाइफब्रिज AI — संकट से समाधान तक' : 'LIFEBridge AI — From Crisis to Action'}
          </p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-slate-300">
            {isHi
              ? 'यह सहायता मार्गदर्शन के लिए है; जान का खतरा होने पर पहले 112 पर कॉल करें।'
              : 'Decision-support guide only. Always dial 112 first in life-threatening emergencies.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="min-h-[40px] rounded-md px-2.5 text-zinc-700 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isHi ? 'होम' : 'Home'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="min-h-[40px] rounded-md px-2.5 text-zinc-700 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isHi ? 'डैशबोर्ड' : 'Dashboard'}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[40px] rounded-md px-2.5 text-zinc-700 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isHi ? 'API सेटिंग्स' : 'API Settings'}
          </button>
        </div>
      </div>
    </footer>
  );
}
