import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileUp, Info, Loader2 } from 'lucide-react';
import type { AppState } from '../App';
import { Card, SectionLabel } from '../components/Card';
import { Button } from '../components/Button';
import { CheckRow } from '../components/CheckRow';
import { Modal } from '../components/Modal';
import { go } from '../components/nav';
import { checks, profile, type CheckStatus, type FixKind } from '../data/mock';
import { day1 } from '../state/tracker';

export default function Apply({ persona, setTracker, showToast }: AppState) {
  const p = profile[persona];
  const [status, setStatus] = useState<Record<number, CheckStatus>>(() =>
    Object.fromEntries(checks.map((c) => [c.id, c.initial])),
  );
  const [justFixed, setJustFixed] = useState<number | null>(null);
  const [open, setOpen] = useState<{ kind: FixKind; id: number } | null>(null);

  const remaining = checks.filter((c) => status[c.id] !== 'passed').length;
  const ready = remaining === 0;

  const pass = (id: number) => {
    setStatus((s) => ({ ...s, [id]: 'passed' }));
    setJustFixed(id);
  };

  const submit = () => {
    setTracker(day1);
    showToast('Submitted complete on first try. No intake queue.');
    go('/tracker');
  };

  return (
    <div>
      <div className="mb-5 md:mb-6">
        <p className="section-label">Application for {p.providerName}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-deep md:text-3xl">Review and submit</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_3fr] lg:gap-6">
        <Card className="self-start">
          <SectionLabel>Pre-filled from CAQH and NPI registry</SectionLabel>
          <dl className="mt-4 divide-y divide-line">
            {p.fields.map((f) => (
              <div key={f.label} className="grid grid-cols-[96px_1fr] gap-3 py-2.5 text-sm">
                <dt className="text-slate">{f.label}</dt>
                <dd className="font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex gap-3 rounded-btn bg-blue-bg p-4 text-[13px] text-blue-text">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>
              <strong className="font-bold">{p.checklist.title}</strong> {p.checklist.tags} {p.checklist.filled}
            </p>
          </div>
        </Card>

        <Card>
          <SectionLabel>Checks before you submit</SectionLabel>
          <ul className="mt-3 flex flex-col gap-1">
            {checks.map((c) => {
              const s = status[c.id];
              const passed = s === 'passed' && c.initial !== 'passed';
              const passedExplanation = c.id === 5 ? p.malpracticeResult : c.passedExplanation;
              return (
                <CheckRow
                  key={c.id}
                  status={s}
                  title={passed ? c.passedTitle ?? c.title : c.title}
                  explanation={passed ? passedExplanation ?? c.explanation : c.explanation}
                  fixLabel={c.fix?.label}
                  fixStyle={c.fix?.style}
                  justFixed={justFixed === c.id}
                  onFix={c.fix ? () => setOpen({ kind: c.fix!.kind, id: c.id }) : undefined}
                />
              );
            })}
          </ul>

          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p aria-live="polite" className={`text-[13px] ${ready ? 'font-semibold text-green-text' : 'text-slate'}`}>
              {ready
                ? 'All checks passed. Ready to submit.'
                : `Fix ${remaining} ${remaining === 1 ? 'item' : 'items'} to submit. Complete applications skip the 5-day intake queue.`}
            </p>
            <Button disabled={!ready} onClick={submit} className="shrink-0">
              Submit application
            </Button>
          </div>
        </Card>
      </div>

      {open?.kind === 'reattest' && <ReattestModal onClose={() => setOpen(null)} onDone={() => { pass(open.id); setOpen(null); }} />}
      {open?.kind === 'upload' && (
        <UploadModal result={p.malpracticeResult} onClose={() => setOpen(null)} onRead={() => pass(open.id)} />
      )}
      {open?.kind === 'medicaid' && <MedicaidModal onClose={() => setOpen(null)} onDone={() => { pass(open.id); setOpen(null); }} />}
    </div>
  );
}

function ReattestModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [ok, setOk] = useState(false);
  return (
    <Modal title="Confirm your CAQH profile is accurate" onClose={onClose}>
      <p className="text-sm text-slate">Re-attesting keeps your file moving. It renews your attestation for 120 days.</p>
      <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 rounded-btn border border-line p-3 text-sm font-semibold text-ink">
        <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="h-5 w-5 accent-navy" />
        I confirm my CAQH profile is accurate and complete
      </label>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="navy" disabled={!ok} onClick={onDone} className="disabled:opacity-50">Confirm</Button>
      </div>
    </Modal>
  );
}

function UploadModal({ result, onClose, onRead }: { result: string; onClose: () => void; onRead: () => void }) {
  const [phase, setPhase] = useState<'idle' | 'reading' | 'done'>('idle');
  const t = useRef<number>();
  useEffect(() => () => window.clearTimeout(t.current), []);

  const start = () => {
    setPhase('reading');
    t.current = window.setTimeout(() => {
      setPhase('done');
      onRead();
    }, 1000);
  };

  return (
    <Modal title="Upload a new malpractice certificate" onClose={onClose}>
      {phase === 'idle' && (
        <>
          <div className="flex flex-col items-center gap-2 rounded-card border-2 border-dashed border-line bg-page px-4 py-8 text-center">
            <FileUp className="h-7 w-7 text-slate" aria-hidden />
            <p className="text-sm font-semibold text-ink">Drop your certificate PDF here</p>
            <p className="text-[13px] text-slate">We read it for you. No re-typing.</p>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={start}>Use sample certificate</Button>
          </div>
        </>
      )}
      {phase === 'reading' && (
        <div className="flex items-center justify-center gap-3 py-10 text-sm font-semibold text-ink" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-navy" aria-hidden />
          Reading document...
        </div>
      )}
      {phase === 'done' && (
        <>
          <div className="flex animate-fade gap-3 rounded-btn bg-green-bg p-4 text-sm text-green-ink">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 animate-pop" aria-hidden />
            <div>
              <p className="font-bold">Certificate accepted</p>
              <p className="mt-0.5">{result}</p>
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <Button onClick={onClose}>Done</Button>
          </div>
        </>
      )}
    </Modal>
  );
}

function MedicaidModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    const digits = value.replace(/\s/g, '');
    if (!/^\d{8,12}$/.test(digits)) {
      setError('Enter 8 to 12 digits, numbers only.');
      return;
    }
    onDone();
  };
  return (
    <Modal title="Add your Medicaid enrolment ID" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label htmlFor="medicaid-id" className="text-sm font-semibold text-ink">Indiana Medicaid ID</label>
        <input
          id="medicaid-id"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          placeholder="e.g. 200123456"
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby="medicaid-help"
          className={`mt-2 h-12 w-full rounded-btn border px-3 text-base outline-none focus:ring-2 focus:ring-navy ${error ? 'border-red-text' : 'border-line'}`}
        />
        <p id="medicaid-help" className={`mt-2 text-[13px] ${error ? 'font-semibold text-red-text' : 'text-slate'}`}>
          {error ?? 'Any 8 to 12 digit number works in this demo.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  );
}
