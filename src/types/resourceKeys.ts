import { z } from 'zod';

export const VERIFIED_RESOURCE_KEYS = [
  'erss_112',
  'ambulance_108',
  'fire_101',
  'police_100',
  'ndrf_1078',
  'sdma_1070',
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

export const VerifiedResourceKeySchema = z.enum(VERIFIED_RESOURCE_KEYS);
export type VerifiedResourceKey = z.infer<typeof VerifiedResourceKeySchema>;
