import { PhoneCall } from 'lucide-react';
import { getVerifiedResourcesByKeys } from '../../data/verifiedResources';
import type { Language, VerifiedResourceKey } from '../../types/crisis';
import { isSafeHref } from '../../utils/validators';

interface QuickHelplinesStripProps {
  language: Language;
}

const FEATURED_KEYS: readonly VerifiedResourceKey[] = [
  'erss_112',
  'ambulance_108',
  'fire_101',
  'ndma_1078',
  'ndrf_helpline',
  'childline_1098',
];

/**
 * Direct one-tap official Indian emergency helpline directory strip on the Landing Page.
 */
export function QuickHelplinesStrip({ language }: QuickHelplinesStripProps) {
  const isHi = language === 'hi';
  const resources = getVerifiedResourcesByKeys(FEATURED_KEYS);

  return (
    <section aria-labelledby="helplines-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="helplines-heading"
            className="text-2xl font-extrabold tracking-tight text-[#18181B] dark:text-[#F8FAFC]"
          >
            {isHi ? 'तत्काल सत्यापित राष्ट्रीय हेल्पलाइन' : 'Verified National Emergency Directory'}
          </h2>
          <p className="mt-1 text-sm text-zinc-700 dark:text-slate-300">
            {isHi
              ? 'गंभीर खतरे में बिना इंतज़ार किए सीधे कॉल करें।'
              : 'One-tap official Indian helplines available immediately without running an AI query.'}
          </p>
        </div>
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((res) => {
          const telHref = res.phone ? `tel:${res.phone}` : '';
          if (!telHref || !isSafeHref(telHref)) return null;
          return (
            <li
              key={res.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]"
            >
              <div>
                <h3 className="text-sm font-bold text-[#18181B] dark:text-[#F8FAFC]">
                  {isHi ? res.nameHi : res.name}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-600 dark:text-slate-300">
                  {res.availability}
                </p>
              </div>
              <a
                href={telHref}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[#047857] px-3.5 font-mono text-sm font-bold text-white hover:bg-emerald-800"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                {res.phone}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
