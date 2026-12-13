import { Car, UserSearch, Utensils, Waves } from 'lucide-react';
import { DEMO_SCENARIOS, type DemoScenario } from '../../data/demoScenarios';
import type { Language } from '../../types/crisis';

interface DemoScenarioBarProps {
  language: Language;
  activeScenarioId: string | null;
  onSelectScenario: (scenario: DemoScenario) => void;
}

const SCENARIO_ICONS: Record<string, typeof Waves> = {
  'flooded-school': Waves,
  'highway-accident-hi': Car,
  'missing-child-hinglish': UserSearch,
  'shelter-food-crisis': Utensils,
};

/**
 * Clean 2x2 scenario quick-load cards with category Lucide icons.
 */
export function DemoScenarioBar({
  language,
  activeScenarioId,
  onSelectScenario,
}: DemoScenarioBarProps) {
  const isHi = language === 'hi';

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
        {isHi ? 'त्वरित उदाहरण परिदृश्य' : 'Quick scenarios'}
      </p>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {DEMO_SCENARIOS.map((scenario) => {
          const isActive = activeScenarioId === scenario.id;
          const Icon = SCENARIO_ICONS[scenario.id] ?? Waves;
          return (
            <button
              key={scenario.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectScenario(scenario)}
              className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                isActive
                  ? 'border-[#0F766E] bg-[#EAF3F1] text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#0F766E]/25 dark:text-[#14B8A6]'
                  : 'border-[#E2E8F0] bg-[#F7F8F6] text-[#0F172A] hover:border-[#0F766E]/40 hover:bg-[#EAF3F1]/50 dark:border-[#1E293B] dark:bg-[#070D14] dark:text-[#F8FAFC] dark:hover:bg-slate-800'
              }`}
            >
              <Icon
                className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]"
                aria-hidden="true"
              />
              <span className="text-xs font-bold">{isHi ? scenario.labelHi : scenario.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
