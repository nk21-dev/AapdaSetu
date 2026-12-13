import { DEMO_SCENARIOS, type DemoScenario } from '../../data/demoScenarios';
import type { Language } from '../../types/crisis';

interface DemoScenarioBarProps {
  language: Language;
  activeScenarioId: string | null;
  onSelectScenario: (scenario: DemoScenario) => void;
}

/**
 * One-click realistic emergency scenarios for rapid testing and zero-friction demos.
 */
export function DemoScenarioBar({
  language,
  activeScenarioId,
  onSelectScenario,
}: DemoScenarioBarProps) {
  const isHi = language === 'hi';

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
        {isHi ? 'त्वरित उदाहरण परिदृश्य' : 'Quick Emergency Scenarios'}
      </p>
      <div className="flex flex-wrap gap-2">
        {DEMO_SCENARIOS.map((scenario) => {
          const isActive = activeScenarioId === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectScenario(scenario)}
              className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                isActive
                  ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                  : 'border-[#E4E4E7] bg-[#F7F6F2] text-[#18181B] hover:bg-zinc-200/70'
              }`}
            >
              {isHi ? scenario.labelHi : scenario.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
