import { FEATURE_TREE_NODES } from '../../data/featuresTree';
import type { Language } from '../../types/crisis';
import { FeatureTreeNodeButton } from './FeatureTreeNodeButton';

interface FeaturesMobileTreeProps {
  rootLabel: string;
  language: Language;
  progress: number;
  activeIndex: number;
  selectedIndex: number | null;
  onSelectNode: (index: number) => void;
}

/**
 * Mobile vertical root-to-branch SVG spine and circular feature nodes with side captions.
 */
export function FeaturesMobileTree({
  rootLabel,
  language,
  progress,
  activeIndex,
  selectedIndex,
  onSelectNode,
}: FeaturesMobileTreeProps) {
  return (
    <div className="lg:hidden">
      <div className="mb-4 flex items-center gap-3">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-amber-300/80 bg-[#0B1018] shadow-md shadow-amber-500/20">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
            {rootLabel}
          </span>
        </div>
        <span
          className="h-px flex-1 bg-gradient-to-r from-amber-300/50 to-transparent"
          aria-hidden="true"
        />
      </div>

      <ol className="relative ml-7 space-y-6 border-l-2 border-slate-800 pl-6">
        {FEATURE_TREE_NODES.map((node, idx) => {
          const label = language === 'hi' ? node.labelHi : node.labelEn;
          const info = language === 'hi' ? node.infoHi : node.infoEn;
          const reached = progress + 0.03 >= node.threshold || selectedIndex === idx;
          const isCurrent = activeIndex === idx;

          return (
            <li key={node.id} className="relative flex items-start gap-3.5">
              <svg
                viewBox="0 0 28 24"
                className="pointer-events-none absolute -left-6 top-3 h-6 w-7 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 0 0 Q 8 18 26 16"
                  fill="none"
                  stroke={reached ? '#14B8A6' : '#1E293B'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              <FeatureTreeNodeButton
                nodeId={node.id}
                label={label}
                reached={reached}
                isCurrent={isCurrent}
                isSelected={selectedIndex === idx}
                onSelect={() => onSelectNode(idx)}
                size="sm"
              />

              <div
                className={`pt-0.5 transition-all duration-300 ${reached ? 'opacity-100' : 'opacity-35'}`}
              >
                <h3
                  className={`text-sm font-bold ${isCurrent ? 'text-amber-200' : 'text-stone-50'}`}
                >
                  {label}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{info}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
