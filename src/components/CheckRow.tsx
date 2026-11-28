import { AlertTriangle, Check, XCircle } from 'lucide-react';
import type { CheckStatus } from '../data/mock';
import { Pill } from './Pill';
import { Button } from './Button';

interface Props {
  status: CheckStatus;
  title: string;
  explanation: string;
  fixLabel?: string;
  fixStyle?: 'navy' | 'orange';
  justFixed: boolean;
  onFix?: () => void;
}

export function CheckRow({ status, title, explanation, fixLabel, fixStyle, justFixed, onFix }: Props) {
  const icon =
    status === 'passed' ? (
      <span className={`flex h-7 w-7 items-center justify-center rounded-full bg-green text-white ${justFixed ? 'animate-pop' : ''}`}>
        <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
      </span>
    ) : status === 'warning' ? (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-bg text-amber-text">
        <AlertTriangle className="h-4 w-4" aria-hidden />
      </span>
    ) : (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-bg text-red-text">
        <XCircle className="h-4 w-4" aria-hidden />
      </span>
    );

  const bg = status === 'blocking' ? 'bg-red-bg/40' : status === 'warning' ? 'bg-amber-bg/50' : '';

  return (
    <li className={`flex flex-col gap-3 rounded-btn px-3 py-3 sm:flex-row sm:items-center ${bg} ${justFixed ? 'animate-fade' : ''}`}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="mt-0.5 shrink-0">{icon}</span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-ink">
            <span className="sr-only">{status === 'passed' ? 'Passed: ' : status === 'warning' ? 'Warning: ' : 'Needs fixing: '}</span>
            {title}
          </p>
          <p className="mt-0.5 text-[13px] text-slate">{explanation}</p>
        </div>
      </div>
      <div className="shrink-0 pl-10 sm:pl-0">
        {status === 'passed' ? (
          <Pill tone="green">Passed</Pill>
        ) : (
          <Button variant={fixStyle === 'navy' ? 'navy' : 'primary'} onClick={onFix} className="w-full sm:w-auto">
            {fixLabel}
          </Button>
        )}
      </div>
    </li>
  );
}
