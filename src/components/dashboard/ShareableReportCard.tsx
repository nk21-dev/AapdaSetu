import { Check, Copy, Printer, Share2 } from 'lucide-react';
import { useState } from 'react';
import { getUiCopy } from '../../data/i18n';
import type { CrisisAnalysis, Language } from '../../types/crisis';
import { isSafeHref } from '../../utils/validators';

interface ShareableReportCardProps {
  analysis: CrisisAnalysis;
  language: Language;
}

/**
 * Authority-ready Situation Report card with Copy, WhatsApp share, and Print/Save PDF.
 */
export function ShareableReportCard({ analysis, language }: ShareableReportCardProps) {
  const copy = getUiCopy(language);
  const [copied, setCopied] = useState(false);

  const formattedReport = [
    `LIFEBridge AI SITREP (${analysis.severity.toUpperCase()})`,
    `Incident: ${analysis.incidentTitle}`,
    `Location: ${analysis.extractedLocation || 'Not specified'}`,
    `Affected: ${analysis.affectedPeople || 'Not confirmed'}`,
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
      className="print-only-sitrep rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="sitrep-heading" className="text-base font-bold text-[#18181B]">
          {copy.sitRepTitle}
        </h2>
        <span className="font-mono text-xs text-zinc-500">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] p-3.5 font-mono text-xs leading-relaxed text-[#18181B]">
        {formattedReport}
      </pre>

      <div className="no-print mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#18181B] px-3.5 text-xs font-semibold text-white hover:bg-zinc-800"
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
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#047857] bg-[#ECFDF5] px-3.5 text-xs font-semibold text-[#047857] hover:bg-emerald-100"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            {copy.shareWhatsApp}
          </a>
        )}

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-xs font-semibold text-[#18181B] hover:bg-zinc-50"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          {copy.printPdf}
        </button>
      </div>
      {copied && (
        <p
          role="status"
          aria-live="polite"
          className="no-print mt-2 text-xs font-semibold text-[#047857]"
        >
          {copy.copiedSitRep}
        </p>
      )}
    </section>
  );
}
