import { z } from 'zod';

const CRISIS_CATEGORY_VALUES = [
  'flood',
  'medical',
  'fire',
  'accident',
  'missing_person',
  'safety',
  'food_shelter',
  'disaster',
  'other',
] as const;

const SEVERITY_VALUES = ['critical', 'high', 'moderate', 'low'] as const;
export type SeverityLevel = (typeof SEVERITY_VALUES)[number];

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
export type ActionStep = z.infer<typeof ActionStepSchema>;

export const CrisisAnalysisSchema = z.object({
  incidentTitle: z.string().min(1).max(260),
  crisisCategory: z.enum(CRISIS_CATEGORY_VALUES),
  severity: z.enum(SEVERITY_VALUES),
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
