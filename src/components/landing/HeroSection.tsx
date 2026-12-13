import { ArrowDown, ArrowRight, PlayCircle } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { AppRoute } from '../../hooks/useAppRoute';
import type { Language } from '../../types/crisis';

interface HeroSectionProps {
  language: Language;
  onNavigate: (target: AppRoute | `${AppRoute}?${string}`) => void;
}

/**
 * Full-viewport editorial hero with bright /hero-rescue.png artwork and outer-edge #07090D fades.
 */
export function HeroSection({ language, onNavigate }: HeroSectionProps) {
  const copy = getUiCopy(language);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[calc(100vh-4.5rem)] flex-col justify-between bg-[#07090D] pb-3 pt-6 sm:pt-10 lg:pt-12 lg:pb-3"
    >
      {/* Right-anchored bright artwork on PC, clean stacked visual below text on Phone */}
      <div className="relative order-2 mt-8 h-72 w-full overflow-hidden sm:h-80 lg:order-none lg:mt-0 lg:h-auto lg:top-0 lg:bottom-20 lg:right-0 lg:w-[58%] xl:w-[60%] lg:absolute">
        <div
          aria-hidden="true"
          className="animate-soft-beacon pointer-events-none absolute left-1/2 top-8 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-300/20 blur-3xl"
        />
        <img
          src="/hero-rescue.png"
          alt="A helping hand reaching down through golden storm light toward flood survivors, representing fast crisis relief"
          className="h-full w-full object-cover object-center opacity-100 brightness-115 contrast-105"
        />
        {/* Outer-edge-only fades so center and right artwork stay bright and unobstructed */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-[#07090D] via-[#07090D]/60 to-transparent lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#07090D] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07090D] via-[#07090D]/80 to-transparent"
        />
      </div>

      {/* Left-aligned editorial typography and pill actions */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="animate-hero-fade-up max-w-xl">
          <h1
            id="hero-heading"
            className="font-display text-5xl font-bold leading-[0.98] tracking-[-0.02em] text-[#FAF9F6] sm:text-6xl lg:text-[4.5rem]"
          >
            <span className="block">{copy.heroTitleLine1}</span>
            <span className="mt-1.5 block text-amber-200">{copy.heroTitleLine2}</span>
          </h1>

          <p className="mt-6 text-base font-normal leading-relaxed text-slate-200 sm:text-lg">
            {copy.heroSubtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-amber-400 px-7 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition-colors hover:bg-amber-300"
            >
              {copy.heroPrimaryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/dashboard?demo=flood')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-6 text-sm font-medium text-slate-100 backdrop-blur transition-colors hover:bg-slate-800"
            >
              <PlayCircle className="h-4 w-4 text-amber-400" aria-hidden="true" />
              {copy.heroDemoCta}
            </button>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07090D] via-[#07090D]/95 to-transparent"
      />

      <div className="relative z-10 order-3 mt-4 flex justify-center px-4 pb-1 lg:mt-auto lg:pt-2">
        <a
          href="#story-bridge"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-800 bg-[#07090D]/95 px-4 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-300/60 hover:text-amber-200"
        >
          <span>{copy.heroScrollCue}</span>
          <ArrowDown className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
