import { Baby, HeartPulse, LifeBuoy, PhoneCall, ShieldAlert } from 'lucide-react';
import { getVerifiedResourcesByKeys } from '../../data/verifiedResources';
import type { Language, VerifiedResourceKey } from '../../types/crisis';
import { isSafeHref } from '../../utils/validators';

interface QuickCallGridProps {
  language: Language;
}

const HELPLINE_META: Record<string, { icon: typeof PhoneCall; badgeClass: string }> = {
  erss_112: {
    icon: ShieldAlert,
    badgeClass: 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#450A0A] dark:text-[#FCA5A5]',
  },
  ambulance_108: {
    icon: HeartPulse,
    badgeClass: 'bg-[#ECFDF5] text-[#047857] dark:bg-[#064E3B] dark:text-[#6EE7B7]',
  },
  ndma_1078: {
    icon: LifeBuoy,
    badgeClass: 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#451A03] dark:text-[#FCD34D]',
  },
  ndrf_helpline: {
    icon: LifeBuoy,
    badgeClass: 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#451A03] dark:text-[#FCD34D]',
  },
  childline_1098: {
    icon: Baby,
    badgeClass: 'bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#172554] dark:text-[#93C5FD]',
  },
};

const HELPLINE_KEYS: readonly VerifiedResourceKey[] = [
  'erss_112',
  'ambulance_108',
  'ndma_1078',
  'ndrf_helpline',
  'sdma_1070',
  'childline_1098',
];

/**
 * Official Indian Helpline Quick-Call grid with full untruncated labels and semantic badges.
 */
export function QuickCallGrid({ language }: QuickCallGridProps) {
  const isHi = language === 'hi';
  const helplines = getVerifiedResourcesByKeys(HELPLINE_KEYS);

  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#CBD5E1]">
        {isHi ? 'आधिकारिक भारतीय हेल्पलाइन' : 'Official Indian Helpline Quick-Call'}
      </h3>
      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {helplines.map((res) => {
          const href = res.phone ? `tel:${res.phone}` : '';
          if (!href || !isSafeHref(href)) return null;
          const meta = HELPLINE_META[res.key] ?? {
            icon: PhoneCall,
            badgeClass: 'bg-[#EAF3F1] text-[#0F766E] dark:bg-teal-900/50 dark:text-teal-300',
          };
          const Icon = meta.icon;
          return (
            <li key={res.key}>
              <a
                href={href}
                className="flex min-h-[64px] flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-[#F7F8F6] px-3.5 py-3 transition-colors hover:border-[#0F766E]/40 hover:bg-[#EAF3F1]/40 dark:border-slate-800 dark:bg-[#070D14] dark:hover:bg-slate-800"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.badgeClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-bold leading-snug text-slate-900 dark:text-slate-50">
                      {isHi ? res.nameHi : res.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-600 dark:text-slate-300">
                      {res.availability}
                    </span>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  <PhoneCall
                    className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400"
                    aria-hidden="true"
                  />
                  {res.phone}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
