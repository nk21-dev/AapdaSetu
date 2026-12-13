import { Lock, ShieldCheck, Workflow } from 'lucide-react';
import { VERIFIED_RESOURCES } from '../../data/verifiedResources';
import type { Language } from '../../types/crisis';

interface TrustSectionProps {
  language: Language;
}

/**
 * Explains the 3-step workflow and Zero-Hallucination helpline verification guarantee.
 */
export function TrustSection({ language }: TrustSectionProps) {
  const isHi = language === 'hi';

  const steps = isHi
    ? [
        '1. पाठ, फ़ोटो या आवाज़ में स्थिति बताएं—टूटी-फूटी हिन्दी या अंग्रेज़ी भी चलेगी।',
        '2. Gemini इनपुट से खतरे, प्राथमिकता (P0–P3) और क्रमवार कदम तैयार करता है।',
        '3. ऑडिट किया गया कोड हर हेल्पलाइन नंबर को सरकारी सूची से जोड़ता है।',
      ]
    : [
        '1. Share what is happening via text, photos, or voice—even mixed Hindi and English.',
        '2. Gemini structures the chaos into severity (P0–P3), hazards, and checked steps.',
        '3. Audited TypeScript code resolves every helpline strictly from verified official records.',
      ];

  return (
    <section
      aria-labelledby="trust-heading"
      className="border-y border-[#E4E4E7] bg-white py-12 dark:border-[#1E293B] dark:bg-[#111827]"
    >
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] p-6 lg:col-span-7 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7]">
            <Workflow className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'कैसे काम करता है' : 'How It Works'}
          </div>
          <h2
            id="trust-heading"
            className="mt-2 text-xl font-extrabold text-[#18181B] dark:text-[#F8FAFC]"
          >
            {isHi ? 'तीन चरणों में सहायता' : 'Three calm steps under pressure'}
          </h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-slate-300">
            {steps.map((line) => (
              <li
                key={line}
                className="rounded-lg border border-[#E4E4E7] bg-white p-3 font-medium text-[#18181B] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#F8FAFC]"
              >
                {line}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-emerald-300 bg-[#ECFDF5] p-6 lg:col-span-5 dark:border-emerald-800 dark:bg-[#064E3B]/50">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'शून्य-भ्रम सुरक्षा गारंटी' : 'Zero-Hallucination Guarantee'}
          </div>
          <h3 className="mt-2 text-xl font-extrabold text-[#18181B] dark:text-[#F8FAFC]">
            {isHi
              ? 'Gemini विश्लेषण करता है; सत्यापित कोड नंबर जोड़ता है।'
              : 'Gemini analyzes messy inputs; audited code verifies every helpline number.'}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-zinc-800 dark:text-slate-200">
            {isHi
              ? 'AI मॉडल को कभी भी सीधे फ़ोन नंबर या URL लिखने की अनुमति नहीं है। वह केवल मान्य संसाधन कुंजियाँ चुनता है, और अज्ञात कुंजियाँ स्वतः हटा दी जाती हैं।'
              : 'The model never generates phone numbers or URLs from memory. It only selects audited resource keys, and Zod schema validation drops any unrecognized key before anything reaches your screen.'}
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] dark:text-[#6EE7B7]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {isHi
              ? `${VERIFIED_RESOURCES.length} सत्यापित हेल्पलाइन व संस्थाएं • बिना लॉगिन`
              : `${VERIFIED_RESOURCES.length} audited helplines & NGOs • No Sign-In gate`}
          </p>
        </div>
      </div>
    </section>
  );
}
