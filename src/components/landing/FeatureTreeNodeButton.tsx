import { CheckSquare, Languages, Mic, Share2, ShieldCheck, Sparkles } from 'lucide-react';
import type { FeatureTreeNode } from '../../data/featuresTree';

const NODE_ICONS: Record<FeatureTreeNode['id'], typeof Mic> = {
  input: Mic,
  analysis: Sparkles,
  planner: CheckSquare,
  verified: ShieldCheck,
  reports: Share2,
  bilingual: Languages,
};

interface FeatureTreeNodeButtonProps {
  nodeId: FeatureTreeNode['id'];
  label: string;
  reached: boolean;
  isCurrent: boolean;
  isSelected: boolean;
  onSelect: () => void;
  size?: 'md' | 'sm';
}

/**
 * Circular illuminated feature node button shared by desktop and mobile branching trees.
 */
export function FeatureTreeNodeButton({
  nodeId,
  label,
  reached,
  isCurrent,
  isSelected,
  onSelect,
  size = 'md',
}: FeatureTreeNodeButtonProps) {
  const Icon = NODE_ICONS[nodeId];
  const dims = size === 'md' ? 'h-13 w-13' : 'h-11 w-11';
  const iconDims = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';

  const toneClass = isCurrent
    ? 'scale-110 border-amber-300 bg-[#0B111A] text-amber-300 shadow-lg shadow-amber-500/30'
    : reached
      ? 'border-teal-400/80 bg-[#0B111A] text-teal-300 shadow-md shadow-teal-500/20'
      : 'border-slate-700 bg-[#080B10] text-slate-500 hover:border-slate-500 hover:text-slate-300';

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={label}
      className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${dims} ${toneClass}`}
    >
      <Icon className={iconDims} aria-hidden="true" />
    </button>
  );
}
