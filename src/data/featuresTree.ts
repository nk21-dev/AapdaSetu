import type { Language } from '../types/crisis';

export interface FeatureTreeNode {
  id: 'input' | 'analysis' | 'planner' | 'verified' | 'reports' | 'bilingual';
  threshold: number;
  x: number;
  y: number;
  branchPath: string;
  fallbackLength: number;
  captionBoxClass: string;
  labelEn: string;
  labelHi: string;
  infoEn: string;
  infoHi: string;
}

export const TREE_ROOT = { x: 600, y: 52 } as const;

export const FEATURE_TREE_NODES: readonly FeatureTreeNode[] = [
  {
    id: 'input',
    threshold: 0.1,
    x: 180,
    y: 168,
    branchPath: 'M 600 52 C 440 62, 260 95, 180 168',
    fallbackLength: 455,
    captionBoxClass: 'left-[3%] top-[39%] text-left items-start sm:left-[4%]',
    labelEn: 'Smart Input',
    labelHi: 'स्मार्ट इनपुट',
    infoEn: 'Send messy texts, blurry photos, screenshots, or voice notes in one place.',
    infoHi: 'बिखरे संदेश, धुंधली फ़ोटो, स्क्रीनशॉट या वॉइस नोट एक ही जगह भेजें।',
  },
  {
    id: 'analysis',
    threshold: 0.25,
    x: 600,
    y: 196,
    branchPath: 'M 600 52 C 600 105, 600 148, 600 196',
    fallbackLength: 145,
    captionBoxClass: 'left-1/2 top-[44%] -translate-x-1/2 text-center items-center',
    labelEn: 'AI Analysis',
    labelHi: 'AI विश्लेषण',
    infoEn: 'Gemini spots hidden hazards, estimates urgency, and flags missing facts.',
    infoHi: 'Gemini छिपे खतरे पहचानता है, प्राथमिकता आंकता है और कम जानकारी बताता है।',
  },
  {
    id: 'planner',
    threshold: 0.4,
    x: 1020,
    y: 168,
    branchPath: 'M 600 52 C 760 62, 940 95, 1020 168',
    fallbackLength: 455,
    captionBoxClass: 'right-[3%] top-[39%] text-right items-end sm:right-[4%]',
    labelEn: 'Action Plan',
    labelHi: 'कार्य योजना',
    infoEn: 'Turns panic into clear do-first steps and safety warnings.',
    infoHi: 'घबराहट को साफ पहले कदमों और सुरक्षा चेतावनियों में बदलता है।',
  },
  {
    id: 'verified',
    threshold: 0.55,
    x: 245,
    y: 382,
    branchPath: 'M 600 52 C 425 75, 385 255, 245 382',
    fallbackLength: 530,
    captionBoxClass: 'left-[7%] top-[79%] text-left items-start',
    labelEn: 'Verified Help',
    labelHi: 'सत्यापित मदद',
    infoEn:
      'Dials real audited Indian helplines like 112, 108, 1070, 011-1078, and +91-9711077372.',
    infoHi: '112, 108, 1070, 011-1078 और +91-9711077372 जैसी जांची हुई भारतीय हेल्पलाइन से जोड़ता है।',
  },
  {
    id: 'reports',
    threshold: 0.7,
    x: 600,
    y: 405,
    branchPath: 'M 600 52 C 740 120, 775 320, 600 405',
    fallbackLength: 465,
    captionBoxClass: 'left-1/2 top-[83%] -translate-x-1/2 text-center items-center',
    labelEn: 'Quick Reports',
    labelHi: 'त्वरित रिपोर्ट',
    infoEn: 'Creates a clean summary you can copy, share on WhatsApp, or save as PDF.',
    infoHi: 'साफ रिपोर्ट तैयार करता है जिसे कॉपी, WhatsApp शेयर या PDF सेव कर सकें।',
  },
  {
    id: 'bilingual',
    threshold: 0.85,
    x: 955,
    y: 382,
    branchPath: 'M 600 52 C 775 75, 815 255, 955 382',
    fallbackLength: 530,
    captionBoxClass: 'right-[7%] top-[79%] text-right items-end',
    labelEn: 'Hindi & English',
    labelHi: 'हिंदी व अंग्रेज़ी',
    infoEn: 'Understands both languages naturally and reads safety steps aloud.',
    infoHi: 'दोनों भाषाएं स्वाभाविक रूप से समझता है और सुरक्षा निर्देश बोलकर सुनाता है।',
  },
] as const;

/**
 * Computes normalized draw fraction (0..1) for a branch ending at `threshold`.
 */
export function getBranchDrawFraction(progress: number, threshold: number): number {
  const start = Math.max(0, threshold - 0.12);
  const span = Math.max(0.05, threshold - start);
  return Math.min(1, Math.max(0, (progress - start) / span));
}

/**
 * Returns localized section headings and CTA labels for the Features tree section.
 */
export function getFeaturesTreeCopy(language: Language) {
  if (language === 'hi') {
    return {
      rootLabel: 'मुख्य सुविधाएं',
      eyebrow: 'आपातकालीन सहायता प्रणाली',
      heading: 'एक स्रोत से निकलते छह समाधान।',
      closingTitle: 'जब हर सेकंड कीमती हो, तब मदद तैयार है।',
      closingCta: 'संकट डैशबोर्ड खोलें',
    };
  }
  return {
    rootLabel: 'Features',
    eyebrow: 'How LIFEBridge helps',
    heading: 'Six capabilities branching from one calm core.',
    closingTitle: 'Ready when every second matters.',
    closingCta: 'Enter Crisis Dashboard',
  };
}
