import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateFloodPreviewImage } from '../data/demoScenarios';
import { compressImageToAttachment, encodeAudioToAttachment } from '../utils/imageProcessor';
import { LruCache } from '../utils/lruCache';
import { buildGeminiRequestParts, buildSystemInstruction } from '../utils/promptBuilder';

describe('media processing, prompt builder, and LRU cache utilities', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('compresses images via Canvas, encodes audio attachments, and generates flood demo image', async () => {
    const drawImage = vi.fn();
    const fillRect = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage,
      fillRect,
      fillText: vi.fn(),
      fillStyle: '',
      font: '',
      createLinearGradient: () => ({ addColorStop: vi.fn() }),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/jpeg;base64,QUJDREVGRw==',
    );

    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:mock'), revokeObjectURL: vi.fn() });
    class MockImage {
      width = 2048;
      height = 1024;
      onload: (() => void) | null = null;
      set src(_v: string) {
        this.onload?.();
      }
    }
    vi.stubGlobal('Image', MockImage);

    const imgFile = new File(['abc'], 'flood.png', { type: 'image/png' });
    const compressed = await compressImageToAttachment(imgFile);
    expect(compressed.mimeType).toBe('image/jpeg');
    expect(compressed.base64Data).toBe('QUJDREVGRw==');
    expect(drawImage).toHaveBeenCalled();

    const floodPreview = generateFloodPreviewImage();
    expect(floodPreview?.mimeType).toBe('image/jpeg');

    const audioBlob = new Blob(['voice-bytes'], { type: 'audio/webm' });
    const audio = await encodeAudioToAttachment(audioBlob, 12.4);
    expect(audio.durationSeconds).toBe(12);
    expect(audio.base64Data.length).toBeGreaterThan(0);
  });

  it('evicts oldest entry when LRU cache exceeds capacity and builds multimodal prompt parts', () => {
    const cache = new LruCache<string>(2);
    cache.set('a', '1');
    cache.set('b', '2');
    expect(cache.get('a')).toBe('1');
    cache.set('c', '3');
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('c')).toBe('3');
    cache.clear();
    expect(cache.get('a')).toBeUndefined();

    const parts = buildGeminiRequestParts({
      text: 'Bus crash on NH-48',
      location: 'Manesar',
      language: 'hi',
      preferredModel: 'gemini-4-hydrogen',
      images: [{ mimeType: 'image/jpeg', base64Data: 'QUJD', name: 'bus.jpg', sizeBytes: 12 }],
      audio: { mimeType: 'audio/webm', base64Data: 'QUJD', durationSeconds: 5, sizeBytes: 10 },
    });
    expect(parts.length).toBe(3);
    expect(buildSystemInstruction('hi')).toContain('Hindi');
  });
});
