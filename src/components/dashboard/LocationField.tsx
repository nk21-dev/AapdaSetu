import { LocateFixed } from 'lucide-react';
import { useState } from 'react';
import { getUiCopy } from '../../data/i18n';
import type { Language } from '../../types/crisis';

interface LocationFieldProps {
  language: Language;
  location: string;
  onLocationChange: (value: string) => void;
}

/**
 * Location text input paired with optional one-tap browser GPS coordinate lookup.
 */
export function LocationField({ language, location, onLocationChange }: LocationFieldProps) {
  const copy = getUiCopy(language);
  const isHi = language === 'hi';
  const [gpsStatus, setGpsStatus] = useState('');

  const handleAttachGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus(isHi ? 'GPS उपलब्ध नहीं है।' : 'Location access is unavailable.');
      return;
    }
    setGpsStatus(isHi ? 'स्थान प्राप्त किया जा रहा है...' : 'Fetching coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        onLocationChange(location ? `${location} (${coords})` : coords);
        setGpsStatus(isHi ? 'GPS निर्देशांक जोड़े गए।' : 'Coordinates attached.');
      },
      () => {
        setGpsStatus(isHi ? 'GPS अनुमति अस्वीकृत।' : 'Location permission denied.');
      },
      { timeout: 6000 },
    );
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="crisis-location" className="sr-only">
            {copy.locationLabel}
          </label>
          <input
            id="crisis-location"
            type="text"
            maxLength={200}
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            placeholder={copy.locationPlaceholder}
            className="min-h-[44px] w-full rounded-lg border border-[#E4E4E7] px-3 text-sm text-[#18181B] placeholder:text-zinc-500"
          />
        </div>
        <button
          type="button"
          onClick={handleAttachGps}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F7F6F2] px-3 text-xs font-semibold text-[#18181B] hover:bg-zinc-200/70"
        >
          <LocateFixed className="h-4 w-4 text-[#047857]" aria-hidden="true" />
          GPS
        </button>
      </div>
      {gpsStatus && (
        <p role="status" aria-live="polite" className="text-xs text-zinc-600">
          {gpsStatus}
        </p>
      )}
    </div>
  );
}
