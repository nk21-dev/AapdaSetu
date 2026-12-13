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
      className="no-print rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs"
    >
      <label
        htmlFor="follow-up-input"
        className="block text-xs font-bold uppercase tracking-wide text-zinc-700"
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
          className="min-h-[44px] flex-1 rounded-lg border border-[#E4E4E7] px-3 text-sm text-[#18181B] placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={isAnalyzing || updateText.trim().length === 0}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#047857] px-4 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {isHi ? 'योजना अपडेट करें' : 'Refresh Plan'}
        </button>
      </div>
    </form>
  );
}
