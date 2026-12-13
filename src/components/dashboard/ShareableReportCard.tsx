import { Check, Copy, Printer, Share2 } from 'lucide-react';
import { useState } from 'react';
import { getUiCopy } from '../../data/i18n';
import type { CrisisAnalysis, Language } from '../../types/crisis';
import { hasGpsCoordinates, isSafeHref } from '../../utils/validators';

interface ShareableReportCardProps {
  analysis: CrisisAnalysis;
  language: Language;
}

/**
 * Authority-ready Situation Report card with A4 print header, provenance, and export actions.
 */
export function ShareableReportCard({ analysis, language }: ShareableReportCardProps) {
  const copy = getUiCopy(language);
  const [copied, setCopied] = useState(false);

  const locationText = analysis.extractedLocation || 'Not specified';
  const locationLabel = hasGpsCoordinates(locationText)
    ? 'Location (Browser GPS)'
    : 'Reported Location (Unverified)';

  const formattedReport = [
    `LIFEBridge AI SITREP (${analysis.severity.toUpperCase()})`,
    `Incident: ${analysis.incidentTitle}`,
    `${locationLabel}: ${locationText}`,
    `Affected (Reported): ${analysis.affectedPeople || 'Not confirmed'}`,
    `Summary: ${analysis.sitRepSummary}`,
    `Priority Actions: ${analysis.actionSteps
      .slice(0, 3)
      .map((s, i) => `${i + 1}) ${s.instruction}`)
      .join(' ')}`,
  ].join('\n');

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(formattedReport)}`;
  const canShareWhatsApp = isSafeHref(whatsappUrl);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(formattedReport).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <section
      aria-labelledby="sitrep-heading"
      className="print-sitrep rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0F1722]"
    >
      <div className="print-only-header mb-4 hidden border-b border-slate-300 pb-3">
        <p className="text-base font-extrabold tracking-tight text-slate-900">
          LIFEBridge AI — Official Situation Report
        </p>
        <p className="mt-1 font-mono text-xs text-slate-600">
          Generated: {new Date().toLocaleString()}
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Disclaimer: User-reported incident details are unverified. Helpline numbers come from
          audited official Indian directories.
        </p>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <h2 id="sitrep-heading" className="text-base font-bold text-slate-900 dark:text-slate-50">
          {copy.sitRepTitle}
        </h2>
        <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        {formattedReport}
      </pre>

      <div className="no-print mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-600"
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          {copied ? copy.copiedSitRep : copy.copySitRep}
        </button>

        {canShareWhatsApp && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Share2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            {copy.shareWhatsApp}
          </a>
        )}

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          {copy.printPdf}
        </button>
      </div>
      {copied && (
        <p
          role="status"
          aria-live="polite"
          className="no-print mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
        >
          {copy.copiedSitRep}
        </p>
      )}
    </section>
  );
}
