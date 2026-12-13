import type { Language } from '../types/crisis';

export interface UiCopy {
  brandName: string;
  brandTagline: string;
  skipToMain: string;
  navHome: string;
  navDashboard: string;
  navSettings: string;
  demoModeBadge: string;
  inputStudioTitle: string;
  inputPlaceholder: string;
  locationLabel: string;
  locationPlaceholder: string;
  attachPhotos: string;
  recordVoice: string;
  stopVoice: string;
  analyzeAction: string;
  analyzingAction: string;
  cancelAction: string;
  demoPreviewAction: string;
  actionPlanTitle: string;
  verifiedResourcesTitle: string;
  nearbyHelpTitle: string;
  sitRepTitle: string;
  copySitRep: string;
  copiedSitRep: string;
  shareWhatsApp: string;
  printPdf: string;
  historyTitle: string;
  safetyBanner: string;
  emptyStateTitle: string;
  emptyStateBody: string;
}

const EN_COPY: UiCopy = {
  brandName: 'LIFEBridge AI',
  brandTagline: 'From Crisis to Action',
  skipToMain: 'Skip to main content',
  navHome: 'Home',
  navDashboard: 'Dashboard',
  navSettings: 'API Settings',
  demoModeBadge: 'Demo Preview',
  inputStudioTitle: 'Describe what is happening',
  inputPlaceholder:
    'Write what happened, who is with you, any injuries, nearby landmarks, or phone battery status...',
  locationLabel: 'Location or landmark (optional)',
  locationPlaceholder: 'e.g., Ward 4 School, near bus stand',
  attachPhotos: 'Attach photos or screenshots',
  recordVoice: 'Record voice note',
  stopVoice: 'Stop recording',
  analyzeAction: 'Analyze with Gemini',
  analyzingAction: 'Reviewing details...',
  cancelAction: 'Cancel',
  demoPreviewAction: 'Try Sample Output',
  actionPlanTitle: 'Step-by-Step Action Plan',
  verifiedResourcesTitle: 'Verified Emergency Helplines',
  nearbyHelpTitle: 'Find Nearby Help on Maps',
  sitRepTitle: 'Shareable Situation Report',
  copySitRep: 'Copy Summary',
  copiedSitRep: 'Copied',
  shareWhatsApp: 'Share on WhatsApp',
  printPdf: 'Print or Save PDF',
  historyTitle: 'History',
  safetyBanner:
    'Emergency contacts come from verified official Indian directories, never guessed by AI.',
  emptyStateTitle: 'Dispatch Readiness',
  emptyStateBody: 'Share text, photos, or a voice note in Hindi or English.',
};

const HI_COPY: UiCopy = {
  brandName: 'लाइफब्रिज AI',
  brandTagline: 'संकट से समाधान तक',
  skipToMain: 'मुख्य सामग्री पर जाएं',
  navHome: 'होम',
  navDashboard: 'डैशबोर्ड',
  navSettings: 'API सेटिंग्स',
  demoModeBadge: 'डेमो पूर्वावलोकन',
  inputStudioTitle: 'स्थिति के बारे में बताएं',
  inputPlaceholder:
    'क्या हुआ है, कितने लोग साथ हैं, कोई चोट, आसपास की पहचान और फोन बैटरी की जानकारी लिखें...',
  locationLabel: 'स्थान या नज़दीकी पहचान (वैकल्पिक)',
  locationPlaceholder: 'जैसे: वार्ड 4 स्कूल, बस स्टैंड के पास',
  attachPhotos: 'फ़ोटो या स्क्रीनशॉट जोड़ें',
  recordVoice: 'आवाज़ रिकॉर्ड करें',
  stopVoice: 'रिकॉर्डिंग रोकें',
  analyzeAction: 'Gemini से विश्लेषण करें',
  analyzingAction: 'जानकारी समझी जा रही है...',
  cancelAction: 'रद्द करें',
  demoPreviewAction: 'उदाहरण परिणाम देखें',
  actionPlanTitle: 'क्रमवार कार्य योजना',
  verifiedResourcesTitle: 'सत्यापित आपातकालीन हेल्पलाइन',
  nearbyHelpTitle: 'मैप्स पर नज़दीकी सहायता खोजें',
  sitRepTitle: 'साझा करने योग्य स्थिति रिपोर्ट',
  copySitRep: 'रिपोर्ट कॉपी करें',
  copiedSitRep: 'कॉपी हो गया',
  shareWhatsApp: 'WhatsApp पर भेजें',
  printPdf: 'प्रिंट या PDF सहेजें',
  historyTitle: 'इतिहास',
  safetyBanner: 'आपातकालीन संपर्क आधिकारिक भारतीय सूचियों से सत्यापित हैं, AI द्वारा बनाए नहीं गए हैं।',
  emptyStateTitle: 'त्वरित सहायता तैयारी',
  emptyStateBody: 'हिन्दी या अंग्रेज़ी में संदेश, फ़ोटो या आवाज़ साझा करें।',
};

/**
 * Returns localized UI labels for the active language.
 */
export function getUiCopy(language: Language): UiCopy {
  return language === 'hi' ? HI_COPY : EN_COPY;
}
