import { MessageCircle } from 'lucide-react';
import { useRef } from 'react';
import { getStoryStopText, type BridgeStoryStop } from '../../data/bridgeStory';
import { useSvgPathMetrics } from '../../hooks/useSvgPathMetrics';
import type { Language } from '../../types/crisis';
import { StoryMessageBubble } from './StoryMessageBubble';

const MOBILE_ZIGZAG_PATH =
  'M 22 24 C 54 96, 8 168, 42 240 C 56 312, 8 384, 38 456 C 50 492, 24 522, 28 544';
const FALLBACK_MOBILE_LENGTH = 590;

interface BridgeMobileTrackProps {
  stops: readonly BridgeStoryStop[];
  language: Language;
  progress: number;
  activeIndex: number;
  selectedIndex: number | null;
  onSelectStop: (index: number) => void;
}

function getFallbackMobilePoint(progress: number) {
  return {
    x: 32 + Math.sin(progress * Math.PI * 3.2) * 16,
    y: 24 + progress * 520,
  };
}

/**
 * Mobile vertical zig-zag bridge rail with glowing beacon and progressive message bubbles.
 */
export function BridgeMobileTrack({
  stops,
  language,
  progress,
  activeIndex,
  selectedIndex,
  onSelectStop,
}: BridgeMobileTrackProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const { length, point, dashOffset } = useSvgPathMetrics(
    pathRef,
    progress,
    FALLBACK_MOBILE_LENGTH,
    getFallbackMobilePoint,
  );

  return (
    <div className="relative flex gap-3 lg:hidden">
      <div className="w-12 shrink-0" aria-hidden="true">
        <svg viewBox="0 0 64 568" className="h-full min-h-[520px] w-12 overflow-visible">
          <defs>
            <linearGradient id="mobileZigZagGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
          <path
            d={MOBILE_ZIGZAG_PATH}
            fill="none"
            stroke="#1E293B"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="5 10"
          />
          <path
            ref={pathRef}
            d={MOBILE_ZIGZAG_PATH}
            fill="none"
            stroke="url(#mobileZigZagGrad)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={dashOffset}
          />
          <circle cx={point.x} cy={point.y} r="15" fill="rgba(20, 184, 166, 0.24)" />
          <circle
            cx={point.x}
            cy={point.y}
            r="6.5"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="2"
          />
        </svg>
      </div>

      <ol className="flex flex-1 flex-col gap-4">
        {stops.map((stop, idx) => {
          const revealed = progress + 0.03 >= stop.progress || selectedIndex === idx;
          const isCurrent = activeIndex === idx;
          const { time, title } = getStoryStopText(stop, language);
          return (
            <li key={stop.id} className={idx % 2 === 1 ? 'pl-2' : 'pr-2'}>
              <button
                type="button"
                onClick={() => onSelectStop(idx)}
                aria-pressed={selectedIndex === idx}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-left text-xs font-medium transition ${
                  isCurrent
                    ? 'border-amber-300/80 bg-[#0B1018] text-amber-200'
                    : revealed
                      ? 'border-teal-400/60 bg-[#0B1018] text-teal-200'
                      : 'border-slate-800 bg-[#0A0E14] text-slate-400'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="font-mono">{time}</span>
                <span className="text-slate-300">{title}</span>
              </button>
              <StoryMessageBubble
                stop={stop}
                language={language}
                revealed={revealed}
                isCurrent={isCurrent}
                variant="inline"
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
