import {
  FEATURE_TREE_NODES,
  TREE_ROOT,
  getBranchDrawFraction,
  type FeatureTreeNode,
} from '../../data/featuresTree';
import type { Language } from '../../types/crisis';
import { FeatureTreeNodeButton } from './FeatureTreeNodeButton';

interface FeaturesDesktopTreeProps {
  rootLabel: string;
  language: Language;
  progress: number;
  activeIndex: number;
  selectedIndex: number | null;
  onSelectNode: (index: number) => void;
}

/**
 * Desktop scroll-drawn radial mind-map tree from the root Features circle to 6 staggered nodes.
 */
export function FeaturesDesktopTree({
  rootLabel,
  language,
  progress,
  activeIndex,
  selectedIndex,
  onSelectNode,
}: FeaturesDesktopTreeProps) {
  return (
    <div className="relative mx-auto hidden w-full max-w-7xl lg:block">
      <div className="relative h-[64vh] min-h-[500px] max-h-[600px] w-full">
        <svg
          viewBox="0 0 1200 540"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="treeBranchGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
          {FEATURE_TREE_NODES.map((node: FeatureTreeNode, idx: number) => {
            const draw =
              selectedIndex === idx ? 1 : getBranchDrawFraction(progress, node.threshold);
            return (
              <g key={node.id}>
                <path
                  d={node.branchPath}
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="2.5"
                  strokeDasharray="4 8"
                />
                <path
                  d={node.branchPath}
                  fill="none"
                  stroke="url(#treeBranchGrad)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={100}
                  strokeDashoffset={100 * (1 - draw)}
                />
              </g>
            );
          })}
        </svg>

        <div
          style={{
            left: `${String((TREE_ROOT.x / 1200) * 100)}%`,
            top: `${String((TREE_ROOT.y / 540) * 100)}%`,
          }}
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
        >
          <div
            className="animate-soft-beacon pointer-events-none absolute -inset-3 rounded-full bg-amber-400/20 blur-md"
            aria-hidden="true"
          />
          <div className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full border border-amber-300/80 bg-[#0B1018] px-2 text-center shadow-lg shadow-amber-500/25">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
              {rootLabel}
            </span>
          </div>
        </div>

        <ol className="m-0 list-none p-0">
          {FEATURE_TREE_NODES.map((node, idx) => {
            const label = language === 'hi' ? node.labelHi : node.labelEn;
            const info = language === 'hi' ? node.infoHi : node.infoEn;
            const reached = progress + 0.015 >= node.threshold || selectedIndex === idx;
            const isCurrent = activeIndex === idx;
            return (
              <li key={node.id}>
                <div
                  style={{
                    left: `${String((node.x / 1200) * 100)}%`,
                    top: `${String((node.y / 540) * 100)}%`,
                  }}
                  className="absolute z-30 -translate-x-1/2 -translate-y-1/2"
                >
                  <FeatureTreeNodeButton
                    nodeId={node.id}
                    label={label}
                    reached={reached}
                    isCurrent={isCurrent}
                    isSelected={selectedIndex === idx}
                    onSelect={() => onSelectNode(idx)}
                  />
                </div>
                <div
                  className={`absolute z-10 flex w-[235px] xl:w-[260px] flex-col transition-all duration-300 ${node.captionBoxClass} ${
                    reached ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-20'
                  }`}
                >
                  <h3
                    className={`text-sm font-bold ${isCurrent ? 'text-amber-200' : 'text-stone-50'}`}
                  >
                    {label}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{info}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
