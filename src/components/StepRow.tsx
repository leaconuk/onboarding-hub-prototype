import { Check } from 'lucide-react';
import type { StepView } from '../state/tracker';

export function StepRow({ step, last }: { step: StepView; last: boolean }) {
  const { status } = step;
  const dot =
    status === 'done' ? (
      <span className={`flex h-8 w-8 items-center justify-center rounded-full bg-green text-white ${step.changedToday ? 'animate-pop' : ''}`}>
        <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
      </span>
    ) : status === 'current' ? (
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white ring-4 ring-blue-bg">
        {step.number}
      </span>
    ) : (
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate ring-1 ring-line">
        {step.number}
      </span>
    );

  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      {!last && (
        <span
          aria-hidden
          className={`absolute left-[15px] top-9 h-[calc(100%-2.5rem)] w-0.5 ${status === 'done' ? 'bg-green/40' : 'bg-line'}`}
        />
      )}
      <span className="relative shrink-0">{dot}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className={`text-sm font-bold ${status === 'next' ? 'text-slate-600' : 'text-ink'}`}>
            <span className="sr-only">{status === 'done' ? 'Done: ' : status === 'current' ? 'In progress: ' : 'Next: '}</span>
            {step.title}
          </p>
          <p key={step.detail} className={`text-[13px] text-slate ${step.changedToday ? 'animate-fade' : ''}`}>
            {step.detail}
          </p>
        </div>
        <p className={`shrink-0 text-[13px] sm:text-right ${status === 'done' ? 'font-semibold text-green-text' : 'text-slate'}`}>
          {step.dateLabel}
        </p>
      </div>
    </li>
  );
}
