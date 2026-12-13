import { FileCheck2, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { Language } from '../../types/crisis';
import { QuickCallGrid } from './QuickCallGrid';

interface DashboardEmptyStateProps {
  language: Language;
  onLoadFloodDemo: () => void;
}

/**
 * Breathable Dispatch Readiness workspace shown before an incident is analyzed.
 */
export function DashboardEmptyState({ language, onLoadFloodDemo }: DashboardEmptyStateProps) {
  const isHi = language === 'hi';
  const copy = getUiCopy(language);

  const workflow = [
    {
      icon: Layers,
      title: isHi ? 'मल्टीमॉडल इनपुट' : 'Multimodal Read',
      desc: isHi ? 'टेक्स्ट, फ़ोटो और आवाज़ समझता है' : 'Reads text, scene photos, and audio',
    },
    {
      icon: ShieldCheck,
      title: isHi ? 'जोखिम और कार्य योजना' : 'Risk & Action Plan',
      desc: isHi ? 'P0 से P3 प्राथमिकता और क्रमवार कदम' : 'P0 to P3 priority and clear next steps',
    },
    {
      icon: FileCheck2,
      title: isHi ? 'सत्यापित मदद और रिपोर्ट' : 'Verified Help & SitRep',
      desc: isHi ? 'आधिकारिक नंबर और साझा रिपोर्ट' : 'Official directories and printable SitRep',
    },
  ];

  return (
    <section
      aria-labelledby="empty-overview-heading"
      className="no-print space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#1E293B] dark:bg-[#0F1722]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="empty-overview-heading"
              className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {copy.emptyStateTitle}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-bold text-[#047857] dark:border-emerald-800 dark:bg-[#064E3B] dark:text-[#6EE7B7]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#047857] dark:bg-[#6EE7B7]"
                aria-hidden="true"
              />
              {isHi ? 'सक्रिय' : 'Live Ready'}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#475569] dark:text-[#CBD5E1]">{copy.emptyStateBody}</p>
        </div>

        <button
          type="button"
          onClick={onLoadFloodDemo}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Sparkles className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6]" aria-hidden="true" />
          {isHi ? 'बाढ़ डेमो पूर्वावलोकन' : 'Preview Flood Demo'}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {workflow.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="rounded-xl border border-[#E2E8F0] bg-[#F7F8F6] p-4 dark:border-[#1E293B] dark:bg-[#070D14]"
            >
              <Icon className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6]" aria-hidden="true" />
              <h3 className="mt-2.5 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {step.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>

      <QuickCallGrid language={language} />
    </section>
  );
}
