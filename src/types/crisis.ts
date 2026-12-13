import { z } from 'zod';
import { CrisisAnalysisSchema, type ActionStep, type SeverityLevel } from './crisisAnalysisSchema';
import { VERIFIED_RESOURCE_KEYS, type VerifiedResourceKey } from './resourceKeys';

export {
  CrisisAnalysisSchema,
  VERIFIED_RESOURCE_KEYS,
  type ActionStep,
  type SeverityLevel,
  type VerifiedResourceKey,
};

const LANGUAGE_VALUES = ['en', 'hi'] as const;
export type Language = (typeof LANGUAGE_VALUES)[number];

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
] as const;

const ImageAttachmentSchema = z.object({
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  base64Data: z.string().min(1).max(14_000_000),
  name: z.string().min(1).max(120),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(10 * 1024 * 1024),
});
export type ImageAttachment = z.infer<typeof ImageAttachmentSchema>;

const AudioAttachmentSchema = z.object({
  mimeType: z.enum(ALLOWED_AUDIO_MIME_TYPES),
  base64Data: z.string().min(1).max(21_000_000),
  durationSeconds: z.number().min(0).max(600),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(15 * 1024 * 1024),
});
export type AudioAttachment = z.infer<typeof AudioAttachmentSchema>;

export const GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
] as const;
export type GeminiModelId = (typeof GEMINI_MODELS)[number];

export const CrisisInputSchema = z
  .object({
    text: z.string().max(5000).default(''),
    location: z.string().max(200).optional(),
    language: z.enum(LANGUAGE_VALUES).default('en'),
    preferredModel: z.enum(GEMINI_MODELS).default('gemini-4-hydrogen'),
    images: z.array(ImageAttachmentSchema).max(4).default([]),
    audio: AudioAttachmentSchema.optional(),
  })
  .refine(
    (data) => data.text.trim().length > 0 || data.images.length > 0 || data.audio !== undefined,
    { message: 'Please share a description, photo, or voice note so we can help.' },
  );
export type CrisisInput = z.infer<typeof CrisisInputSchema>;

export interface CrisisAnalysis extends Omit<
  z.infer<typeof CrisisAnalysisSchema>,
  'recommendedResourceKeys'
> {
  recommendedResourceKeys: VerifiedResourceKey[];
}

export interface VerifiedResource {
  key: VerifiedResourceKey;
  name: string;
  nameHi: string;
  category: 'emergency' | 'disaster' | 'rescue' | 'support' | 'ngo';
  phone?: string;
  url?: string;
  description: string;
  descriptionHi: string;
  availability: string;
}

export interface AnalysisMeta {
  model: string;
  latencyMs: number;
  cacheHit: boolean;
  modalitiesUsed: Array<'text' | 'image' | 'audio'>;
  isDemo: boolean;
}

export interface IncidentHistoryItem {
  id: string;
  createdAt: string;
  inputPreview: string;
  language: Language;
  analysis: CrisisAnalysis;
  meta: AnalysisMeta;
}
