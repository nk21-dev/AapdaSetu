import type { Language } from '../../types/crisis';

interface LanguageToggleProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
  compact?: boolean;
}

/**
 * Accessible bilingual English / Hindi pill toggle with aria-pressed state.
 */
export function LanguageToggle({
  language,
  onLanguageChange,
  compact = false,
}: LanguageToggleProps) {
  const heightClass = compact ? 'min-h-[36px] px-2.5' : 'min-h-[38px] px-3';
  const btnClass = (active: boolean) =>
    `${heightClass} rounded-lg text-xs font-semibold transition-colors ${
      active
        ? 'bg-white text-[#0F172A] shadow-2xs dark:bg-[#0F1722] dark:text-[#F8FAFC]'
        : 'text-[#475569] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:text-white'
    }`;

  return (
    <div
      role="group"
      aria-label="Language switch"
      className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F7F8F6] p-0.5 dark:border-[#1E293B] dark:bg-[#070D14]"
    >
      <button
        type="button"
        aria-pressed={language === 'en'}
        onClick={() => onLanguageChange('en')}
        className={btnClass(language === 'en')}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={language === 'hi'}
        onClick={() => onLanguageChange('hi')}
        className={btnClass(language === 'hi')}
      >
        हिंदी
      </button>
    </div>
  );
}
