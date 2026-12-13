import type { AudioAttachment, ImageAttachment } from '../types/crisis';
import { ALLOWED_AUDIO_MIME_TYPES } from '../types/crisis';
import { validateMediaFile } from './validators';

const MAX_IMAGE_DIMENSION = 1024;
const JPEG_QUALITY = 0.78;

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Unable to read image file "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

function readBlobAsBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.split(',')[1] ?? '';
      if (!base64) {
        reject(new Error('Failed to encode file data.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read file data.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Validates and compresses an image file via HTML5 Canvas before base64 encoding.
 * Scales images wider or taller than 1024px down to save bandwidth and API tokens.
 */
export async function compressImageToAttachment(file: File): Promise<ImageAttachment> {
  const check = validateMediaFile(file, 'image');
  if (!check.ok) {
    throw new Error(check.error);
  }

  const img = await loadImageElement(file);
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.width, img.height, 1));
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser Canvas context is unavailable for image compression.');
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  const base64Data = dataUrl.split(',')[1] ?? '';
  if (!base64Data) {
    throw new Error('Failed to compress image.');
  }

  const estimatedBytes = Math.max(1, Math.ceil((base64Data.length * 3) / 4));
  return {
    mimeType: 'image/jpeg',
    base64Data,
    name: file.name.slice(0, 120) || 'photo.jpg',
    sizeBytes: estimatedBytes,
  };
}

/**
 * Validates an audio Blob or File and encodes it into a typed AudioAttachment.
 */
export async function encodeAudioToAttachment(
  blob: Blob,
  durationSeconds: number,
  fileName = 'voice-note.webm',
): Promise<AudioAttachment> {
  const baseMime = (blob.type.split(';')[0] ?? 'audio/webm').trim().toLowerCase();
  const check = validateMediaFile({ type: baseMime, size: blob.size, name: fileName }, 'audio');
  if (!check.ok) {
    throw new Error(check.error);
  }

  const allowed: readonly string[] = ALLOWED_AUDIO_MIME_TYPES;
  const safeMime = allowed.includes(baseMime)
    ? (baseMime as AudioAttachment['mimeType'])
    : 'audio/webm';
  const base64Data = await readBlobAsBase64(blob);

  return {
    mimeType: safeMime,
    base64Data,
    durationSeconds: Math.max(0, Math.round(durationSeconds)),
    sizeBytes: blob.size,
  };
}
