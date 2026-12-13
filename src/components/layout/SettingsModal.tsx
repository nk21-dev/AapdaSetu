import { Sparkles, X } from 'lucide-react';
import { useRef } from 'react';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import type { GeminiModelId, Language } from '../../types/crisis';
import { SessionKeyForm } from './SessionKeyForm';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  selectedModel: GeminiModelId;
  onModelChange: (model: GeminiModelId) => void;
  serverKeyConfigured: boolean;
  onKeyUpdated: () => void;
  onPreviewOfflineDemo: () => void;
}

/**
 * Accessible API & model settings dialog. Keys are kept in memory/sessionStorage only.
 */
export function SettingsModal({
  isOpen,
  onClose,
  language,
  selectedModel,
  onModelChange,
  serverKeyConfigured,
  onKeyUpdated,
  onPreviewOfflineDemo,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogA11y(isOpen, dialogRef, onClose);
  if (!isOpen) return null;

  const isHi = language === 'hi';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl dark:border-[#1E293B] dark:bg-[#0F1722]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="settings-title"
              className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {isHi ? 'Gemini API और मॉडल सेटिंग्स' : 'Gemini Model & Session Settings'}
            </h2>
            <p className="mt-1 text-xs text-[#475569] dark:text-[#CBD5E1]">
              {serverKeyConfigured
                ? isHi
                  ? 'सर्वर GEMINI_API_KEY सक्रिय है। नीचे की कुंजी वैकल्पिक ओवरराइड है।'
                  : 'Server GEMINI_API_KEY is active. Any key below acts as an optional override.'
                : isHi
                  ? 'सर्वर कुंजी सेट नहीं है। लोकल टेस्टिंग के लिए सत्र कुंजी जोड़ें या डेमो देखें।'
                  : 'Server key is not configured. Add a session key below or preview the sample output.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'सेटिंग्स बंद करें' : 'Close settings'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <SessionKeyForm
          language={language}
          selectedModel={selectedModel}
          onModelChange={onModelChange}
          onKeyUpdated={onKeyUpdated}
        />

        <div className="mt-5 border-t border-[#E2E8F0] pt-4 dark:border-[#1E293B]">
          <button
            type="button"
            onClick={() => {
              onPreviewOfflineDemo();
              onClose();
            }}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Sparkles className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6]" aria-hidden="true" />
            {isHi ? 'उदाहरण परिणाम देखें' : 'Try Sample Output'}
          </button>
        </div>
      </div>
    </div>
  );
}
