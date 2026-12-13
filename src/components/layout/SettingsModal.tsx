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
  onPreviewOfflineDemo,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogA11y(isOpen, dialogRef, onClose);
  if (!isOpen) return null;

  const isHi = language === 'hi';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="w-full max-w-md rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="settings-title" className="text-lg font-bold text-[#18181B]">
              {isHi ? 'Gemini API और मॉडल सेटिंग्स' : 'Gemini Model & Session Settings'}
            </h2>
            <p className="mt-1 text-xs text-zinc-600">
              {isHi
                ? 'Vercel पर सर्वर-साइड GEMINI_API_KEY उपयोग होता है।'
                : 'On Vercel, calls use the server-side GEMINI_API_KEY automatically.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isHi ? 'सेटिंग्स बंद करें' : 'Close settings'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <SessionKeyForm
          language={language}
          selectedModel={selectedModel}
          onModelChange={onModelChange}
        />

        <div className="mt-5 border-t border-[#E4E4E7] pt-4">
          <button
            type="button"
            onClick={() => {
              onPreviewOfflineDemo();
              onClose();
            }}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#047857] bg-[#ECFDF5] px-4 text-sm font-semibold text-[#047857] hover:bg-emerald-100"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'ऑफ़लाइन सैंपल परिणाम देखें' : 'Preview Sample Offline Output'}
          </button>
        </div>
      </div>
    </div>
  );
}
