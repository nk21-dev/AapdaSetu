import { Mic, Square, Trash2, Upload } from 'lucide-react';
import { useRef } from 'react';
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
 * Live voice recording bar with audio file fallback and accessible status indicators.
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
  const isHi = language === 'hi';

  const handleAudioFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const attachment = await encodeAudioToAttachment(file, 0, file.name);
      const url = URL.createObjectURL(file);
      onUploadAudio(attachment, url);
    } catch {
      // Handled smoothly by voice input validator
    }
  };

  return (
    <div className="space-y-2 rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isRecording ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#B91C1C] px-3 text-xs font-semibold text-white hover:bg-red-800"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {isHi ? 'रिकॉर्डिंग रोकें' : 'Stop Recording'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onStart()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-white px-3 text-xs font-semibold text-[#18181B] ring-1 ring-[#E4E4E7] hover:bg-zinc-50"
            >
              <Mic className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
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
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md bg-white px-3 text-xs font-medium text-zinc-700 ring-1 ring-[#E4E4E7] hover:bg-zinc-50"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {isHi ? 'ऑडियो अपलोड' : 'Upload Audio'}
          </label>
        </div>

        {(isRecording || audioAttachment) && (
          <span
            aria-live="polite"
            className="rounded bg-white px-2 py-1 font-mono text-xs font-semibold text-[#18181B] ring-1 ring-[#E4E4E7]"
          >
            {isRecording ? `REC ${formattedDuration}` : `AUDIO ${formattedDuration}`}
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {error}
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
            onClick={onClear}
            aria-label={isHi ? 'ऑडियो हटाएं' : 'Remove voice note'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-zinc-700 hover:bg-red-50 hover:text-[#B91C1C]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
