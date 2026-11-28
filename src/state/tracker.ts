// Day-by-day state machine for the onboarding tracker.
// State is just { index, signed }; everything on screen is derived by replaying events.

import {
  type PersonaId,
  type StepStatus,
  type TodoDef,
  directOpenIndex,
  profile,
  steps as stepDefs,
  trackerEvents,
} from '../data/mock';

export interface TrackerState {
  /** Index into trackerEvents[persona]; null means "not started yet". */
  index: number | null;
  /** Whether the provider has completed the open to-do. */
  signed: boolean;
}

export interface StepView {
  id: string;
  number: number;
  title: string;
  detail: string;
  status: StepStatus;
  dateLabel: string;
  /** True if this step changed on the current day (used for a subtle highlight). */
  changedToday: boolean;
}

export interface FeedItem {
  key: string;
  date: string;
  category: string;
  message: string;
}

export interface TrackerView {
  day: number;
  date: string;
  totalDays: number;
  steps: StepView[];
  doneCount: number;
  feed: FeedItem[];
  openTodo: TodoDef | null;
  waitingOnYou: boolean;
  finished: boolean;
  isLastEvent: boolean;
  heroTitle: string;
}

export const initialTracker: TrackerState = { index: null, signed: false };
export const day1: TrackerState = { index: 0, signed: false };

export function resolveIndex(persona: PersonaId, state: TrackerState): number {
  return state.index ?? directOpenIndex[persona];
}

export function deriveTracker(persona: PersonaId, state: TrackerState): TrackerView {
  const events = trackerEvents[persona];
  const index = resolveIndex(persona, state);
  // Opening directly at a later day implies earlier to-dos were already handled.
  const signedEffective = state.signed || state.index === null;

  const views: StepView[] = stepDefs[persona].map((s, i) => ({
    id: s.id,
    number: i + 1,
    title: s.title,
    detail: s.detail,
    status: 'next',
    dateLabel: `Expected ${s.expected}`,
    changedToday: false,
  }));
  const byId = new Map(views.map((v) => [v.id, v]));
  const feed: FeedItem[] = [];
  let openTodo: TodoDef | null = null;

  events.slice(0, index + 1).forEach((ev, i) => {
    const today = i === index;
    for (const c of ev.changes) {
      const v = byId.get(c.stepId);
      if (!v) continue;
      if (c.status) v.status = c.status;
      if (c.title) v.title = c.title;
      if (c.detail) v.detail = c.detail;
      if (c.status === 'done') v.dateLabel = ev.date;
      if (today) v.changedToday = true;
    }
    feed.push({ key: `${persona}-${i}`, date: ev.date, ...ev.feed });
    if (ev.todo) {
      const resolved = !today || signedEffective;
      if (resolved) feed.push({ key: `${persona}-${i}-todo`, date: ev.date, ...ev.todo.doneFeed });
      else openTodo = ev.todo;
    }
  });

  const current = events[index];
  const doneCount = views.filter((v) => v.status === 'done').length;
  const finished = doneCount === views.length;
  const name = profile[persona].providerName;

  return {
    day: current.day,
    date: current.date,
    totalDays: profile[persona].totalDays,
    steps: views,
    doneCount,
    feed: feed.reverse(),
    openTodo,
    waitingOnYou: openTodo !== null,
    finished,
    isLastEvent: index === events.length - 1,
    heroTitle: finished
      ? `${name} can see members from today`
      : `${name} is on track to see members from ${profile[persona].targetDate}`,
  };
}

export function nextDay(persona: PersonaId, state: TrackerState): TrackerState {
  const index = resolveIndex(persona, state);
  const last = trackerEvents[persona].length - 1;
  return { index: Math.min(index + 1, last), signed: false };
}
