import type { DemoScenario } from '../../data/demoScenarios';
import { getUiCopy } from '../../data/i18n';
import type { AudioAttachment, ImageAttachment, Language } from '../../types/crisis';
import { AnalyzeActionsBar } from './AnalyzeActionsBar';
import { DemoScenarioBar } from './DemoScenarioBar';
import { LocationField } from './LocationField';
import { MediaDropzone } from './MediaDropzone';
import { VoiceRecorderBar } from './VoiceRecorderBar';

interface InputStudioProps {
  language: Language;
  text: string;
  location: string;
  images: ImageAttachment[];
  mediaError: string | null;
  activeScenarioId: string | null;
  isAnalyzing: boolean;
  progressStage: string;
  voice: {
    isRecording: boolean;
    formattedDuration: string;
    audioUrl: string | null;
    audioAttachment: AudioAttachment | null;
    error: string | null;
    startRecording: () => Promise<void>;
    stopRecording: () => void;
    clearRecording: () => void;
    setUploadedAudio: (attachment: AudioAttachment, url: string) => void;
  };
  onTextChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onAddImages: (files: File[]) => Promise<void>;
  onRemoveImage: (index: number) => void;
  onSelectScenario: (scenario: DemoScenario) => void;
  onAnalyze: () => void;
  onCancel: () => void;
  onRunOfflineDemo: () => void;
}

/**
 * Multimodal field intake card supporting text, pasted/dropped photos, voice, and GPS.
 */
export function InputStudio(props: InputStudioProps) {
  const { language, text, location, images, mediaError, isAnalyzing, progressStage, voice } = props;
  const copy = getUiCopy(language);

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = Array.from(e.clipboardData.files).filter((f) => f.type.startsWith('image/'));
    if (pasted.length > 0) {
      e.preventDefault();
      void props.onAddImages(pasted);
    }
  };

  return (
    <section
      aria-labelledby="input-studio-heading"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#1E293B] dark:bg-[#0F1722]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2
            id="input-studio-heading"
            className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
          >
            {copy.inputStudioTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[#475569] dark:text-[#CBD5E1]">{copy.emptyStateBody}</p>
        </div>
        <span className="shrink-0 font-mono text-xs text-[#475569] dark:text-[#CBD5E1]">
          {text.length} / 5000
        </span>
      </div>

      <div className="mt-5 space-y-4">
        <DemoScenarioBar
          language={language}
          activeScenarioId={props.activeScenarioId}
          onSelectScenario={props.onSelectScenario}
        />

        <div>
          <label htmlFor="crisis-report-text" className="sr-only">
            {copy.inputStudioTitle}
          </label>
          <textarea
            id="crisis-report-text"
            rows={5}
            maxLength={5000}
            value={text}
            onPaste={handlePaste}
            onChange={(e) => props.onTextChange(e.target.value)}
            placeholder={copy.inputPlaceholder}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F7F8F6] p-3.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#475569] focus:bg-white dark:border-[#1E293B] dark:bg-[#070D14] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F1722]"
          />
        </div>

        <LocationField
          language={language}
          location={location}
          onLocationChange={props.onLocationChange}
        />

        <MediaDropzone
          language={language}
          images={images}
          onAddFiles={props.onAddImages}
          onRemoveImage={props.onRemoveImage}
          error={mediaError}
        />

        <VoiceRecorderBar
          language={language}
          isRecording={voice.isRecording}
          formattedDuration={voice.formattedDuration}
          audioUrl={voice.audioUrl}
          audioAttachment={voice.audioAttachment}
          error={voice.error}
          onStart={voice.startRecording}
          onStop={voice.stopRecording}
          onClear={voice.clearRecording}
          onUploadAudio={voice.setUploadedAudio}
        />

        <AnalyzeActionsBar
          language={language}
          isAnalyzing={isAnalyzing}
          progressStage={progressStage}
          onAnalyze={props.onAnalyze}
          onCancel={props.onCancel}
          onRunOfflineDemo={props.onRunOfflineDemo}
        />
      </div>
    </section>
  );
}
