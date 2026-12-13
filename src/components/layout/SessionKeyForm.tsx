import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { GEMINI_MODELS, type GeminiModelId, type Language } from '../../types/crisis';
import {
  clearSessionGeminiKey,
  getSessionGeminiKey,
  setSessionGeminiKey,
} from '../../utils/sessionKeyStore';

interface SessionKeyFormProps {
  language: Language;
  selectedModel: GeminiModelId;
  onModelChange: (model: GeminiModelId) => void;
}

/**
 * Form for selecting primary Gemini model and optional sessionStorage-only API key.
 */
export function SessionKeyForm({ language, selectedModel, onModelChange }: SessionKeyFormProps) {
  const [apiKeyInput, setApiKeyInput] = useState(() => getSessionGeminiKey());
  const [savedNote, setSavedNote] = useState('');
  const isHi = language === 'hi';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSessionGeminiKey(apiKeyInput);
    setSavedNote(isHi ? 'इस सत्र के लिए सहेजा गया।' : 'Saved for this browser session.');
  };

  const handleClear = () => {
    clearSessionGeminiKey();
    setApiKeyInput('');
    setSavedNote(isHi ? 'कुंजी हटा दी गई।' : 'Session key cleared.');
  };

  return (
    <form onSubmit={handleSave} className="mt-5 space-y-4">
      <div>
        <label htmlFor="model-select" className="block text-sm font-semibold text-[#18181B]">
          {isHi ? 'प्राथमिक मॉडल' : 'Primary Triage Model'}
        </label>
        <select
          id="model-select"
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value as GeminiModelId)}
          className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2.5 font-mono text-sm text-[#18181B]"
        >
          {GEMINI_MODELS.map((model) => (
            <option key={model} value={model}>
              {model} {model === 'gemini-4-hydrogen' ? '(Recommended)' : '(Fast Fallback)'}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="session-key-input" className="block text-sm font-semibold text-[#18181B]">
          <span className="inline-flex items-center gap-1.5">
            <KeyRound className="h-4 w-4 text-zinc-600" aria-hidden="true" />
            {isHi ? 'वैकल्पिक सत्र कुंजी (लोकल टेस्टिंग)' : 'Optional Session Key (Local Dev Only)'}
          </span>
        </label>
        <input
          id="session-key-input"
          type="password"
          value={apiKeyInput}
          onChange={(e) => setApiKeyInput(e.target.value)}
          placeholder="AIza..."
          autoComplete="off"
          className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] px-3 py-2.5 font-mono text-sm text-[#18181B]"
        />
        <p className="mt-1 text-xs text-zinc-600">
          {isHi
            ? 'केवल sessionStorage में रहता है (localStorage में कभी नहीं)।'
            : 'Stored in sessionStorage only (never localStorage) and cleared when tab closes.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="min-h-[44px] rounded-lg bg-[#18181B] px-4 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          {isHi ? 'सहेजें' : 'Save Session Key'}
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="min-h-[44px] rounded-lg border border-[#E4E4E7] px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          {isHi ? 'हटाएं' : 'Clear'}
        </button>
      </div>

      {savedNote && (
        <p role="status" aria-live="polite" className="text-xs font-medium text-[#047857]">
          {savedNote}
        </p>
      )}
    </form>
  );
}
