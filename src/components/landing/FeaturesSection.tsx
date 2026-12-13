import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { FEATURE_TREE_NODES, getFeaturesTreeCopy } from '../../data/featuresTree';
import type { AppRoute } from '../../hooks/useAppRoute';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import type { Language } from '../../types/crisis';
import { FeaturesDesktopTree } from './FeaturesDesktopTree';
import { FeaturesMobileTree } from './FeaturesMobileTree';

interface FeaturesSectionProps {
  language: Language;
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
}

function getActiveFeatureIndex(progress: number): number {
  let active = -1;
  for (let i = 0; i < FEATURE_TREE_NODES.length; i++) {
    const node = FEATURE_TREE_NODES[i];
    if (node && progress + 0.015 >= node.threshold) {
      active = i;
    }
  }
  return active;
}

/**
 * Scroll-animated Branching Tree section showcasing all 6 LIFEBridge capabilities on #07090D.
 */
export function FeaturesSection({ language, onNavigate }: FeaturesSectionProps) {
  const copy = getFeaturesTreeCopy(language);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { progress, reducedMotion } = useScrollProgress(trackRef);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selectedNode = selectedIndex !== null ? FEATURE_TREE_NODES[selectedIndex] : undefined;
  const effectiveProgress = selectedNode ? Math.max(progress, selectedNode.threshold) : progress;
  const activeIndex = selectedIndex ?? getActiveFeatureIndex(effectiveProgress);

  const handleSelectNode = (index: number) => {
    setSelectedIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section aria-labelledby="features-heading" className="relative bg-[#07090D] text-stone-50">
      <div ref={trackRef} className="relative py-16 lg:h-[220vh] lg:py-0">
        <div className="mx-auto flex w-full max-w-7xl flex-col px-4 sm:px-6 lg:sticky lg:top-0 lg:min-h-screen lg:justify-center lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
              {copy.eyebrow}
            </p>
            <h2
              id="features-heading"
              className="font-display mt-2.5 text-3xl font-bold tracking-[-0.02em] text-stone-50 sm:text-5xl"
            >
              {copy.heading}
            </h2>
            {reducedMotion && (
              <p className="mt-2 text-xs text-slate-400">
                {language === 'hi'
                  ? 'कम गति मोड सक्रिय है। किसी भी बिंदु पर क्लिक करके विवरण देखें।'
                  : 'Reduced motion active. Select any circle to inspect that feature.'}
              </p>
            )}
          </div>

          <div className="mt-8 lg:mt-6">
            <FeaturesDesktopTree
              rootLabel={copy.rootLabel}
              language={language}
              progress={effectiveProgress}
              activeIndex={activeIndex}
              selectedIndex={selectedIndex}
              onSelectNode={handleSelectNode}
            />
            <FeaturesMobileTree
              rootLabel={copy.rootLabel}
              language={language}
              progress={effectiveProgress}
              activeIndex={activeIndex}
              selectedIndex={selectedIndex}
              onSelectNode={handleSelectNode}
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-slate-800/90 bg-[#0B1018]/90 px-6 py-4 sm:flex-row sm:rounded-full">
          <p className="text-center text-sm font-semibold text-stone-100 sm:text-left sm:text-base">
            {copy.closingTitle}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-amber-400 px-7 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-300"
          >
            {copy.closingCta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
