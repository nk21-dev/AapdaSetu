import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../../types/crisis';

interface FollowUpBarProps {
  language: Language;
  isAnalyzing: boolean;
  onSubmitUpdate: (updateText: string) => void;
}

/**
 * Allows the responder/reporter to append new field updates and refresh the action plan.
 */
export function FollowUpBar({ language, isAnalyzing, onSubmitUpdate }: FollowUpBarProps) {
  const [updateText, setUpdateText] = useState('');
  const isHi = language === 'hi';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = updateText.trim();
    if (!clean) return;
    onSubmitUpdate(clean);
    setUpdateText('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#1E293B] dark:bg-[#0F1722]"
    >
      <label
        htmlFor="follow-up-input"
        className="block text-xs font-bold uppercase tracking-wide text-[#475569] dark:text-[#CBD5E1]"
      >
        {isHi ? 'ताज़ा स्थिति अपडेट जोड़ें' : 'Add Live Field Update'}
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="follow-up-input"
          type="text"
          maxLength={400}
          value={updateText}
          onChange={(e) => setUpdateText(e.target.value)}
          placeholder={
            isHi
              ? 'जैसे: पानी और बढ़ गया है / एम्बुलेंस पहुंच रही है...'
              : 'e.g., Water level rising / Ambulance reached gate...'
          }
          className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:bg-slate-800"
        />
        <button
          type="submit"
          disabled={isAnalyzing || updateText.trim().length === 0}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-700 dark:hover:bg-teal-600"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {isHi ? 'योजना अपडेट करें' : 'Refresh Plan'}
        </button>
      </div>
    </form>
  );
}
