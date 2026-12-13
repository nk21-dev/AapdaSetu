import type { VerifiedResource, VerifiedResourceKey } from '../types/crisis';
import { PRIMARY_VERIFIED_RESOURCES } from './verifiedResourcesPrimary';

const SUPPORT_AND_NGO_RESOURCES: readonly VerifiedResource[] = [
  {
    key: 'women_1091',
    name: 'Women Police Helpline',
    nameHi: 'महिला पुलिस हेल्पलाइन (1091)',
    category: 'support',
    phone: '1091',
    description: 'Rapid police support for women in immediate danger or distress.',
    descriptionHi: 'संकट में फंसी महिलाओं के लिए त्वरित पुलिस सहायता।',
    availability: '24×7 Toll-Free',
  },
  {
    key: 'women_181',
    name: 'Women Helpline (Domestic & Crisis)',
    nameHi: 'महिला हेल्पलाइन (181)',
    category: 'support',
    phone: '181',
    description: '24×7 crisis counseling, shelter referral, and legal aid for women.',
    descriptionHi: 'महिलाओं के लिए परामर्श, आश्रय और आपातकालीन मार्गदर्शन।',
    availability: '24×7 Toll-Free',
  },
  {
    key: 'elderline_14567',
    name: 'Elder Line (Senior Citizens)',
    nameHi: 'एल्डर लाइन — वरिष्ठ नागरिक (14567)',
    category: 'support',
    phone: '14567',
    description: 'National helpline for rescue, medical aid, and shelter for senior citizens.',
    descriptionHi: 'वरिष्ठ नागरिकों की देखभाल, बचाव और चिकित्सा मार्गदर्शन।',
    availability: '8 AM – 8 PM',
  },
  {
    key: 'tele_manas_14416',
    name: 'Tele-MANAS Mental Health',
    nameHi: 'टेली-मानस मानसिक स्वास्थ्य (14416)',
    category: 'support',
    phone: '14416',
    url: 'https://telemanas.mohfw.gov.in',
    description: 'Free Government of India psychological first aid during trauma and panic.',
    descriptionHi: 'तनाव, सदमे और घबराहट में निःशुल्क मानसिक स्वास्थ्य परामर्श।',
    availability: '24×7 Toll-Free',
  },
  {
    key: 'indian_red_cross',
    name: 'Indian Red Cross Society',
    nameHi: 'भारतीय रेड क्रॉस सोसाइटी',
    category: 'ngo',
    url: 'https://www.indianredcross.org',
    description: 'Disaster relief supplies, blood bank coordination, and first aid volunteers.',
    descriptionHi: 'आपदा राहत सामग्री, रक्तदान समन्वय और प्राथमिक उपचार।',
    availability: 'Verified Relief NGO',
  },
  {
    key: 'goonj',
    name: 'Goonj Disaster Relief',
    nameHi: 'गूंज आपदा राहत',
    category: 'ngo',
    url: 'https://goonj.org',
    description: 'Emergency dry rations, dignity kits, tarpaulins, and shelter supplies.',
    descriptionHi: 'आपातकालीन राशन, तिरपाल, कपड़े और आश्रय सामग्री सहायता।',
    availability: 'Verified Relief NGO',
  },
  {
    key: 'feeding_india',
    name: 'Feeding India',
    nameHi: 'फीडिंग इंडिया',
    category: 'ngo',
    url: 'https://www.feedingindia.org',
    description: 'Emergency cooked meals and community kitchen support during crises.',
    descriptionHi: 'संकट के समय पके हुए भोजन और सामुदायिक रसोई की सहायता।',
    availability: 'Verified Relief NGO',
  },
] as const;

/**
 * Audited directory of official Indian emergency helplines, portals, and verified relief NGOs.
 */
export const VERIFIED_RESOURCES: readonly VerifiedResource[] = [
  ...PRIMARY_VERIFIED_RESOURCES,
  ...SUPPORT_AND_NGO_RESOURCES,
];

const RESOURCE_MAP = new Map<VerifiedResourceKey, VerifiedResource>(
  VERIFIED_RESOURCES.map((resource) => [resource.key, resource]),
);

/**
 * Resolves audited resource records for a validated list of resource keys.
 */
export function getVerifiedResourcesByKeys(
  keys: readonly VerifiedResourceKey[],
): VerifiedResource[] {
  const seen = new Set<VerifiedResourceKey>();
  const resolved: VerifiedResource[] = [];
  for (const key of keys) {
    if (seen.has(key)) continue;
    const item = RESOURCE_MAP.get(key);
    if (item) {
      seen.add(key);
      resolved.push(item);
    }
  }
  return resolved;
}

/**
 * Builds an encoded HTTPS Google Maps search link for nearby shelters, hospitals, or police stations.
 */
export function buildMapsSearchUrl(query: string, location?: string): string {
  const combined = [query.trim(), location?.trim() ?? ''].filter(Boolean).join(' near ');
  const safeQuery = combined.slice(0, 160) || 'emergency hospital';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(safeQuery)}`;
}
