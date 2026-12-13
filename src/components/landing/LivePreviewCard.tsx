import { ArrowRight, CheckCircle2, PhoneCall, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../../types/crisis';

interface LivePreviewCardProps {
  language: Language;
}

/**
 * Interactive Before -> After preview card showing how chaotic reports become structured action.
 */
export function LivePreviewCard({ language }: LivePreviewCardProps) {
  const [view, setView] = useState<'after' | 'before'>('after');
  const isHi = language === 'hi';

  return (
    <aside
      aria-label={isHi ? 'लाइव ट्रायाज उदाहरण' : 'Live triage transformation preview'}
      className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-sm sm:p-5 dark:border-[#1E293B] dark:bg-[#111827]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#1E293B]">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-slate-300">
          {isHi ? 'उदाहरण: पहले → बाद में' : 'Before → After Preview'}
        </span>
        <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-0.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <button
            type="button"
            aria-pressed={view === 'before'}
            onClick={() => setView('before')}
            className={`min-h-[34px] rounded-md px-2.5 text-xs font-semibold ${
              view === 'before'
                ? 'bg-white text-[#18181B] dark:bg-slate-800 dark:text-[#F8FAFC]'
                : 'text-zinc-600 dark:text-slate-300'
            }`}
          >
            {isHi ? 'कच्चा संदेश' : 'Raw Message'}
          </button>
          <button
            type="button"
            aria-pressed={view === 'after'}
            onClick={() => setView('after')}
            className={`min-h-[34px] rounded-md px-2.5 text-xs font-semibold ${
              view === 'after' ? 'bg-[#047857] text-white' : 'text-zinc-600 dark:text-slate-300'
            }`}
          >
            {isHi ? 'कार्य योजना' : 'Action Plan'}
          </button>
        </div>
      </div>

      {view === 'before' ? (
        <div className="mt-4 space-y-3">
          <p className="rounded-lg border border-amber-200 bg-[#FFFBEB] p-3.5 text-sm leading-relaxed text-[#18181B] dark:border-amber-800 dark:bg-[#451A03]/60 dark:text-[#F8FAFC]">
            {isHi
              ? '“वार्ड 4 स्कूल के नीचे कमर तक पानी आ गया है, 40 बच्चे ऊपर छत पर हैं, बिजली बंद है, फोन 18% बचा है, नाव चाहिए जल्दी!”'
              : '“Water entered ground floor fast, waist deep! 40 kids on first floor at Ward 4 school, power out, battery 18%, send boat urgently!!”'}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-slate-300">
            <ArrowRight className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
            {isHi
              ? 'अस्पष्ट संदेश को स्पष्ट कार्य योजना में बदलने के लिए "कार्य योजना" दबाएं।'
              : 'Switch to "Action Plan" to see the structured dispatch output.'}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-red-300 bg-[#FEF2F2] px-2 py-0.5 font-mono text-xs font-bold text-[#B91C1C] dark:border-red-800 dark:bg-[#450A0A] dark:text-[#FCA5A5]">
              P0 • CRITICAL
            </span>
            <span className="font-mono text-xs text-zinc-600 dark:text-slate-300">
              {isHi ? '40 बच्चे • वार्ड 4 स्कूल' : '40 Children • Ward 4 School'}
            </span>
          </div>

          <ul className="space-y-2 text-xs text-[#18181B] dark:text-[#F8FAFC]">
            <li className="flex items-start gap-2 rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-2.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#047857] dark:text-[#6EE7B7]"
                aria-hidden="true"
              />
              <span>
                {isHi
                  ? '1. बच्चों को पहली मंजिल पर रखें, गीली दीवारों व बिजली तारों से दूर रहें।'
                  : '1. Keep children on 1st floor away from wet walls and submerged wiring.'}
              </span>
            </li>
            <li className="flex items-start gap-2 rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-2.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FCD34D]"
                aria-hidden="true"
              />
              <span>
                {isHi
                  ? '2. लो-पावर मोड चालू करें और 112 / 1070 पर सटीक संख्या बताएं।'
                  : '2. Switch phone to low-power mode and report exact count to 112 / 1070.'}
              </span>
            </li>
          </ul>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 rounded-md bg-[#047857] px-2.5 py-1 font-mono text-xs font-bold text-white">
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              112 ERSS
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-[#ECFDF5] px-2.5 py-1 font-mono text-xs font-semibold text-[#047857] dark:border-emerald-800 dark:bg-[#064E3B] dark:text-[#6EE7B7]">
              1070 SDMA • 011-1078 NDMA
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
