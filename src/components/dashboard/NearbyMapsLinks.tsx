import { MapPin } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import { buildMapsSearchUrl } from '../../data/verifiedResources';
import type { Language } from '../../types/crisis';
import { isSafeHref } from '../../utils/validators';

interface NearbyMapsLinksProps {
  language: Language;
  nearbyQueries: readonly string[];
  extractedLocation: string;
}

/**
 * Validated HTTPS Google Maps searches for nearest relief camps, hospitals, and stations.
 */
export function NearbyMapsLinks({
  language,
  nearbyQueries,
  extractedLocation,
}: NearbyMapsLinksProps) {
  if (nearbyQueries.length === 0) return null;
  const copy = getUiCopy(language);

  return (
    <div className="mt-4 border-t border-[#E4E4E7] pt-3.5">
      <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-700">
        {copy.nearbyHelpTitle}
      </h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {nearbyQueries.map((q) => {
          const mapsUrl = buildMapsSearchUrl(q, extractedLocation);
          if (!isSafeHref(mapsUrl)) return null;
          return (
            <a
              key={q}
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {q}
            </a>
          );
        })}
      </div>
    </div>
  );
}
