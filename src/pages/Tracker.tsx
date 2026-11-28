import { ArrowRight, BellRing, CalendarClock, CheckCircle2, PenLine, RotateCcw } from 'lucide-react';
import type { AppState } from '../App';
import { Card, SectionLabel } from '../components/Card';
import { Button } from '../components/Button';
import { Pill } from '../components/Pill';
import { PersonaSwitch } from '../components/PersonaSwitch';
import { StepRow } from '../components/StepRow';
import { go } from '../components/nav';
import { comingUp, profile } from '../data/mock';
import { day1, deriveTracker, nextDay, type TrackerView } from '../state/tracker';

export default function Tracker({ persona, setPersona, tracker, setTracker }: AppState) {
  const v = deriveTracker(persona, tracker);
  const p = profile[persona];
  const pct = Math.round((v.doneCount / v.steps.length) * 100);

  const controls = (
    <Controls
      v={v}
      onNext={() => setTracker(nextDay(persona, tracker))}
      onReset={() => setTracker(day1)}
    />
  );

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <Card className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <PersonaSwitch
            value={persona}
            onChange={(id) => {
              setPersona(id);
              setTracker(day1);
            }}
          />
          <h1 key={v.heroTitle} className="mt-4 animate-fade text-2xl font-extrabold leading-tight tracking-tight text-deep md:text-[28px]">
            {v.heroTitle}
          </h1>
          <p className="mt-2 text-[13px] text-slate">{p.heroMeta}</p>
        </div>
        <div className="w-full shrink-0 rounded-btn bg-page p-4 lg:w-80">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-lg font-extrabold text-ink">
              Day {v.day} of {v.totalDays}
              <span className="ml-2 text-[13px] font-semibold text-slate">{v.date}</span>
            </p>
            <p className="text-[13px] font-semibold text-slate">
              {v.doneCount} of {v.steps.length} steps done
            </p>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Onboarding progress"
          >
            <div className="h-full rounded-full bg-green transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-3">
            {v.finished ? (
              <Pill tone="green">All steps done</Pill>
            ) : v.waitingOnYou ? (
              <Pill tone="amber">Waiting on: you</Pill>
            ) : (
              <Pill tone="blue">Waiting on: health plan, not you</Pill>
            )}
          </div>
          <div className="mt-4 hidden md:block">{controls}</div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr] lg:gap-6">
        <Card>
          <SectionLabel>Every step, one place</SectionLabel>
          <ol className="mt-5">
            {v.steps.map((s, i) => (
              <StepRow key={s.id} step={s} last={i === v.steps.length - 1} />
            ))}
          </ol>
        </Card>

        <div className="flex flex-col gap-4 lg:gap-6">
          <Card>
            <SectionLabel>Your to-dos</SectionLabel>
            {v.openTodo ? (
              <div className="mt-3 animate-fade rounded-btn bg-amber-bg p-4 text-amber-text">
                <div className="flex gap-3">
                  <PenLine className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                  <p className="text-sm font-bold">{v.openTodo.text}</p>
                </div>
                <Button onClick={() => setTracker({ ...tracker, signed: true })} className="mt-3 w-full sm:w-auto">
                  {v.openTodo.button}
                </Button>
              </div>
            ) : (
              <div className="mt-3 flex gap-3 rounded-btn bg-green-bg p-4 text-green-ink">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                <div>
                  <p className="text-sm font-bold">Nothing needed from you right now</p>
                  <p className="text-[13px]">We'll message you if anything changes</p>
                </div>
              </div>
            )}
            <p className="mt-3 flex items-center gap-2 text-[13px] text-slate">
              <CalendarClock className="h-4 w-4 shrink-0" aria-hidden />
              <span>
                <span className="font-semibold text-ink">Coming up:</span> {comingUp}
              </span>
            </p>
          </Card>

          <Card>
            <SectionLabel>Updates</SectionLabel>
            <ul className="mt-3 divide-y divide-line" aria-live="polite">
              {v.feed.map((f, i) => (
                <li key={f.key} className={`py-3 first:pt-1 last:pb-0 ${i === 0 ? 'animate-fade' : ''}`}>
                  <p className="text-xs text-slate">
                    {f.date} · {f.category}
                  </p>
                  <p className="mt-0.5 text-sm text-ink">{f.message}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Phone: sticky controls above the tab bar so "Next day" is always in reach. */}
      <div className="fixed inset-x-0 bottom-16 z-20 border-t border-line bg-white/95 px-4 py-2.5 backdrop-blur md:hidden">
        {controls}
      </div>
    </div>
  );
}

function Controls({ v, onNext, onReset }: { v: TrackerView; onNext: () => void; onReset: () => void }) {
  const blocked = v.openTodo !== null;
  return (
    <div className="flex items-center justify-between gap-3">
      <Button variant="link" onClick={onReset} className="text-[13px]">
        <RotateCcw className="h-4 w-4" aria-hidden /> Reset
      </Button>
      <div className="flex min-w-0 items-center gap-3">
        {blocked && (
          <span className="flex items-center gap-1 text-xs font-semibold text-amber-text">
            <BellRing className="h-4 w-4 shrink-0" aria-hidden /> Sign to continue
          </span>
        )}
        {v.isLastEvent ? (
          <Button onClick={() => go('/console')}>
            See the analyst view <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        ) : (
          <Button onClick={onNext} disabled={blocked}>
            Next day <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}
