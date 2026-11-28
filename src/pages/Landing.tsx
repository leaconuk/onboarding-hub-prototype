import { ArrowRight, ClipboardCheck, ListChecks, ShieldCheck } from 'lucide-react';
import type { AppState } from '../App';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { PersonaSwitch } from '../components/PersonaSwitch';
import { go } from '../components/nav';
import { initialTracker } from '../state/tracker';
import { profile } from '../data/mock';

const screens = [
  { path: '/apply', icon: ClipboardCheck, title: 'Smart application', line: 'Checks catch problems before you submit.', who: 'For the practice' },
  { path: '/tracker', icon: ListChecks, title: 'Onboarding tracker', line: 'Every step, owner and date in one place.', who: 'For the practice' },
  { path: '/console', icon: ShieldCheck, title: 'Analyst console', line: 'Only exceptions need a person.', who: 'For your health plan' },
];

export default function Landing({ persona, setPersona, setTracker }: AppState) {
  const p = profile[persona];
  return (
    <div className="mx-auto max-w-5xl">
      <section className="pt-2 md:pt-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-deep md:text-5xl">Onboarding Hub</h1>
        <p className="mt-3 max-w-2xl text-base text-slate md:text-lg">
          Onboard providers in days, not months. A clickable prototype from a product case study.
        </p>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Button onClick={() => go('/apply')} className="h-12 px-6 text-[15px]">
            Start the demo <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
          <span className="text-[13px] text-slate">About 2 minutes · works best on your phone</span>
        </div>

        <div className="mt-7 flex flex-col gap-2">
          <span className="section-label">Choose a scenario</span>
          <div>
            <PersonaSwitch
              value={persona}
              onChange={(id) => {
                setPersona(id);
                setTracker(initialTracker);
              }}
            />
          </div>
          <p className="text-[13px] text-slate">
            {persona === 'new'
              ? `${p.providerName} opens a new practice. Target: seeing members in ${p.totalDays} days.`
              : `${p.providerName} joins Lakeside Cardiology Group (40 doctors), which already has a contract. Target: ${p.totalDays} days.`}
          </p>
        </div>
      </section>

      <section aria-label="Screens" className="mt-8 grid gap-4 md:mt-12 md:grid-cols-3">
        {screens.map(({ path, icon: Icon, title, line, who }, i) => (
          <Card key={path} className="flex flex-col">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-btn bg-blue-bg text-navy">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-xs font-semibold text-slate">
                {i + 1} of 3 · {who}
              </span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-ink">{title}</h2>
            <p className="mt-1 flex-1 text-sm text-slate">{line}</p>
            <Button variant="secondary" onClick={() => go(path)} className="mt-5 w-full">
              Try it <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Card>
        ))}
      </section>

      <footer className="mt-12 border-t border-line pt-5 text-[13px] text-slate">
        Case study prototype by Ujjval Kapoor. Fictional data. Not affiliated with any health plan.
      </footer>
    </div>
  );
}
