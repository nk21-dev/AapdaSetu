import type { Language } from '../types/crisis';

export type BubblePointer = 'top-left' | 'bottom-left' | 'left' | 'bottom-right';

export interface BridgeStoryStop {
  id: string;
  timeEn: string;
  timeHi: string;
  progress: number;
  x: number;
  y: number;
  bubblePositionClass: string;
  pointer: BubblePointer;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
}

export const BRIDGE_STORY_STOPS: readonly BridgeStoryStop[] = [
  {
    id: 'water-enters',
    timeEn: '6:40 PM',
    timeHi: 'शाम 6:40',
    progress: 0.08,
    x: 150,
    y: 75,
    bubblePositionClass: 'left-[4%] top-[23%]',
    pointer: 'top-left',
    titleEn: 'Water enters the school',
    titleHi: 'स्कूल में पानी घुसा',
    bodyEn:
      'Rain blocks the main gate. Children are moved upstairs, and all anyone has is a shaky 12-second Hindi voice note and one dim corridor photo.',
    bodyHi:
      'बारिश ने मुख्य द्वार बंद कर दिया है। बच्चों को ऊपर ले जाया गया है, और हाथ में बस 12 सेकंड का काँपता वॉइस नोट और एक धुंधली फोटो है।',
  },
  {
    id: 'gemini-reads',
    timeEn: '6:41 PM',
    timeHi: 'शाम 6:41',
    progress: 0.38,
    x: 820,
    y: 175,
    bubblePositionClass: 'right-[1.5%] top-[0%]',
    pointer: 'bottom-left',
    titleEn: 'Gemini reads the whole scene',
    titleHi: 'Gemini पूरा हाल समझता है',
    bodyEn:
      'LIFEBridge listens to the voice note, spots submerged electrical panels in the photo, flags Priority P0, and lists what responders need to know.',
    bodyHi:
      'LIFEBridge वॉइस नोट सुनता है, फोटो में डूबे बिजली पैनल पहचानता है, प्राथमिकता P0 तय करता है और ज़रूरी जानकारी तैयार करता है।',
  },
  {
    id: 'clear-steps',
    timeEn: '6:41 PM',
    timeHi: 'शाम 6:41',
    progress: 0.68,
    x: 340,
    y: 315,
    bubblePositionClass: 'left-[33%] top-[49%]',
    pointer: 'left',
    titleEn: 'Calm, clear safety steps',
    titleHi: 'शांत, साफ सुरक्षा कदम',
    bodyEn:
      'Instead of guessing in panic, teachers get clear actions: keep everyone off wet floors, avoid electrical panels, and do a headcount.',
    bodyHi:
      'घबराहट में अंदाज़ा लगाने की बजाय शिक्षकों को साफ निर्देश मिलते हैं: गीले फर्श और बिजली पैनल से दूर रहें, और बच्चों की गिनती करें।',
  },
  {
    id: 'verified-help',
    timeEn: '6:42 PM',
    timeHi: 'शाम 6:42',
    progress: 0.95,
    x: 1030,
    y: 445,
    bubblePositionClass: 'right-[1.5%] bottom-[20%]',
    pointer: 'bottom-right',
    titleEn: 'Verified help on the way',
    titleHi: 'सत्यापित मदद रवाना',
    bodyEn:
      'One tap dials audited Indian helplines (112 ERSS, 1070 State Disaster, 011-1078 NDMA, +91-9711077372 NDRF) and shares a clean Situation Report on WhatsApp.',
    bodyHi:
      'एक टैप में सत्यापित हेल्पलाइन (112, 1070, 011-1078 NDMA, +91-9711077372 NDRF) पर कॉल करें और WhatsApp पर साफ रिपोर्ट भेजें।',
  },
] as const;

export const DESKTOP_ZIGZAG_PATH =
  'M 65 55 C 100 58, 125 68, 150 75 C 450 55, 775 105, 820 175 C 865 245, 430 225, 340 315 C 250 405, 680 455, 1030 445 C 1065 442, 1095 450, 1125 462';

export const DESKTOP_ZIGZAG_FALLBACK_LENGTH = 2160;

const FALLBACK_ANCHORS = [
  { t: 0, x: 65, y: 55 },
  { t: 0.08, x: 150, y: 75 },
  { t: 0.38, x: 820, y: 175 },
  { t: 0.68, x: 340, y: 315 },
  { t: 0.95, x: 1030, y: 445 },
  { t: 1, x: 1125, y: 462 },
] as const;

/**
 * Fallback coordinate sampler for the desktop zig-zag SVG path in non-DOM test environments.
 */
export function getFallbackZigZagPoint(progress: number): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < FALLBACK_ANCHORS.length - 1; i++) {
    const a = FALLBACK_ANCHORS[i];
    const b = FALLBACK_ANCHORS[i + 1];
    if (a && b && clamped <= b.t) {
      const local = (clamped - a.t) / Math.max(0.001, b.t - a.t);
      return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local };
    }
  }
  return { x: 1125, y: 462 };
}

/**
 * Returns localized time label, title, and body copy for a bridge milestone stop.
 */
export function getStoryStopText(stop: BridgeStoryStop, language: Language) {
  return {
    time: language === 'hi' ? stop.timeHi : stop.timeEn,
    title: language === 'hi' ? stop.titleHi : stop.titleEn,
    body: language === 'hi' ? stop.bodyHi : stop.bodyEn,
  };
}
