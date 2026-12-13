import {
  ALLOWED_AUDIO_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  CrisisAnalysisSchema,
  CrisisInputSchema,
  VERIFIED_RESOURCE_KEYS,
  type CrisisAnalysis,
  type CrisisInput,
  type Language,
  type VerifiedResourceKey,
} from '../types/crisis';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const ALLOWED_RESOURCE_KEY_SET = new Set<string>(VERIFIED_RESOURCE_KEYS);
const UNVERIFIED_TEXT_NOTE_EN =
  'Text-only report: headcount, injuries, location, and hazards are user-reported and unverified.';
const UNVERIFIED_TEXT_NOTE_HI =
  'केवल लिखित रिपोर्ट: संख्या, चोट, स्थान और खतरे उपयोगकर्ता द्वारा बताए गए हैं और सत्यापित नहीं हैं।';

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
 * Detects whether a location string includes browser GPS latitude/longitude coordinates.
 */
export function hasGpsCoordinates(locationText: string): boolean {
  return /\b-?\d{1,2}\.\d{3,},\s*-?\d{1,3}\.\d{3,}\b/.test(locationText);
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
 * Validates raw Gemini JSON output with Zod, enforces text-only uncertainty notice,
 * and drops any unverified resource keys.
 */
export function validateCrisisAnalysisPayload(
  raw: unknown,
  options?: { textOnly?: boolean; hasImages?: boolean; hasAudio?: boolean; language?: Language },
): CrisisAnalysis {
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

  let confidenceNote = parsed.confidenceNote;
  if (options?.textOnly) {
    const requiredNote =
      options.language === 'hi' ? UNVERIFIED_TEXT_NOTE_HI : UNVERIFIED_TEXT_NOTE_EN;
    if (
      !confidenceNote.toLowerCase().includes('unverified') &&
      !confidenceNote.includes('सत्यापित नहीं')
    ) {
      confidenceNote = `${requiredNote} ${confidenceNote}`.slice(0, 450);
    }
  }

  const allowImages = options?.hasImages ?? !options?.textOnly;
  const allowAudio = options?.hasAudio ?? !options?.textOnly;

  return {
    ...parsed,
    confidenceNote,
    recommendedResourceKeys: verifiedKeys,
    visualHazards: allowImages ? parsed.visualHazards : [],
    voiceTranscript: allowAudio ? parsed.voiceTranscript : '',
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
