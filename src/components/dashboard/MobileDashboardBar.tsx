import { ArrowUpDown, PhoneCall } from 'lucide-react';
import type { Language } from '../../types/crisis';

interface MobileDashboardBarProps {
  language: Language;
  hasResult: boolean;
}

/**
 * Thumb-friendly sticky mobile emergency bar providing 1-tap 112 calling and section jump.
 */
export function MobileDashboardBar({ language, hasResult }: MobileDashboardBarProps) {
  const isHi = language === 'hi';

  const jumpTo = (targetId: string) => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-[#E2E8F0] bg-white/95 p-2.5 backdrop-blur lg:hidden dark:border-[#1E293B] dark:bg-[#0F1722]/95">
      <a
        href="tel:112"
        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-3 text-xs font-bold text-white"
      >
        <PhoneCall className="h-4 w-4" aria-hidden="true" />
        {isHi ? 'आपातकाल 112 कॉल करें' : 'Call 112 Emergency'}
      </a>
      <button
        type="button"
        onClick={() => jumpTo(hasResult ? 'triage-results-pane' : 'input-studio-heading')}
        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F7F8F6] px-3 text-xs font-semibold text-[#0F172A] dark:border-[#1E293B] dark:bg-[#070D14] dark:text-[#F8FAFC]"
      >
        <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
        {hasResult ? (isHi ? 'रिपोर्ट देखें' : 'View Report') : isHi ? 'फॉर्म पर जाएं' : 'Form'}
      </button>
    </div>
  );
}
