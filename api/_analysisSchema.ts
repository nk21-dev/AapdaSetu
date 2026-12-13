import { z } from 'zod';
import { VERIFIED_RESOURCE_KEYS, type Language } from './_crisisSchema.js';

const ALLOWED_RESOURCE_KEY_SET = new Set<string>(VERIFIED_RESOURCE_KEYS);
const UNVERIFIED_TEXT_NOTE_EN =
  'Text-only report: headcount, injuries, location, and hazards are user-reported and unverified.';
const UNVERIFIED_TEXT_NOTE_HI =
  'केवल लिखित रिपोर्ट: संख्या, चोट, स्थान और खतरे उपयोगकर्ता द्वारा बताए गए हैं और सत्यापित नहीं हैं।';

const optStr = (max: number) =>
  z
    .string()
    .max(max)
    .nullish()
    .transform((v) => v ?? '');

const ActionStepSchema = z.object({
  id: z.string().min(1).max(64),
  priority: z.enum(['immediate', 'next', 'prepare']),
  instruction: z.string().min(1).max(600),
  rationale: z.string().min(1).max(450),
  timeframe: z.string().min(1).max(100),
  completed: z
    .boolean()
    .nullish()
    .transform((v) => v ?? false),
});

export const CrisisAnalysisSchema = z.object({
  incidentTitle: z.string().min(1).max(260),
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
  confidenceNote: z.string().min(1).max(450),
  summary: z.string().min(1).max(1500),
  immediateDanger: z.string().min(1).max(600),
  extractedLocation: optStr(300),
  affectedPeople: optStr(260),
  actionSteps: z.array(ActionStepSchema).min(1).max(10),
  safetyWarnings: z
    .array(z.string().min(1).max(400))
    .max(8)
    .nullish()
    .transform((v) => v ?? []),
  recommendedResourceKeys: z
    .array(z.string())
    .max(10)
    .nullish()
    .transform((v) => v ?? []),
  nearbySearchQueries: z
    .array(z.string().min(1).max(160))
    .max(6)
    .nullish()
    .transform((v) => v ?? []),
  voiceTranscript: optStr(2500),
  visualHazards: z
    .array(z.string().min(1).max(320))
    .max(8)
    .nullish()
    .transform((v) => v ?? []),
  responderQuestions: z
    .array(z.string().min(1).max(320))
    .max(6)
    .nullish()
    .transform((v) => v ?? []),
  sitRepSummary: z.string().min(1).max(2000),
});

export type CrisisAnalysis = z.infer<typeof CrisisAnalysisSchema>;

/**
 * Validates raw Gemini JSON with Zod, appends text-only uncertainty notice, and drops invalid keys.
 */
export function validateServerCrisisAnalysis(
  raw: unknown,
  options: { textOnly: boolean; hasImages?: boolean; hasAudio?: boolean; language: Language },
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
    confidenceNote = `${prefix} ${confidenceNote}`.slice(0, 450);
  }

  const allowImages = options.hasImages ?? !options.textOnly;
  const allowAudio = options.hasAudio ?? !options.textOnly;

  return {
    ...parsed,
    confidenceNote,
    recommendedResourceKeys: verifiedKeys,
    visualHazards: allowImages ? parsed.visualHazards : [],
    voiceTranscript: allowAudio ? parsed.voiceTranscript : '',
  };
}
