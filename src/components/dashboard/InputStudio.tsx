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
 * Multimodal crisis input studio supporting typed text, pasted/dropped photos, voice, and GPS.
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
      className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="input-studio-heading" className="text-base font-bold text-[#18181B]">
          {copy.inputStudioTitle}
        </h2>
        <span className="font-mono text-xs text-zinc-500">{text.length} / 5000</span>
      </div>

      <div className="mt-4 space-y-4">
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
            className="w-full rounded-lg border border-[#E4E4E7] bg-white p-3 text-sm leading-relaxed text-[#18181B] placeholder:text-zinc-500"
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
