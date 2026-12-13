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

export const SERVER_GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
] as const;

export type Language = 'en' | 'hi';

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
    location: z
      .string()
      .max(200)
      .nullish()
      .transform((v) => v ?? undefined),
    language: z.enum(['en', 'hi']).default('en'),
    preferredModel: z.enum(SERVER_GEMINI_MODELS).default('gemini-4-hydrogen'),
    images: z.array(ImageAttachmentSchema).max(4).default([]),
    audio: AudioAttachmentSchema.optional(),
  })
  .refine((d) => d.text.trim().length > 0 || d.images.length > 0 || Boolean(d.audio), {
    message: 'Please provide text, a photo/screenshot, or a voice recording to analyze.',
  });

export type CrisisInput = z.infer<typeof CrisisInputSchema>;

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
