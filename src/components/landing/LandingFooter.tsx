import { ArrowUpRight, ExternalLink, Shield } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { AppRoute } from '../../hooks/useAppRoute';
import type { Language } from '../../types/crisis';
import { isSafeHref } from '../../utils/validators';

interface LandingFooterProps {
  language: Language;
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
}

const GITHUB_REPO_URL = 'https://github.com/nk21-dev/LIFEBridge-AI';

/**
 * Clean human-readable footer for the Opening Landing Page with safety notice and GitHub link.
 */
export function LandingFooter({ language, onNavigate }: LandingFooterProps) {
  const copy = getUiCopy(language);
  const summaryText =
    language === 'hi'
      ? 'अधूरे आपातकालीन संदेशों, फ़ोटो और आवाज़ को स्पष्ट कार्य योजनाओं और सत्यापित भारतीय हेल्पलाइन से जोड़ता है।'
      : 'Turns unstructured crisis texts, photos, and voice notes into verified action plans and official Indian help.';
  const disclaimerText =
    language === 'hi'
      ? 'केवल निर्णय-सहायता मार्गदर्शन। हमेशा मौके की स्थिति जांचें और तुरंत खतरे में 112 पर कॉल करें।'
      : 'Decision-support guidance only. Always verify on-ground conditions and dial 112 in immediate danger.';

  return (
    <footer className="border-t border-slate-800/80 bg-[#07090D] px-4 py-12 text-slate-300 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div className="max-w-xl">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600/20 text-teal-300">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-stone-50">{copy.brandName}</p>
              <p className="text-xs text-slate-400">{copy.brandTagline}</p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-300">{summaryText}</p>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">{disclaimerText}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/90 px-4 py-2 text-xs font-semibold text-stone-100 transition-colors hover:border-teal-400/60 hover:text-teal-200"
          >
            {language === 'hi' ? 'संकट डैशबोर्ड खोलें' : 'Open Crisis Dashboard'}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {isSafeHref(GITHUB_REPO_URL) && (
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-800 bg-[#0B1018] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
            >
              GitHub Repository
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </a>
          )}

          <span className="px-2 font-mono text-xs text-slate-400">
            {language === 'hi' ? 'MIT ओपन सोर्स' : 'MIT Open Source'}
          </span>
        </div>
      </div>
    </footer>
  );
}
