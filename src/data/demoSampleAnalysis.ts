import type { CrisisAnalysis, Language } from '../types/crisis';

const SAMPLE_FLOOD_EN: CrisisAnalysis = {
  incidentTitle: 'School Ground Floor Flooded: 40 Children and Staff Upstairs',
  crisisCategory: 'flood',
  severity: 'critical',
  confidenceNote:
    'Based on rising water report, attached flood scene image, low battery constraint, and trapped occupants.',
  summary:
    'Waist-deep water has entered the ground-floor classrooms of Government Primary School. Forty children and four staff are reported on the first floor, with power out and battery at 18%.',
  immediateDanger:
    'Rising floodwater and potential electrical hazards from submerged ground-floor wiring.',
  extractedLocation: 'Government Primary School, Riverbank Ward 4',
  affectedPeople: '40 children and 4 school staff (user-reported)',
  actionSteps: [
    {
      id: 'step-1',
      priority: 'immediate',
      instruction:
        'Keep everyone on the first floor away from wet walls, metal railings, and sockets.',
      rationale: 'Prevents electrocution if submerged power lines remain energized.',
      timeframe: 'Now (0 to 2 min)',
      completed: false,
    },
    {
      id: 'step-2',
      priority: 'immediate',
      instruction:
        'Call 112 (ERSS) and 1070 (State Disaster Control) or 011-1078 (NDMA) with count and floor.',
      rationale: 'Triggers priority boat evacuation for a school with children.',
      timeframe: 'Within 3 min',
      completed: false,
    },
    {
      id: 'step-3',
      priority: 'next',
      instruction:
        'Stay away from wet electrical panels; only trained personnel in a dry zone may isolate power, otherwise wait for responders.',
      rationale:
        'Approaching wet electrical boards risks fatal shock; save remaining 18% phone battery.',
      timeframe: 'Next 5 min',
      completed: false,
    },
    {
      id: 'step-4',
      priority: 'prepare',
      instruction:
        'Gather drinking water, attendance register, and bright cloth near an upper window.',
      rationale: 'Helps rescue teams spot the room and verify every child quickly.',
      timeframe: 'Next 10 min',
      completed: false,
    },
  ],
  safetyWarnings: [
    'Do not attempt to walk or carry children through moving floodwater.',
    'Stay away from wet electrical panels, switches, and flooded staircases.',
  ],
  recommendedResourceKeys: ['erss_112', 'sdma_1070', 'ndma_1078', 'ndrf_helpline', 'ambulance_108'],
  nearbySearchQueries: ['Nearest Relief Camp', 'Government Hospital', 'Police Station'],
  voiceTranscript: '',
  visualHazards: [
    'Floodwater reaching ground-floor doorways and window sills',
    'Submerged outdoor power lines or meter box near entrance',
  ],
  responderQuestions: [
    'Exact school name, ward number, and nearest dry landmark?',
    'Total count of children, staff, and anyone needing urgent medical care?',
    'Is a boat able to approach the main gate or side road?',
  ],
  sitRepSummary:
    'URGENT SITREP: Flooded School (Ward 4). 40 children + 4 staff reported on 1st floor. Ground floor waist-deep water, power out, phone 18%. Need boat evacuation via 112 / 1070 / NDRF (+91-9711077372).',
};

const SAMPLE_FLOOD_HI: CrisisAnalysis = {
  incidentTitle: 'स्कूल के भूतल में बाढ़: 40 बच्चे और 4 शिक्षक पहली मंजिल पर',
  crisisCategory: 'flood',
  severity: 'critical',
  confidenceNote: 'बढ़ते जलस्तर, संलग्न फ़ोटो, बिजली कटौती और कम फोन बैटरी के विवरण पर आधारित।',
  summary:
    'सरकारी प्राथमिक विद्यालय के भूतल में कमर तक पानी भर गया है। बताए अनुसार 40 बच्चे और 4 कर्मचारी पहली मंजिल पर हैं। बिजली बंद है और फोन की बैटरी 18% बची है।',
  immediateDanger: 'बढ़ता बाढ़ का पानी और डूबे हुए बिजली के तारों से करंट का खतरा।',
  extractedLocation: 'सरकारी प्राथमिक विद्यालय, वार्ड 4',
  affectedPeople: '40 बच्चे और 4 स्कूल कर्मचारी (रिपोर्ट अनुसार)',
  actionSteps: [
    {
      id: 'step-1',
      priority: 'immediate',
      instruction: 'सभी बच्चों को पहली मंजिल पर रखें और गीली दीवारों व लोहे की रेलिंग से दूर रहें।',
      rationale: 'जलभराव में करंट फैलने के खतरे से बचाव के लिए।',
      timeframe: 'अभी (0 से 2 मिनट)',
      completed: false,
    },
    {
      id: 'step-2',
      priority: 'immediate',
      instruction: '112 और 1070 (राज्य आपदा नियंत्रण) या 011-1078 (NDMA) पर कॉल कर संख्या और मंजिल बताएं।',
      rationale: 'बच्चों वाले स्कूल के लिए प्राथमिकता से बचाव नाव भेजी जा सकेगी।',
      timeframe: '3 मिनट के भीतर',
      completed: false,
    },
    {
      id: 'step-3',
      priority: 'next',
      instruction:
        'गीले बिजली पैनल से दूर रहें; केवल सूखे स्थान पर प्रशिक्षित कर्मी ही बिजली बंद करें, वरना बचाव दल का इंतज़ार करें और बैटरी बचाएं।',
      rationale: 'गीले बिजली बोर्ड के पास जाना जानलेवा हो सकता है; 18% बैटरी बचाना जरूरी है।',
      timeframe: 'अगले 5 मिनट',
      completed: false,
    },
    {
      id: 'step-4',
      priority: 'prepare',
      instruction: 'खिड़की के पास चमकदार कपड़ा रखें और बच्चों की उपस्थिति सूची तैयार रखें।',
      rationale: 'बचाव दल को इमारत पहचानने और सभी बच्चों की गिनती में मदद मिलेगी।',
      timeframe: 'अगले 10 मिनट',
      completed: false,
    },
  ],
  safetyWarnings: [
    'तेज या गहरे पानी में बच्चों के साथ पैदल निकलने की कोशिश न करें।',
    'गीले बिजली पैनल, स्विच या डूबी हुई सीढ़ियों के पास न जाएं।',
  ],
  recommendedResourceKeys: ['erss_112', 'sdma_1070', 'ndma_1078', 'ndrf_helpline', 'ambulance_108'],
  nearbySearchQueries: ['राहत शिविर (Relief Camp)', 'नजदीकी अस्पताल', 'पुलिस थाना'],
  voiceTranscript: '',
  visualHazards: [
    'भूतल के दरवाज़ों और खिड़कियों के पास तक भरा पानी',
    'प्रवेश द्वार के पास डूबे हुए बिजली मीटर या तारों का खतरा',
  ],
  responderQuestions: [
    'स्कूल का पूरा नाम, वार्ड नंबर और नज़दीकी सूखी पहचान क्या है?',
    'कुल कितने बच्चे व कर्मचारी हैं और क्या किसी को तुरंत इलाज चाहिए?',
    'क्या मुख्य गेट या साइड रोड तक बचाव नाव पहुंच सकती है?',
  ],
  sitRepSummary:
    'तत्काल स्थिति रिपोर्ट: स्कूल में बाढ़ (वार्ड 4)। 40 बच्चे + 4 शिक्षक पहली मंजिल पर। बिजली बंद, बैटरी 18%। 112 / 1070 / NDRF (+91-9711077372) से बचाव नाव की आवश्यकता।',
};

/**
 * Returns a realistic offline sample analysis for zero-key Demo Mode so judges and
 * first-time users can explore the full workflow without making API calls.
 */
export function getDemoSampleAnalysis(language: Language): CrisisAnalysis {
  return language === 'hi' ? SAMPLE_FLOOD_HI : SAMPLE_FLOOD_EN;
}
