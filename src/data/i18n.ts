import type { Language } from '../types/crisis';

export interface UiCopy {
  brandName: string;
  brandTagline: string;
  skipToMain: string;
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
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroDemoCta: string;
  heroScrollCue: string;
  storyEyebrow: string;
  storyHeading: string;
}

const EN_COPY: UiCopy = {
  brandName: 'LIFEBridge AI',
  brandTagline: 'From Crisis to Action',
  skipToMain: 'Skip to main content',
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
  heroTitleLine1: 'Bring clarity.',
  heroTitleLine2: 'Protect every life.',
  heroSubtitle:
    'During a flood, highway crash, or when someone goes missing, people send shaky voice notes, photos, and hurried texts. Share what you have in Hindi or English to get clear safety steps, a ready-to-share report, and verified Indian emergency numbers.',
  heroPrimaryCta: 'Enter Crisis Dashboard',
  heroDemoCta: 'Try Flood Rescue Demo',
  heroScrollCue: 'Scroll to see how it works',
  storyEyebrow: 'How LIFEBridge Works',
  storyHeading: 'One bridge from panic to verified rescue.',
};

const HI_COPY: UiCopy = {
  brandName: 'लाइफब्रिज AI',
  brandTagline: 'संकट से समाधान तक',
  skipToMain: 'मुख्य सामग्री पर जाएं',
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
  heroTitleLine1: 'संकट में स्पष्टता लाएं।',
  heroTitleLine2: 'हर जीवन की रक्षा करें।',
  heroSubtitle:
    'बाढ़, सड़क हादसे या किसी के गुम होने पर लोग घबराहट में वॉइस नोट, फोटो और अधूरे संदेश भेजते हैं। हिंदी या अंग्रेज़ी में जानकारी दें, और सेकंडों में साफ सुरक्षा कदम, शेयर करने योग्य रिपोर्ट और सत्यापित भारतीय हेल्पलाइन नंबर पाएं।',
  heroPrimaryCta: 'संकट डैशबोर्ड खोलें',
  heroDemoCta: 'बाढ़ बचाव डेमो देखें',
  heroScrollCue: 'नीचे देखें कि यह कैसे काम करता है',
  storyEyebrow: 'LIFEBridge कैसे काम करता है',
  storyHeading: 'घबराहट से सत्यापित बचाव तक का एक सेतु।',
};

/**
 * Returns localized UI labels for the active language.
 */
export function getUiCopy(language: Language): UiCopy {
  return language === 'hi' ? HI_COPY : EN_COPY;
}
