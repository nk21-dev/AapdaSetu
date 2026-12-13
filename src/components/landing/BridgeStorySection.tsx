import { useRef, useState } from 'react';
import { BRIDGE_STORY_STOPS } from '../../data/bridgeStory';
import { getUiCopy } from '../../data/i18n';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import type { Language } from '../../types/crisis';
import { BridgeDesktopTrack } from './BridgeDesktopTrack';
import { BridgeMobileTrack } from './BridgeMobileTrack';

interface BridgeStorySectionProps {
  language: Language;
}

function getActiveStopIndex(progress: number): number {
  let active = 0;
  for (let i = 0; i < BRIDGE_STORY_STOPS.length; i++) {
    const stop = BRIDGE_STORY_STOPS[i];
    if (stop && progress + 0.015 >= stop.progress) {
      active = i;
    }
  }
  return active;
}

/**
 * Interactive Section 2 sticky zig-zag story bridge on solid #07090D black canvas.
 */
export function BridgeStorySection({ language }: BridgeStorySectionProps) {
  const copy = getUiCopy(language);
  const sectionRef = useRef<HTMLElement | null>(null);
  const { progress, reducedMotion } = useScrollProgress(sectionRef);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selectedStop = selectedIndex !== null ? BRIDGE_STORY_STOPS[selectedIndex] : undefined;
  const effectiveProgress = selectedStop ? selectedStop.progress : progress;
  const activeIndex = selectedIndex ?? getActiveStopIndex(effectiveProgress);

  const handleSelectStop = (index: number) => {
    setSelectedIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="story-bridge"
      ref={sectionRef}
      aria-labelledby="story-bridge-heading"
      className="relative bg-[#07090D] py-16 text-stone-50 lg:h-[260vh] lg:py-0"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col px-4 sm:px-6 lg:sticky lg:top-0 lg:h-screen lg:justify-center lg:overflow-hidden lg:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
            {copy.storyEyebrow}
          </p>
          <h2
            id="story-bridge-heading"
            className="font-display mt-2.5 text-3xl font-bold tracking-[-0.02em] text-stone-50 sm:text-5xl"
          >
            {copy.storyHeading}
          </h2>
          {reducedMotion && (
            <p className="mt-2 text-xs text-slate-400">
              {language === 'hi'
                ? 'कम गति मोड सक्रिय है। किसी भी बिंदु पर क्लिक करके संदेश खोलें।'
                : 'Reduced motion active. Select any pin to inspect that step.'}
            </p>
          )}
        </div>

        <div className="mt-8 lg:mt-6">
          <BridgeDesktopTrack
            stops={BRIDGE_STORY_STOPS}
            language={language}
            progress={effectiveProgress}
            activeIndex={activeIndex}
            selectedIndex={selectedIndex}
            onSelectStop={handleSelectStop}
          />
          <BridgeMobileTrack
            stops={BRIDGE_STORY_STOPS}
            language={language}
            progress={effectiveProgress}
            activeIndex={activeIndex}
            selectedIndex={selectedIndex}
            onSelectStop={handleSelectStop}
          />
        </div>
      </div>
    </section>
  );
}
