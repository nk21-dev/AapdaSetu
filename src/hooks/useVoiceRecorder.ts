import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioAttachment } from '../types/crisis';
import { encodeAudioToAttachment } from '../utils/imageProcessor';

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return 'audio/webm';
  }
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? 'audio/webm';
}

/**
 * Formats seconds as `mm:ss`.
 */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Browser MediaRecorder hook with live timer, ObjectURL playback, and safe cleanup.
 */
export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioAttachment, setAudioAttachment] = useState<AudioAttachment | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const secondsRef = useRef(0);

  const stopTracksAndTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const clearRecording = useCallback(() => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioAttachment(null);
    setElapsedSeconds(0);
    setError(null);
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      stopTracksAndTimer();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl, stopTracksAndTimer]);

  const startRecording = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError(
        'Voice recording is not supported in this browser. You can upload an audio file instead.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickSupportedMimeType();
      const recorder = new MediaRecorder(stream, { mimeType });
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      secondsRef.current = 0;
      setElapsedSeconds(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stopTracksAndTimer();
        setIsRecording(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType });
        if (blob.size === 0) return;
        const nextUrl = URL.createObjectURL(blob);
        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        void encodeAudioToAttachment(blob, secondsRef.current)
          .then((attachment) => setAudioAttachment(attachment))
          .catch((err: unknown) => {
            setError(err instanceof Error ? err.message : 'Unable to process recorded audio.');
          });
      };

      recorder.start(250);
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        secondsRef.current += 1;
        setElapsedSeconds(secondsRef.current);
      }, 1000);
    } catch {
      stopTracksAndTimer();
      setIsRecording(false);
      setError('Microphone permission was denied. Allow mic access or upload an audio clip.');
    }
  }, [stopTracksAndTimer]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }, []);

  const setUploadedAudio = useCallback((attachment: AudioAttachment, url: string) => {
    setError(null);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setAudioAttachment(attachment);
    setElapsedSeconds(attachment.durationSeconds);
  }, []);

  return {
    isRecording,
    elapsedSeconds,
    formattedDuration: formatDuration(elapsedSeconds),
    audioUrl,
    audioAttachment,
    error,
    startRecording,
    stopRecording,
    clearRecording,
    setUploadedAudio,
  };
}
