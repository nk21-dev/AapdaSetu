import { CheckSquare, ShieldAlert, Square } from 'lucide-react';
import { getUiCopy } from '../../data/i18n';
import type { ActionStep, Language } from '../../types/crisis';

interface ActionPlannerProps {
  language: Language;
  steps: ActionStep[];
  safetyWarnings: string[];
  onToggleStep: (stepId: string) => void;
}

/**
 * Interactive step-by-step action checklist grouped by immediate vs follow-up urgency.
 */
export function ActionPlanner({
  language,
  steps,
  safetyWarnings,
  onToggleStep,
}: ActionPlannerProps) {
  const copy = getUiCopy(language);
  const isHi = language === 'hi';
  const completedCount = steps.filter((s) => s.completed).length;
  const pct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const immediateSteps = steps.filter((s) => s.priority === 'immediate');
  const nextSteps = steps.filter((s) => s.priority !== 'immediate');

  const renderGroup = (title: string, items: ActionStep[], accent: string) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-2">
        <h3 className={`font-mono text-xs font-bold uppercase tracking-wider ${accent}`}>
          {title}
        </h3>
        <ul className="space-y-2">
          {items.map((step) => (
            <li key={step.id}>
              <button
                type="button"
                aria-pressed={step.completed}
                onClick={() => onToggleStep(step.id)}
                className={`flex min-h-[52px] w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                  step.completed
                    ? 'border-emerald-200 bg-[#ECFDF5]'
                    : 'border-[#E4E4E7] bg-white hover:bg-[#F7F6F2]'
                }`}
              >
                {step.completed ? (
                  <CheckSquare
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]"
                    aria-hidden="true"
                  />
                ) : (
                  <Square className="mt-0.5 h-5 w-5 shrink-0 text-zinc-500" aria-hidden="true" />
                )}
                <span className="flex-1">
                  <span
                    className={`block text-sm font-semibold ${
                      step.completed ? 'text-zinc-600 line-through' : 'text-[#18181B]'
                    }`}
                  >
                    {step.instruction}
                  </span>
                  <span className="mt-1 block text-xs text-zinc-600">{step.rationale}</span>
                </span>
                <span className="shrink-0 rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700">
                  {step.timeframe}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <section
      aria-labelledby="action-planner-heading"
      className="rounded-xl border border-[#E4E4E7] bg-white p-4 shadow-2xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="action-planner-heading" className="text-base font-bold text-[#18181B]">
          {copy.actionPlanTitle}
        </h2>
        <span className="font-mono text-xs font-semibold text-[#047857]">
          {completedCount}/{steps.length} ({pct}%)
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Action plan completion"
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100"
      >
        <div className="h-full bg-[#047857] transition-all" style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-4 space-y-5">
        {renderGroup(
          isHi ? 'सबसे पहले करें (0–5 मिनट)' : 'Do First (0–5 min)',
          immediateSteps,
          'text-[#B91C1C]',
        )}
        {renderGroup(
          isHi ? 'अगले कदम (5–30 मिनट)' : 'Next Steps (5–30 min)',
          nextSteps,
          'text-[#1D4ED8]',
        )}
      </div>

      {safetyWarnings.length > 0 && (
        <div className="mt-5 rounded-lg border border-red-200 bg-[#FEF2F2] p-3.5">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#B91C1C]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'यह बिल्कुल न करें (Do Not Do)' : 'Do Not Do'}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs font-medium text-[#18181B]">
            {safetyWarnings.map((warning, i) => (
              <li key={i}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
