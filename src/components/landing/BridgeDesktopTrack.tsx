import { MessageCircle } from 'lucide-react';
import { useRef } from 'react';
import {
  DESKTOP_ZIGZAG_FALLBACK_LENGTH,
  DESKTOP_ZIGZAG_PATH,
  getFallbackZigZagPoint,
  getStoryStopText,
  type BridgeStoryStop,
} from '../../data/bridgeStory';
import { useSvgPathMetrics } from '../../hooks/useSvgPathMetrics';
import type { Language } from '../../types/crisis';
import { StoryMessageBubble } from './StoryMessageBubble';

interface BridgeDesktopTrackProps {
  stops: readonly BridgeStoryStop[];
  language: Language;
  progress: number;
  activeIndex: number;
  selectedIndex: number | null;
  onSelectStop: (index: number) => void;
}

/**
 * Desktop spacious Top-Left to Bottom-Right zig-zag S-bridge with scroll beacon and pop-up bubbles.
 */
export function BridgeDesktopTrack({
  stops,
  language,
  progress,
  activeIndex,
  selectedIndex,
  onSelectStop,
}: BridgeDesktopTrackProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const { length, point, dashOffset } = useSvgPathMetrics(
    pathRef,
    progress,
    DESKTOP_ZIGZAG_FALLBACK_LENGTH,
    getFallbackZigZagPoint,
  );

  return (
    <div className="relative mx-auto hidden w-full max-w-7xl lg:block">
      <div className="relative max-h-[600px] min-h-[460px] w-full lg:h-[62vh]">
        <svg
          viewBox="0 0 1200 520"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="zigZagGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="50%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
          <path
            d={DESKTOP_ZIGZAG_PATH}
            fill="none"
            stroke="#1E293B"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="6 12"
          />
          <path
            ref={pathRef}
            d={DESKTOP_ZIGZAG_PATH}
            fill="none"
            stroke="url(#zigZagGlowGrad)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <span
          aria-hidden="true"
          style={{
            left: `${String((point.x / 1200) * 100)}%`,
            top: `${String((point.y / 520) * 100)}%`,
          }}
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-400/25 blur-[2px]">
            <span className="h-4 w-4 rounded-full border-2 border-amber-400 bg-amber-100 shadow-lg shadow-amber-400/70" />
          </span>
        </span>

        <ol className="m-0 list-none p-0">
          {stops.map((stop, idx) => {
            const revealed = progress + 0.015 >= stop.progress || selectedIndex === idx;
            const isCurrent = activeIndex === idx;
            const { time, title } = getStoryStopText(stop, language);
            return (
              <li key={stop.id}>
                <button
                  type="button"
                  onClick={() => onSelectStop(idx)}
                  aria-pressed={selectedIndex === idx}
                  aria-label={`${time}: ${title}`}
                  style={{
                    left: `${String((stop.x / 1200) * 100)}%`,
                    top: `${String((stop.y / 520) * 100)}%`,
                  }}
                  className="group absolute z-30 flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                      isCurrent
                        ? 'scale-110 border-amber-300 bg-[#0B1018] text-amber-300 shadow-lg shadow-amber-500/30'
                        : revealed
                          ? 'border-teal-400/80 bg-[#0B1018] text-teal-300 shadow-md shadow-teal-500/20'
                          : 'border-slate-700 bg-[#0A0E14]/90 text-slate-500 hover:border-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
                <StoryMessageBubble
                  stop={stop}
                  language={language}
                  revealed={revealed}
                  isCurrent={isCurrent}
                  variant="floating"
                />
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
