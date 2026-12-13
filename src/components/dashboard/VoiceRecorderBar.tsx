import { Mic, Square, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { AudioAttachment, Language } from '../../types/crisis';
import { encodeAudioToAttachment } from '../../utils/imageProcessor';

interface VoiceRecorderBarProps {
  language: Language;
  isRecording: boolean;
  formattedDuration: string;
  audioUrl: string | null;
  audioAttachment: AudioAttachment | null;
  error: string | null;
  onStart: () => Promise<void>;
  onStop: () => void;
  onClear: () => void;
  onUploadAudio: (attachment: AudioAttachment, url: string) => void;
}

/**
 * Live voice recording bar with audio file fallback and accessible error feedback.
 */
export function VoiceRecorderBar({
  language,
  isRecording,
  formattedDuration,
  audioUrl,
  audioAttachment,
  error,
  onStart,
  onStop,
  onClear,
  onUploadAudio,
}: VoiceRecorderBarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const isHi = language === 'hi';

  const handleAudioFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    try {
      const attachment = await encodeAudioToAttachment(file, 0, file.name);
      const url = URL.createObjectURL(file);
      onUploadAudio(attachment, url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to attach audio file.');
    }
  };

  const activeError = uploadError ?? error;

  return (
    <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F7F8F6] p-3 dark:border-[#1E293B] dark:bg-[#070D14]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {isRecording ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#DC2626] px-3 text-xs font-semibold text-white hover:bg-red-700"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {isHi ? 'रिकॉर्डिंग रोकें' : 'Stop Recording'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                void onStart();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Mic className="h-4 w-4 text-[#DC2626] dark:text-[#FCA5A5]" aria-hidden="true" />
              {isHi ? 'आवाज़ रिकॉर्ड करें' : 'Record Voice Note'}
            </button>
          )}

          <input
            ref={fileRef}
            id="crisis-audio-input"
            type="file"
            accept="audio/webm,audio/mp4,audio/mpeg,audio/wav,audio/ogg"
            onChange={(e) => {
              void handleAudioFile(e.target.files?.[0]);
              e.target.value = '';
            }}
            className="sr-only"
          />
          <label
            htmlFor="crisis-audio-input"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {isHi ? 'ऑडियो अपलोड' : 'Upload Audio'}
          </label>
        </div>

        {(isRecording || audioAttachment) && (
          <span
            aria-live="polite"
            className="rounded-md bg-white px-2 py-1 font-mono text-xs font-semibold text-[#0F172A] ring-1 ring-[#E2E8F0] dark:bg-[#0F1722] dark:text-[#F8FAFC] dark:ring-[#1E293B]"
          >
            {isRecording ? `REC ${formattedDuration}` : `AUDIO ${formattedDuration}`}
          </span>
        )}
      </div>

      {activeError && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
          {activeError}
        </p>
      )}

      {audioUrl && (
        <div className="flex items-center gap-2 pt-1">
          <audio
            controls
            src={audioUrl}
            className="h-9 w-full"
            aria-label="Recorded voice preview"
          />
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              onClear();
            }}
            aria-label={isHi ? 'ऑडियो हटाएं' : 'Remove voice note'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-red-950 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
