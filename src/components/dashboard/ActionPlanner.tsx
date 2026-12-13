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
                className={`flex min-h-[52px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  step.completed
                    ? 'border-emerald-200 bg-[#ECFDF5] dark:border-emerald-800 dark:bg-[#064E3B]/50'
                    : 'border-[#E2E8F0] bg-[#F7F8F6] hover:bg-[#EAF3F1]/50 dark:border-[#1E293B] dark:bg-[#070D14] dark:hover:bg-slate-800'
                }`}
              >
                {step.completed ? (
                  <CheckSquare
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#047857] dark:text-[#6EE7B7]"
                    aria-hidden="true"
                  />
                ) : (
                  <Square
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#475569] dark:text-slate-400"
                    aria-hidden="true"
                  />
                )}
                <span className="flex-1">
                  <span
                    className={`block text-sm font-semibold ${
                      step.completed
                        ? 'text-[#475569] line-through dark:text-slate-400'
                        : 'text-[#0F172A] dark:text-[#F8FAFC]'
                    }`}
                  >
                    {step.instruction}
                  </span>
                  <span className="mt-1 block text-xs text-[#475569] dark:text-[#CBD5E1]">
                    {step.rationale}
                  </span>
                </span>
                <span className="shrink-0 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#475569] ring-1 ring-[#E2E8F0] dark:bg-[#0F1722] dark:text-[#CBD5E1] dark:ring-[#1E293B]">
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
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#1E293B] dark:bg-[#0F1722]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="action-planner-heading"
          className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
        >
          {copy.actionPlanTitle}
        </h2>
        <span className="font-mono text-xs font-bold text-[#0F766E] dark:text-[#14B8A6]">
          {completedCount}/{steps.length} ({pct}%)
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Action plan completion"
        className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EAF3F1] dark:bg-slate-800"
      >
        <div
          className="h-full bg-[#0F766E] transition-all dark:bg-[#14B8A6]"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-5 space-y-5">
        {renderGroup(
          isHi ? 'सबसे पहले करें (0 से 5 मिनट)' : 'Do First (0 to 5 min)',
          immediateSteps,
          'text-[#DC2626] dark:text-[#FCA5A5]',
        )}
        {renderGroup(
          isHi ? 'अगले कदम (5 से 30 मिनट)' : 'Next Steps (5 to 30 min)',
          nextSteps,
          'text-[#1D4ED8] dark:text-[#93C5FD]',
        )}
      </div>

      {safetyWarnings.length > 0 && (
        <div className="mt-5 rounded-xl border border-red-200 bg-[#FEF2F2] p-3.5 dark:border-red-800 dark:bg-[#450A0A]/70">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#DC2626] dark:text-[#FCA5A5]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            {isHi ? 'यह बिल्कुल न करें (Do Not Do)' : 'Do Not Do'}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            {safetyWarnings.map((warning, i) => (
              <li key={i}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
