import { useState } from 'react';
import { ChevronRight, FileText, PartyPopper, Sparkles } from 'lucide-react';
import type { AppState } from '../App';
import { Card, SectionLabel } from '../components/Card';
import { Button } from '../components/Button';
import { Pill } from '../components/Pill';
import { Modal } from '../components/Modal';
import { defaultSelectedException, exceptions, stats, type ExceptionAction, type ExceptionItem } from '../data/mock';

interface AuditEntry {
  key: number;
  time: string;
  text: string;
}

const sorted = [...exceptions].sort((a, b) => a.daysLeft - b.daysLeft);

function clock() {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export default function Console(_: AppState) {
  const [queue, setQueue] = useState<ExceptionItem[]>(sorted);
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedException);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const decided = exceptions.length - queue.length;

  const selected = queue.find((q) => q.id === selectedId) ?? null;

  const decide = (item: ExceptionItem, action: ExceptionAction) => {
    if (removing) return;
    setSheetOpen(false);
    setRemoving(item.id);
    setAudit((a) => [{ key: Date.now(), time: clock(), text: action.audit.replace('{p}', item.provider) }, ...a]);
    window.setTimeout(() => {
      setQueue((q) => {
        const next = q.filter((x) => x.id !== item.id);
        setSelectedId(next[0]?.id ?? null);
        return next;
      });
      setRemoving(null);
    }, 200);
  };

  const reset = () => {
    setQueue(sorted);
    setSelectedId(defaultSelectedException);
    setAudit([]);
  };

  const statCards = [
    { value: stats.inProgress, label: 'Applications in progress', color: 'text-ink' },
    { value: stats.moving + decided, label: 'Moving with no human action', color: 'text-green-text' },
    { value: stats.exceptions - decided, label: 'Exceptions that need you', color: 'text-orange' },
    { value: stats.pastTarget, label: 'Past target (15 days)', color: 'text-ink' },
  ];

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <div>
        <p className="section-label">Credentialing operations</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-deep md:text-3xl">Today's queue</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="!p-4 md:!p-5">
            <p key={s.value} className={`animate-fade text-3xl font-extrabold tabular-nums ${s.color}`}>
              {s.value}
            </p>
            <p className="mt-1 text-[13px] font-semibold text-slate">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr] lg:gap-6">
        <Card className="self-start">
          <SectionLabel>Exceptions only, sorted by days left</SectionLabel>
          {queue.length === 0 ? (
            <div className="mt-6 flex animate-fade flex-col items-center gap-3 py-8 text-center">
              <PartyPopper className="h-8 w-8 text-green animate-pop" aria-hidden />
              <p className="text-lg font-bold text-ink">Queue clear. Nice work.</p>
              <Button onClick={reset}>Reset demo</Button>
            </div>
          ) : (
            <>
              {/* Desktop / tablet table */}
              <table className="mt-4 hidden w-full text-left text-sm md:table">
                <thead>
                  <tr className="border-b border-line text-xs font-bold uppercase tracking-[0.06em] text-slate">
                    <th className="py-2 pr-3 font-bold">Provider</th>
                    <th className="py-2 pr-3 font-bold">What the AI found</th>
                    <th className="py-2 pr-3 text-right font-bold">Days left</th>
                    <th className="py-2 font-bold">Suggested</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((x) => {
                    const active = x.id === selectedId;
                    return (
                      <tr
                        key={x.id}
                        onClick={() => setSelectedId(x.id)}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedId(x.id)}
                        tabIndex={0}
                        aria-selected={active}
                        className={`cursor-pointer border-b border-line transition-opacity duration-200 last:border-0 hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy ${
                          active ? 'bg-blue-bg/50' : ''
                        } ${removing === x.id ? 'opacity-0' : 'opacity-100'}`}
                      >
                        <td className={`py-3 pr-3 align-top ${active ? 'border-l-[3px] border-navy pl-2' : 'pl-[11px]'}`}>
                          <p className="font-bold text-ink">{x.provider}</p>
                          <p className="text-xs text-slate">{x.subline}</p>
                        </td>
                        <td className="py-3 pr-3 align-top text-ink">{x.finding}</td>
                        <td className={`py-3 pr-3 text-right align-top font-bold tabular-nums ${x.daysLeft <= 3 ? 'text-red-text' : 'text-ink'}`}>
                          {x.daysLeft}
                        </td>
                        <td className="py-3 align-top">
                          <Pill tone={x.suggested.tone}>{x.suggested.label}</Pill>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Phone cards */}
              <ul className="mt-4 flex flex-col gap-3 md:hidden">
                {queue.map((x) => (
                  <li key={x.id} className={`transition-opacity duration-200 ${removing === x.id ? 'opacity-0' : 'opacity-100'}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(x.id);
                        setSheetOpen(true);
                      }}
                      className="flex w-full items-start gap-3 rounded-btn border border-line p-4 text-left hover:bg-page"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-ink">{x.provider}</p>
                            <p className="text-xs text-slate">{x.subline}</p>
                          </div>
                          <p className={`shrink-0 text-right text-xs font-semibold ${x.daysLeft <= 3 ? 'text-red-text' : 'text-slate'}`}>
                            <span className="text-lg font-extrabold tabular-nums">{x.daysLeft}</span> days left
                          </p>
                        </div>
                        <p className="mt-2 text-sm text-ink">{x.finding}</p>
                        <div className="mt-3">
                          <Pill tone={x.suggested.tone}>{x.suggested.label}</Pill>
                        </div>
                      </div>
                      <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-slate" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <div className="flex flex-col gap-4 lg:gap-6">
          {selected && (
            <Card className="hidden md:block">
              <SectionLabel>Selected file</SectionLabel>
              <Detail item={selected} onDecide={decide} disabled={removing !== null} />
            </Card>
          )}
          <AuditLog entries={audit} />
        </div>
      </div>

      {sheetOpen && selected && (
        <div className="md:hidden">
          <Modal title={selected.provider} onClose={() => setSheetOpen(false)}>
            <Detail item={selected} onDecide={decide} disabled={removing !== null} compact />
          </Modal>
        </div>
      )}
    </div>
  );
}

function Detail({
  item,
  onDecide,
  disabled,
  compact = false,
}: {
  item: ExceptionItem;
  onDecide: (i: ExceptionItem, a: ExceptionAction) => void;
  disabled: boolean;
  compact?: boolean;
}) {
  const conf = item.confidence ? `${item.confidence} confidence` : 'status only';
  return (
    <div key={item.id} className="animate-fade">
      {!compact && (
        <div className="mt-3">
          <p className="text-lg font-bold text-ink">{item.provider}</p>
          <p className="text-[13px] text-slate">{item.subline}</p>
        </div>
      )}
      {compact && <p className="-mt-2 text-[13px] text-slate">{item.subline} · {item.daysLeft} days left</p>}

      <div className="mt-4 rounded-btn border border-blue-bg bg-blue-bg/40 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-blue-text">
          <Sparkles className="h-3.5 w-3.5" aria-hidden /> AI summary · {conf}
        </p>
        <p className="mt-2 text-sm text-ink">{item.summary}</p>
      </div>

      <p className="section-label mt-4">Evidence</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {item.evidence.map((e) => (
          <li key={e} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-page px-3 py-1.5 text-xs font-semibold text-ink">
            <FileText className="h-3.5 w-3.5 text-slate" aria-hidden />
            {e}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {item.actions.map((a) => (
          <Button
            key={a.label}
            variant={a.primary ? 'primary' : 'secondary'}
            disabled={disabled}
            onClick={() => onDecide(item, a)}
          >
            {a.label}
          </Button>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate">AI suggests, people decide. AI never denies. Every action is logged for audit.</p>
    </div>
  );
}

function AuditLog({ entries }: { entries: AuditEntry[] }) {
  return (
    <Card>
      <SectionLabel>Audit log</SectionLabel>
      {entries.length === 0 ? (
        <p className="mt-3 text-[13px] text-slate">No decisions yet. Open a file and choose an action.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2" aria-live="polite">
          {entries.map((e) => (
            <li key={e.key} className="animate-fade text-[13px] text-ink">
              <span className="font-semibold tabular-nums text-slate">{e.time}</span> · {e.text}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
