import type { ReactNode } from 'react';
import type { Tone } from '../data/mock';

const tones: Record<Tone, string> = {
  red: 'bg-red-bg text-red-text',
  amber: 'bg-amber-bg text-amber-text',
  blue: 'bg-blue-bg text-blue-text',
  green: 'bg-green-bg text-green-ink',
  navy: 'bg-navy text-white',
  slate: 'bg-slate-100 text-slate-700',
};

export function Pill({ tone, children, className = '' }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
