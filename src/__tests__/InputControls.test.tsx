import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocationField } from '../components/dashboard/LocationField';
import { MediaDropzone } from '../components/dashboard/MediaDropzone';
import { VoiceRecorderBar } from '../components/dashboard/VoiceRecorderBar';
import { useCrisisDraft } from '../hooks/useCrisisDraft';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';

function MediaAndVoiceHarness() {
  const draft = useCrisisDraft();
  const voice = useVoiceRecorder();

  return (
    <div>
      <LocationField language="en" location={draft.location} onLocationChange={draft.setLocation} />
      <MediaDropzone
        language="en"
        images={draft.images}
        onAddFiles={draft.addImages}
        onRemoveImage={draft.removeImage}
        error={draft.mediaError}
      />
      <VoiceRecorderBar
        language="en"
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
    </div>
  );
}

describe('Dashboard media, GPS, and voice recorder controls', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('attaches GPS coordinates and handles geolocation denial', async () => {
    const user = userEvent.setup();
    const getCurrentPosition = vi
      .fn()
      .mockImplementationOnce((ok: PositionCallback) =>
        ok({ coords: { latitude: 28.6139, longitude: 77.209 } } as GeolocationPosition),
      )
      .mockImplementationOnce((_ok: PositionCallback, err: PositionErrorCallback) =>
        err({ code: 1 } as GeolocationPositionError),
      );
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<MediaAndVoiceHarness />);
    await user.click(screen.getByRole('button', { name: /GPS/i }));
    expect(screen.getByLabelText(/Location or landmark/i)).toHaveValue('28.6139, 77.2090');

    await user.click(screen.getByRole('button', { name: /GPS/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/denied/i);
  });

  it('compresses uploaded photo, rejects unsupported file, and records/clears voice audio', async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/jpeg;base64,QUJDREVGRw==',
    );
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:preview'),
      revokeObjectURL: vi.fn(),
    });
    class MockImage {
      width = 800;
      height = 600;
      onload: (() => void) | null = null;
      set src(_v: string) {
        this.onload?.();
      }
    }
    vi.stubGlobal('Image', MockImage);

    const trackStop = vi.fn();
    const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [{ stop: trackStop }] });
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });

    class MockMediaRecorder {
      static isTypeSupported = () => true;
      mimeType = 'audio/webm';
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      start = vi.fn();
      stop = () => {
        this.ondataavailable?.({ data: new Blob(['voice'], { type: 'audio/webm' }) });
        this.onstop?.();
      };
    }
    vi.stubGlobal('MediaRecorder', MockMediaRecorder);

    render(<MediaAndVoiceHarness />);

    const photoInput = document.getElementById('crisis-photo-input') as HTMLInputElement;
    fireEvent.change(photoInput, {
      target: { files: [new File(['bad'], 'bad.svg', { type: 'image/svg+xml' })] },
    });
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());

    const dropZone = photoInput.parentElement as HTMLElement;
    fireEvent.dragOver(dropZone);
    fireEvent.dragLeave(dropZone);
    fireEvent.drop(dropZone, {
      dataTransfer: { files: [new File(['img'], 'scene.png', { type: 'image/png' })] },
    });
    await waitFor(() => expect(screen.getByAltText(/scene\.png/i)).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: /Remove scene\.png/i }));
    expect(screen.queryByAltText(/scene\.png/i)).not.toBeInTheDocument();

    const audioInput = document.getElementById('crisis-audio-input') as HTMLInputElement;
    fireEvent.change(audioInput, {
      target: { files: [new File(['aud'], 'note.webm', { type: 'audio/webm' })] },
    });
    await waitFor(() =>
      expect(screen.getByLabelText('Recorded voice preview')).toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: /Remove voice note/i }));

    await user.click(screen.getByRole('button', { name: /Record Voice Note/i }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Stop Recording/i })).toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: /Stop Recording/i }));
    await waitFor(() =>
      expect(screen.getByLabelText('Recorded voice preview')).toBeInTheDocument(),
    );
    expect(trackStop).toHaveBeenCalled();
  });
});
