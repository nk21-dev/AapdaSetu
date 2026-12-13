import {
  ALLOWED_AUDIO_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  CrisisAnalysisSchema,
  CrisisInputSchema,
  VERIFIED_RESOURCE_KEYS,
  type CrisisAnalysis,
  type CrisisInput,
  type VerifiedResourceKey,
} from '../types/crisis';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const ALLOWED_RESOURCE_KEY_SET = new Set<string>(VERIFIED_RESOURCE_KEYS);

/**
 * Validates and normalizes user crisis input before sending to AI or backend.
 */
export function validateCrisisInput(raw: unknown): CrisisInput {
  return CrisisInputSchema.parse(raw);
}

/**
 * Checks whether a URL uses an allowlisted safe scheme (`https:` or `tel:`).
 * Rejects `javascript:`, `data:`, `http:`, and malformed links.
 */
export function isSafeHref(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('tel:')) {
    const digits = trimmed.slice(4).trim();
    return /^[+\d][\d\s-]{1,20}$/.test(digits);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Wraps untrusted user text in XML delimiter tags and escapes embedded tag lookalikes
 * to defend against prompt-injection attempts.
 */
export function wrapUntrustedUserText(text: string): string {
  const normalized = text.trim();
  const escaped = normalized.replace(/<\/?\s*untrusted_user_report\s*>/gi, (match) =>
    match.startsWith('</') ? '[escaped_closing_report_tag]' : '[escaped_opening_report_tag]',
  );
  return `<untrusted_user_report>\n${escaped}\n</untrusted_user_report>`;
}

/**
 * Validates raw Gemini JSON output with Zod and strips any unverified resource keys.
 */
export function validateCrisisAnalysisPayload(raw: unknown): CrisisAnalysis {
  const parsed = CrisisAnalysisSchema.parse(raw);
  const verifiedKeys: VerifiedResourceKey[] = [];
  const seen = new Set<string>();

  for (const key of parsed.recommendedResourceKeys) {
    const trimmed = key.trim();
    if (ALLOWED_RESOURCE_KEY_SET.has(trimmed) && !seen.has(trimmed)) {
      seen.add(trimmed);
      verifiedKeys.push(trimmed as VerifiedResourceKey);
    }
  }

  return {
    ...parsed,
    recommendedResourceKeys: verifiedKeys,
  };
}

/**
 * Validates an image or audio File object against MIME allowlists and byte limits.
 */
export function validateMediaFile(
  file: Pick<File, 'type' | 'size' | 'name'>,
  kind: 'image' | 'audio',
): { ok: true } | { ok: false; error: string } {
  const baseMime = (file.type.split(';')[0] ?? '').trim().toLowerCase();
  if (kind === 'image') {
    const allowed: readonly string[] = ALLOWED_IMAGE_MIME_TYPES;
    if (!allowed.includes(baseMime)) {
      return { ok: false, error: `${file.name}: Only JPG, PNG, or WebP photos are supported.` };
    }
    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: `${file.name}: Photo must be smaller than 10 MB.` };
    }
    return { ok: true };
  }

  const allowedAudio: readonly string[] = ALLOWED_AUDIO_MIME_TYPES;
  if (!allowedAudio.includes(baseMime)) {
    return {
      ok: false,
      error: `${file.name}: Only WebM, MP4, MP3, WAV, or OGG audio is supported.`,
    };
  }
  if (file.size <= 0 || file.size > MAX_AUDIO_BYTES) {
    return { ok: false, error: `${file.name}: Audio note must be smaller than 15 MB.` };
  }
  return { ok: true };
}
