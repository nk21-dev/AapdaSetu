import { MessageSquareText } from 'lucide-react';
import { getStoryStopText, type BridgeStoryStop, type BubblePointer } from '../../data/bridgeStory';
import type { Language } from '../../types/crisis';

interface StoryMessageBubbleProps {
  stop: BridgeStoryStop;
  language: Language;
  revealed: boolean;
  isCurrent: boolean;
  variant?: 'floating' | 'inline';
}

const POINTER_CLASSES: Record<BubblePointer, string> = {
  'top-left': '-top-2 left-16 border-t border-l',
  'bottom-left': '-bottom-2 left-10 border-b border-r',
  left: 'top-1/2 -left-2 -translate-y-1/2 border-b border-l',
  'bottom-right': '-bottom-2 right-14 border-b border-r',
};

/**
 * Glassmorphic dark story message callout that pops open when the beacon reaches its pin.
 */
export function StoryMessageBubble({
  stop,
  language,
  revealed,
  isCurrent,
  variant = 'floating',
}: StoryMessageBubbleProps) {
  const { time, title, body } = getStoryStopText(stop, language);
  const borderTone = isCurrent
    ? 'border-teal-400/75 shadow-lg shadow-teal-950/60'
    : 'border-slate-700/85 shadow-2xl shadow-black/70';

  if (variant === 'inline') {
    return (
      <div
        className={`mt-2 rounded-2xl border bg-[#0B1018]/95 p-4 transition-all duration-300 ${
          revealed
            ? `${borderTone} opacity-100 translate-y-0`
            : 'border-slate-800/80 bg-[#0A0E14] opacity-55'
        }`}
      >
        <div className="flex items-center gap-2">
          <MessageSquareText
            className={`h-3.5 w-3.5 ${isCurrent ? 'text-amber-300' : 'text-teal-300'}`}
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-semibold text-amber-200">{time}</span>
        </div>
        <h3 className="mt-1.5 text-sm font-bold text-stone-50">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">{body}</p>
      </div>
    );
  }

  return (
    <div
      className={`absolute z-20 w-[260px] xl:w-[290px] rounded-2xl border bg-[#0B1018]/92 p-4 backdrop-blur-md transition-all duration-300 ease-out ${stop.bubblePositionClass} ${borderTone} ${
        revealed
          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none translate-y-2 scale-95 opacity-0'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute h-3.5 w-3.5 rotate-45 bg-[#0B1018] ${POINTER_CLASSES[stop.pointer]} ${
          isCurrent ? 'border-teal-400/75' : 'border-slate-700/85'
        }`}
      />
      <div className="flex items-center gap-2">
        <MessageSquareText
          className={`h-3.5 w-3.5 shrink-0 ${isCurrent ? 'text-amber-300' : 'text-teal-300'}`}
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] font-semibold tracking-wide text-amber-200">
          {time}
        </span>
      </div>
      <h3 className="mt-1.5 text-sm font-bold leading-snug text-stone-50">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">{body}</p>
    </div>
  );
}
