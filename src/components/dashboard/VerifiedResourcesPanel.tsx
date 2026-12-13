import { Check, Copy, ExternalLink, PhoneCall, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { getUiCopy } from '../../data/i18n';
import { getVerifiedResourcesByKeys } from '../../data/verifiedResources';
import type { Language, VerifiedResourceKey } from '../../types/crisis';
import { isSafeHref } from '../../utils/validators';
import { NearbyMapsLinks } from './NearbyMapsLinks';

interface VerifiedResourcesPanelProps {
  language: Language;
  resourceKeys: readonly VerifiedResourceKey[];
  nearbyQueries: readonly string[];
  extractedLocation: string;
}

/**
 * Renders audited official Indian emergency helplines and validated Maps searches.
 */
export function VerifiedResourcesPanel({
  language,
  resourceKeys,
  nearbyQueries,
  extractedLocation,
}: VerifiedResourcesPanelProps) {
  const copy = getUiCopy(language);
  const isHi = language === 'hi';
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);
  const resources = getVerifiedResourcesByKeys(
    resourceKeys.length > 0 ? resourceKeys : ['erss_112', 'ambulance_108'],
  );

  const handleCopyPhone = (phone: string) => {
    void navigator.clipboard?.writeText(phone).then(() => {
      setCopiedPhone(phone);
      window.setTimeout(() => setCopiedPhone(null), 2000);
    });
  };

  return (
    <section
      aria-labelledby="verified-resources-heading"
      className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="verified-resources-heading" className="text-base font-bold text-[#18181B]">
          {copy.verifiedResourcesTitle}
        </h2>
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#047857]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {isHi ? 'सत्यापित सरकारी सूची' : 'Verified Official Helpline'}
        </span>
      </div>

      {copiedPhone && (
        <p role="status" aria-live="polite" className="mt-2 text-xs font-semibold text-[#047857]">
          {isHi ? `${copiedPhone} कॉपी किया गया` : `Copied helpline ${copiedPhone}`}
        </p>
      )}

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {resources.map((res) => {
          const telHref = res.phone ? `tel:${res.phone}` : '';
          const safeTel = telHref && isSafeHref(telHref);
          const safeUrl = res.url && isSafeHref(res.url);

          return (
            <li
              key={res.key}
              className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-[#F7F6F2] p-3.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#18181B]">
                    {isHi ? res.nameHi : res.name}
                  </h3>
                  <span className="shrink-0 font-mono text-[11px] font-medium text-zinc-600">
                    {res.availability}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-700">
                  {isHi ? res.descriptionHi : res.description}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {safeTel && res.phone && (
                  <>
                    <a
                      href={telHref}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#047857] px-3 font-mono text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                      {res.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyPhone(res.phone ?? '')}
                      aria-label={`Copy ${res.phone}`}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-2.5 text-xs font-medium text-[#18181B] hover:bg-zinc-50"
                    >
                      {copiedPhone === res.phone ? (
                        <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isHi ? 'कॉपी' : 'Copy'}
                    </button>
                  </>
                )}
                {safeUrl && res.url && (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#18181B] hover:bg-zinc-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    {isHi ? 'पोर्टल खोलें' : 'Official Portal'}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <NearbyMapsLinks
        language={language}
        nearbyQueries={nearbyQueries}
        extractedLocation={extractedLocation}
      />
    </section>
  );
}
