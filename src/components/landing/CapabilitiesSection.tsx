import { CheckSquare, FileText, Languages, Layers, PhoneCall, Share2 } from 'lucide-react';
import type { Language } from '../../types/crisis';

interface CapabilitiesSectionProps {
  language: Language;
}

interface CapabilityItem {
  icon: typeof Layers;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

const CAPABILITIES: readonly CapabilityItem[] = [
  {
    icon: Layers,
    titleEn: 'Multimodal Input Studio',
    titleHi: 'मल्टीमॉडल इनपुट',
    descEn:
      'Send messy text, up to 4 compressed scene photos, live mic voice notes, or GPS coordinates.',
    descHi: 'संदेश, 4 तक फ़ोटो/स्क्रीनशॉट, लाइव आवाज़ और GPS स्थान एक साथ साझा करें।',
  },
  {
    icon: FileText,
    titleEn: 'Structured Gemini Triage',
    titleHi: 'स्पष्ट संकट विश्लेषण',
    descEn:
      'Extracts severity (P0–P3), immediate hazards, people affected, and responder questions.',
    descHi: 'गंभीरता (P0–P3), तत्काल खतरे, प्रभावित लोग और 112 के ज़रूरी सवाल निकालता है।',
  },
  {
    icon: CheckSquare,
    titleEn: 'Step-by-Step Action Planner',
    titleHi: 'क्रमवार कार्य योजना',
    descEn:
      'Interactive checklist split into Do First (0–5 min), Next Steps, and Do Not Do warnings.',
    descHi: 'पहले करने योग्य कदम (0–5 मिनट), अगले कदम और सावधानियों की चेकलिस्ट।',
  },
  {
    icon: PhoneCall,
    titleEn: 'Verified Resource Connection',
    titleHi: 'सत्यापित हेल्पलाइन जुड़ाव',
    descEn: 'One-tap calling for 112, 108, 1078 NDRF, 1098 Childline, plus safe Google Maps links.',
    descHi: '112, 108, 1078 एनडीआरएफ, 1098 चाइल्डलाइन और नज़दीकी राहत मानचित्र लिंक।',
  },
  {
    icon: Share2,
    titleEn: 'Shareable Situation Reports',
    titleHi: 'साझा स्थिति रिपोर्ट (SitRep)',
    descEn: 'Generate clean authority-ready SitReps for Copy, WhatsApp dispatch, or Print / PDF.',
    descHi: 'अधिकारियों और परिवार को भेजने के लिए WhatsApp, कॉपी या PDF रिपोर्ट बनाएं।',
  },
  {
    icon: Languages,
    titleEn: 'English & Hindi Support',
    titleHi: 'हिन्दी और अंग्रेज़ी सहायता',
    descEn: 'Understands Hinglish/Hindi reports and speaks guidance aloud in en-IN or hi-IN.',
    descHi: 'हिन्दी/हिंग्लिश विवरण समझकर दोनों भाषाओं में लिखित व बोलकर मार्गदर्शन देता है।',
  },
];

/**
 * 6-card capability overview aligned with the From Crisis to Action problem statement.
 */
export function CapabilitiesSection({ language }: CapabilitiesSectionProps) {
  const isHi = language === 'hi';

  return (
    <section
      aria-labelledby="capabilities-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
    >
      <div className="max-w-2xl">
        <h2
          id="capabilities-heading"
          className="text-2xl font-extrabold tracking-tight text-[#18181B] dark:text-[#F8FAFC]"
        >
          {isHi ? 'संकट के समय छह व्यावहारिक क्षमताएं' : 'Built for real emergencies, not busywork'}
        </h2>
        <p className="mt-2 text-sm text-zinc-700 dark:text-slate-300">
          {isHi
            ? 'हर सुविधा का उद्देश्य घबराहट के समय स्पष्ट कदम और सही मदद तक पहुंचाना है।'
            : 'Six focused tools that move families, volunteers, and dispatchers from confusion to coordinated action.'}
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CAPABILITIES.map((cap) => {
          const Icon = cap.icon;
          return (
            <article
              key={cap.titleEn}
              className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-2xs dark:border-[#1E293B] dark:bg-[#111827]"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#047857] dark:bg-[#064E3B] dark:text-[#6EE7B7]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-base font-bold text-[#18181B] dark:text-[#F8FAFC]">
                {isHi ? cap.titleHi : cap.titleEn}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
                {isHi ? cap.descHi : cap.descEn}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
