import { ArrowRight, PlayCircle } from 'lucide-react';
import type { AppRoute } from '../../hooks/useAppRoute';
import type { Language } from '../../types/crisis';
import { LivePreviewCard } from './LivePreviewCard';

interface HeroSectionProps {
  language: Language;
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
}

/**
 * Opening hero section with clear human mission statement, primary CTAs, and Before -> After preview.
 */
export function HeroSection({ language, onNavigate }: HeroSectionProps) {
  const isHi = language === 'hi';

  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-[#E4E4E7] bg-white/70 py-10 sm:py-14 dark:border-[#1E293B] dark:bg-[#111827]/40"
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
        <div className="space-y-5 lg:col-span-7">
          <p className="inline-flex items-center rounded-md border border-emerald-300 bg-[#ECFDF5] px-3 py-1 font-mono text-xs font-bold text-[#047857] dark:border-emerald-800 dark:bg-[#064E3B] dark:text-[#6EE7B7]">
            {isHi ? 'लाइफब्रिज AI • संकट से समाधान तक' : 'LIFEBridge AI • From Crisis to Action'}
          </p>

          <h1
            id="hero-heading"
            className="text-3xl font-extrabold tracking-tight text-[#18181B] sm:text-4xl lg:text-5xl dark:text-[#F8FAFC]"
          >
            {isHi
              ? 'बिखरे हुए संकट संदेशों से शांत, सत्यापित कार्रवाई तक।'
              : 'From scattered crisis messages to calm, verified action.'}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg dark:text-slate-300">
            {isHi
              ? 'बाढ़, सड़क दुर्घटना, लापता व्यक्ति, चिकित्सा या भोजन संकट—फ़ोटो, आवाज़ या संदेश डालें। LIFEBridge AI हिन्दी और अंग्रेज़ी में स्पष्ट कदम और सत्यापित सरकारी हेल्पलाइन जोड़ता है।'
              : 'Whether facing floods, highway crashes, missing persons, medical emergencies, or food shortages—share text, photos, or a voice note in English or Hindi to get clear next steps and verified official Indian helplines.'}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#047857] px-5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              {isHi ? 'संकट डैशबोर्ड खोलें' : 'Enter Crisis Dashboard'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/dashboard?demo=flood')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-5 text-sm font-bold text-[#18181B] hover:bg-zinc-50 dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
            >
              <PlayCircle
                className="h-4 w-4 text-[#047857] dark:text-[#6EE7B7]"
                aria-hidden="true"
              />
              {isHi ? 'बाढ़ बचाव डेमो देखें' : 'Try Flood Rescue Demo'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <LivePreviewCard language={language} />
        </div>
      </div>
    </section>
  );
}
