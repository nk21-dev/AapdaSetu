import type { CrisisInput } from '../types/crisis';

/**
 * Minimal in-memory Least-Recently-Used cache to avoid duplicate Gemini API calls.
 */
export class LruCache<T> {
  private readonly maxEntries: number;
  private readonly store = new Map<string, T>();

  constructor(maxEntries = 10) {
    this.maxEntries = Math.max(1, maxEntries);
  }

  get(key: string): T | undefined {
    const existing = this.store.get(key);
    if (existing === undefined) return undefined;
    this.store.delete(key);
    this.store.set(key, existing);
    return existing;
  }

  set(key: string, value: T): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, value);
  }

  clear(): void {
    this.store.clear();
  }
}

/**
 * Computes a compact deterministic cache key from multimodal crisis inputs.
 */
export function buildCrisisCacheKey(input: CrisisInput): string {
  const imageSig = input.images
    .map((img) => `${img.mimeType}:${img.sizeBytes}:${img.base64Data.slice(0, 32)}`)
    .join('|');
  const audioSig = input.audio
    ? `${input.audio.mimeType}:${input.audio.sizeBytes}:${input.audio.base64Data.slice(0, 32)}`
    : 'none';
  return JSON.stringify([
    input.language,
    input.preferredModel,
    input.location?.trim().toLowerCase() ?? '',
    input.text.trim(),
    imageSig,
    audioSig,
  ]);
}
