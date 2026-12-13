import { ExternalLink, MapPin } from 'lucide-react';
import { buildMapsSearchUrl } from '../../data/verifiedResources';
import type { Language } from '../../types/crisis';
import { isSafeHref } from '../../utils/validators';

interface NearbyMapsLinksProps {
  language: Language;
  nearbyQueries: readonly string[];
  extractedLocation: string;
}

/**
 * Validated HTTPS Google Maps search links with honest confirmation notice.
 */
export function NearbyMapsLinks({
  language,
  nearbyQueries,
  extractedLocation,
}: NearbyMapsLinksProps) {
  if (nearbyQueries.length === 0) return null;
  const isHi = language === 'hi';

  return (
    <div className="mt-4 border-t border-slate-200 pt-3.5 dark:border-slate-800">
      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
        {isHi ? 'Google Maps पर नज़दीकी सुविधाएं खोजें' : 'Search Nearby Facilities on Google Maps'}
      </h3>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
        {isHi
          ? 'लाइव Google Maps खोज खुलती है — जाने से पहले सुविधा की स्थिति की पुष्टि करें।'
          : 'Opens live Google Maps search — confirm facility status before traveling.'}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {nearbyQueries.map((q) => {
          const mapsUrl = buildMapsSearchUrl(q, extractedLocation);
          if (!isSafeHref(mapsUrl)) return null;
          return (
            <a
              key={q}
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-blue-700 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300 dark:hover:bg-slate-700"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {q}
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
