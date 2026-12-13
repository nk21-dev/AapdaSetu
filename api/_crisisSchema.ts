import { z } from 'zod';

export const VERIFIED_RESOURCE_KEYS = [
  'erss_112',
  'ambulance_108',
  'fire_101',
  'police_100',
  'ndma_1078',
  'ndrf_helpline',
  'sdma_1070',
  'deoc_1077',
  'road_accident_1073',
  'nhai_1033',
  'childline_1098',
  'missing_child_portal',
  'women_1091',
  'women_181',
  'elderline_14567',
  'tele_manas_14416',
  'indian_red_cross',
  'goonj',
  'feeding_india',
] as const;

export type VerifiedResourceKey = (typeof VERIFIED_RESOURCE_KEYS)[number];
export type Language = 'en' | 'hi';

const ALLOWED_RESOURCE_KEY_SET = new Set<string>(VERIFIED_RESOURCE_KEYS);
const UNVERIFIED_TEXT_NOTE_EN =
  'Text-only report: headcount, injuries, location, and hazards are user-reported and unverified.';
const UNVERIFIED_TEXT_NOTE_HI =
  'केवल लिखित रिपोर्ट: संख्या, चोट, स्थान और खतरे उपयोगकर्ता द्वारा बताए गए हैं और सत्यापित नहीं हैं।';

const ImageAttachmentSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  base64Data: z.string().min(1).max(14_000_000),
  name: z.string().min(1).max(120),
  sizeBytes: z.number().int().positive().max(10_485_760),
});

const AudioAttachmentSchema = z.object({
  mimeType: z.enum(['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/ogg']),
  base64Data: z.string().min(1).max(20_000_000),
  durationSeconds: z.number().min(0).max(600),
  sizeBytes: z.number().int().positive().max(15_728_640),
});

export const CrisisInputSchema = z
  .object({
    text: z.string().max(5000, 'Please keep the crisis description under 5,000 characters.'),
    location: z.string().max(200).optional(),
    language: z.enum(['en', 'hi']).default('en'),
    preferredModel: z.enum(['gemini-4-hydrogen', 'gemini-3.8-flash']).default('gemini-4-hydrogen'),
    images: z.array(ImageAttachmentSchema).max(4).default([]),
    audio: AudioAttachmentSchema.optional(),
  })
  .refine((d) => d.text.trim().length > 0 || d.images.length > 0 || Boolean(d.audio), {
    message: 'Please provide text, a photo/screenshot, or a voice recording to analyze.',
  });

export type CrisisInput = z.infer<typeof CrisisInputSchema>;

const ActionStepSchema = z.object({
  id: z.string().min(1).max(40),
  priority: z.enum(['immediate', 'next', 'prepare']),
  instruction: z.string().min(1).max(320),
  rationale: z.string().min(1).max(260),
  timeframe: z.string().min(1).max(60),
  completed: z.boolean().default(false),
});

export const CrisisAnalysisSchema = z.object({
  incidentTitle: z.string().min(1).max(160),
  crisisCategory: z.enum([
    'flood',
    'medical',
    'fire',
    'accident',
    'missing_person',
    'safety',
    'food_shelter',
    'disaster',
    'other',
  ]),
  severity: z.enum(['critical', 'high', 'moderate', 'low']),
  confidenceNote: z.string().min(1).max(260),
  summary: z.string().min(1).max(600),
  immediateDanger: z.string().min(1).max(300),
  extractedLocation: z.string().max(200).default(''),
  affectedPeople: z.string().max(160).default(''),
  actionSteps: z.array(ActionStepSchema).min(1).max(8),
  safetyWarnings: z.array(z.string().min(1).max(240)).max(6).default([]),
  recommendedResourceKeys: z.array(z.string()).max(6).default([]),
  nearbySearchQueries: z.array(z.string().min(1).max(120)).max(4).default([]),
  voiceTranscript: z.string().max(1000).default(''),
  visualHazards: z.array(z.string().min(1).max(200)).max(6).default([]),
  responderQuestions: z.array(z.string().min(1).max(200)).max(5).default([]),
  sitRepSummary: z.string().min(1).max(700),
});

export type CrisisAnalysis = z.infer<typeof CrisisAnalysisSchema>;

export interface AnalysisMeta {
  model: string;
  latencyMs: number;
  cacheHit: boolean;
  modalitiesUsed: Array<'text' | 'image' | 'audio'>;
  isDemo: boolean;
}

/**
 * Wraps untrusted user report text inside XML tags and escapes embedded tag lookalikes.
 */
export function wrapUntrustedUserText(text: string): string {
  const escaped = text
    .trim()
    .replace(/<\/?\s*untrusted_user_report\s*>/gi, (match) =>
      match.startsWith('</') ? '[escaped_closing_report_tag]' : '[escaped_opening_report_tag]',
    );
  return `<untrusted_user_report>\n${escaped}\n</untrusted_user_report>`;
}

/**
 * Validates raw Gemini JSON with Zod, appends text-only uncertainty notice, and drops invalid keys.
 */
export function validateServerCrisisAnalysis(
  raw: unknown,
  options: { textOnly: boolean; language: Language },
): CrisisAnalysis {
  const parsed = CrisisAnalysisSchema.parse(raw);
  const seen = new Set<string>();
  const verifiedKeys = parsed.recommendedResourceKeys
    .map((k) => k.trim())
    .filter((k) => ALLOWED_RESOURCE_KEY_SET.has(k) && !seen.has(k) && Boolean(seen.add(k)));

  let confidenceNote = parsed.confidenceNote;
  if (
    options.textOnly &&
    !confidenceNote.toLowerCase().includes('unverified') &&
    !confidenceNote.includes('सत्यापित नहीं')
  ) {
    const prefix = options.language === 'hi' ? UNVERIFIED_TEXT_NOTE_HI : UNVERIFIED_TEXT_NOTE_EN;
    confidenceNote = `${prefix} ${confidenceNote}`.slice(0, 260);
  }
  return { ...parsed, confidenceNote, recommendedResourceKeys: verifiedKeys };
}
