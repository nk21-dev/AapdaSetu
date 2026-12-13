import type { ImageAttachment, Language } from '../types/crisis';

export interface DemoScenario {
  id: string;
  label: string;
  labelHi: string;
  tag: string;
  location: string;
  language: Language;
  text: string;
  includeFloodPhoto?: boolean;
}

export const DEMO_SCENARIOS: readonly DemoScenario[] = [
  {
    id: 'flooded-school',
    label: 'Flooded School (40 Kids Trapped)',
    labelHi: 'बाढ़ग्रस्त स्कूल (40 बच्चे फंसे)',
    tag: 'Flood • Critical',
    location: 'Government Primary School, Riverbank Ward 4',
    language: 'en',
    includeFloodPhoto: true,
    text: 'Water entered ground floor classrooms fast, almost waist deep now. We moved 40 children and 4 teachers to the first floor. Main power is off, street outside is flooded, phone battery is 18%. Need rescue boat and medical check.',
  },
  {
    id: 'highway-accident-hi',
    label: 'NH-48 Road Accident (Hindi)',
    labelHi: 'NH-48 सड़क दुर्घटना (हिन्दी)',
    tag: 'Accident • Hindi',
    location: 'NH-48 near Manesar Toll Plaza, Haryana',
    language: 'hi',
    text: 'NH-48 पर मानेसर टोल के पास कार और ट्रक की टक्कर हो गई है। दो यात्री घायल हैं और एक को पैर में गहरी चोट है। गाड़ी से पेट्रोल की गंध आ रही है, ट्रैफिक पूरी तरह जाम है। तुरंत मदद भेजें।',
  },
  {
    id: 'missing-child-hinglish',
    label: 'Missing Child at Station (Hinglish)',
    labelHi: 'स्टेशन पर लापता बच्चा (Hinglish)',
    tag: 'Missing Child',
    location: 'New Delhi Railway Station, Platform 4',
    language: 'en',
    text: 'Mera 7 saal ka beta Aarav platform 4 par bheed mein 15 minute pehle alag ho gaya hai. Usne neeli T-shirt aur kaala school bag pehna hai. Announcement counter par bataya hai par abhi tak mila nahi. Kya karein?',
  },
  {
    id: 'shelter-food-crisis',
    label: 'Migrant Shelter Food & Water Crisis',
    labelHi: 'राहत शिविर में भोजन-पानी संकट',
    tag: 'Food & Relief',
    location: 'Yamuna Floodplain Relief Camp, East Delhi',
    language: 'en',
    text: 'Waterlogging has cut off the temporary camp near Yamuna bank since morning. About 65 migrant workers including 12 infants and 8 elderly people have no clean drinking water, baby milk, or cooked meals.',
  },
] as const;

/**
 * Generates a lightweight Canvas flood-street illustration image on demand
 * so demo scenarios showcase multimodal image analysis with zero static image bloat.
 */
export function generateFloodPreviewImage(): ImageAttachment | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 280;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 480, 165);
  ctx.fillStyle = '#475569';
  ctx.fillRect(48, 42, 230, 125);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(72, 62, 46, 36);
  ctx.fillRect(140, 62, 46, 36);
  ctx.fillRect(208, 62, 46, 36);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 155, 480, 125);
  ctx.fillStyle = '#99f6e4';
  ctx.fillRect(20, 190, 140, 6);
  ctx.fillRect(220, 222, 180, 6);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('WARD 4 PRIMARY SCHOOL - GROUND FLOODED', 52, 28);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
  const base64Data = dataUrl.split(',')[1] ?? '';
  if (!base64Data) return null;
  return {
    mimeType: 'image/jpeg',
    base64Data,
    name: 'flooded-school-demo.jpg',
    sizeBytes: Math.ceil((base64Data.length * 3) / 4),
  };
}
