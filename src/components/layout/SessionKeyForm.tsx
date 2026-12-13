import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { clearGeminiClientState } from '../../services/geminiService';
import { GEMINI_MODELS, type GeminiModelId, type Language } from '../../types/crisis';
import { getSessionGeminiKey, setSessionGeminiKey } from '../../utils/sessionKeyStore';

interface SessionKeyFormProps {
  language: Language;
  selectedModel: GeminiModelId;
  onModelChange: (model: GeminiModelId) => void;
  onKeyUpdated?: () => void;
}

/**
 * Form for selecting primary Gemini model and optional sessionStorage-only API key.
 */
export function SessionKeyForm({
  language,
  selectedModel,
  onModelChange,
  onKeyUpdated,
}: SessionKeyFormProps) {
  const [apiKeyInput, setApiKeyInput] = useState(() => getSessionGeminiKey());
  const [hasSessionKey, setHasSessionKey] = useState(() => Boolean(getSessionGeminiKey()));
  const [savedNote, setSavedNote] = useState('');
  const isHi = language === 'hi';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSessionGeminiKey(apiKeyInput);
    const active = Boolean(apiKeyInput.trim());
    setHasSessionKey(active);
    onKeyUpdated?.();
    setSavedNote(
      active
        ? isHi
          ? 'इस सत्र के लिए सहेजा गया।'
          : 'Saved for this browser session.'
        : isHi
          ? 'सत्र कुंजी हटाई गई—सर्वर कुंजी सक्रिय है।'
          : 'Session key cleared. Server key will be used.',
    );
  };

  const handleClear = () => {
    clearGeminiClientState();
    setApiKeyInput('');
    setHasSessionKey(false);
    onKeyUpdated?.();
    setSavedNote(
      isHi
        ? 'सत्र कुंजी हटा दी गई; अब सर्वर .env कुंजी उपयोग होगी।'
        : 'Session key cleared. Server key will be used.',
    );
  };

  return (
    <form onSubmit={handleSave} className="mt-5 space-y-4">
      <div>
        <label
          htmlFor="model-select"
          className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
        >
          {isHi ? 'प्राथमिक मॉडल' : 'Primary Triage Model'}
        </label>
        <select
          id="model-select"
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value as GeminiModelId)}
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {GEMINI_MODELS.map((model) => (
            <option key={model} value={model}>
              {model}{' '}
              {model === 'gemini-4-hydrogen'
                ? '(Recommended)'
                : model === 'gemini-3.8-flash'
                  ? '(Fallback 1)'
                  : '(Fast Fallback 2)'}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="session-key-input"
          className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
        >
          <span className="inline-flex items-center gap-1.5">
            <KeyRound className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
            {isHi ? 'वैकल्पिक सत्र कुंजी (लोकल / ओवरराइड)' : 'Optional Session Key (Override / Local)'}
          </span>
        </label>
        <input
          id="session-key-input"
          type="password"
          value={apiKeyInput}
          onChange={(e) => setApiKeyInput(e.target.value)}
          placeholder="AIza..."
          autoComplete="off"
          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {isHi
            ? 'केवल sessionStorage में रहता है (localStorage में कभी नहीं)।'
            : 'Stored in sessionStorage only (never localStorage) and cleared when tab closes.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="min-h-[44px] rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-600"
        >
          {isHi ? 'सहेजें' : 'Save Session Key'}
        </button>
        {hasSessionKey && (
          <button
            type="button"
            onClick={handleClear}
            className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {isHi ? 'सर्वर कुंजी उपयोग करें (सत्र हटाएं)' : 'Use Server Key (Clear Session)'}
          </button>
        )}
      </div>

      {savedNote && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-emerald-700 dark:text-emerald-400"
        >
          {savedNote}
        </p>
      )}
    </form>
  );
}
