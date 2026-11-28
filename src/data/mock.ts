// All fictional data for the prototype. No real people, NPIs or licence numbers.

export type PersonaId = 'new' | 'group';
export type Tone = 'red' | 'amber' | 'blue' | 'green' | 'navy' | 'slate';

/* ------------------------------------------------------------------ */
/* Profile (left panel of the application + tracker hero)              */
/* ------------------------------------------------------------------ */

export interface Profile {
  persona: PersonaId;
  personaLabel: string;
  providerName: string;
  fields: { label: string; value: string }[];
  checklist: { title: string; tags: string; filled: string };
  heroMeta: string;
  targetDate: string;
  totalDays: number;
  malpracticeResult: string;
}

export const officeContext = 'Northside Endocrine · Linda Park, Office manager';
export const groupOfficeContext = 'Lakeside Cardiology Group · Linda Park, Office manager';
export const consoleContext = 'Queue: Indiana · Professional · Analyst view';

export const profile: Record<PersonaId, Profile> = {
  new: {
    persona: 'new',
    personaLabel: 'New practice',
    providerName: 'Dr. Maya Reddy',
    fields: [
      { label: 'Provider', value: 'Dr. Maya Reddy, MD' },
      { label: 'NPI', value: '1 234 567 890' },
      { label: 'Specialty', value: 'Endocrinology' },
      { label: 'Practice', value: 'Northside Endocrine' },
      { label: 'Address', value: '410 N Meridian St, Indianapolis' },
      { label: 'Plans', value: 'Commercial + Medicaid' },
      { label: 'Contract', value: 'New group contract' },
    ],
    checklist: {
      title: 'Your checklist: 14 items, built for you.',
      tags: 'Indiana · Commercial + Medicaid · Endocrinology · New practice.',
      filled: 'Nothing to re-type: 11 items filled from data you already gave CAQH.',
    },
    heroMeta: 'Commercial + Medicaid · Indiana · Endocrinology · Application #IN-24817',
    targetDate: '20 March',
    totalDays: 19,
    malpracticeResult: 'Northside Endocrine · valid to 28 Feb 2027 · coverage meets minimum',
  },
  group: {
    persona: 'group',
    personaLabel: 'Joining a group',
    providerName: 'Dr. Arjun Mehta',
    fields: [
      { label: 'Provider', value: 'Dr. Arjun Mehta, MD' },
      { label: 'NPI', value: '1 098 765 432' },
      { label: 'Specialty', value: 'Cardiology' },
      { label: 'Practice', value: 'Lakeside Cardiology Group (40 doctors)' },
      { label: 'Address', value: '1200 W 86th St, Indianapolis' },
      { label: 'Plans', value: 'Commercial + Medicaid' },
      { label: 'Contract', value: 'Existing group contract' },
    ],
    checklist: {
      title: 'Your checklist: 10 items, built for you.',
      tags: 'Indiana · Commercial + Medicaid · Cardiology · Joining a group.',
      filled: 'Nothing to re-type: 8 items filled from data you already gave CAQH.',
    },
    heroMeta: 'Commercial + Medicaid · Indiana · Cardiology · Lakeside Cardiology Group · Application #IN-24903',
    targetDate: '12 March',
    totalDays: 11,
    malpracticeResult: 'Lakeside Cardiology Group · valid to 31 Jan 2027 · coverage meets minimum',
  },
};

/* ------------------------------------------------------------------ */
/* Pre-submission checks                                               */
/* ------------------------------------------------------------------ */

export type CheckStatus = 'passed' | 'warning' | 'blocking';
export type FixKind = 'reattest' | 'upload' | 'medicaid';

export interface Check {
  id: number;
  initial: CheckStatus;
  title: string;
  explanation: string;
  fix?: { kind: FixKind; label: string; style: 'navy' | 'orange' };
  passedTitle?: string;
  passedExplanation?: string;
}

export const checks: Check[] = [
  { id: 1, initial: 'passed', title: 'NPI matches name and specialty', explanation: 'Checked against the national NPI registry' },
  { id: 2, initial: 'passed', title: 'Indiana medical licence active', explanation: 'State board lookup · valid to Oct 2027' },
  { id: 3, initial: 'passed', title: 'No sanctions or exclusions', explanation: 'Federal exclusion lists checked' },
  {
    id: 4,
    initial: 'warning',
    title: 'CAQH attestation expires in 12 days',
    explanation: 'If it lapses mid-review, the file stalls',
    fix: { kind: 'reattest', label: 'Re-attest now', style: 'navy' },
    passedTitle: 'CAQH attestation renewed · valid 120 days',
    passedExplanation: 'Confirmed by you just now',
  },
  {
    id: 5,
    initial: 'blocking',
    title: "Malpractice certificate is in your old employer's name",
    explanation: 'Read from the uploaded PDF: "Riverside Hospital", expired 28 Feb',
    fix: { kind: 'upload', label: 'Upload new', style: 'orange' },
    passedTitle: 'Malpractice certificate current',
    passedExplanation: '', // filled from profile.malpracticeResult
  },
  {
    id: 6,
    initial: 'blocking',
    title: 'Medicaid enrolment ID missing',
    explanation: 'Required before Medicaid plans can be added',
    fix: { kind: 'medicaid', label: 'Add ID', style: 'orange' },
    passedTitle: 'Medicaid ID added',
    passedExplanation: 'Medicaid plans can now be added',
  },
];

/* ------------------------------------------------------------------ */
/* Tracker steps and day-by-day events                                 */
/* ------------------------------------------------------------------ */

export type StepStatus = 'done' | 'current' | 'next';

export interface StepDef {
  id: string;
  title: string;
  detail: string;
  expected: string;
}

export interface StepChange {
  stepId: string;
  status?: StepStatus;
  title?: string;
  detail?: string;
}

export interface TodoDef {
  text: string;
  button: string;
  doneFeed: { category: string; message: string };
}

export interface TrackerEvent {
  day: number;
  date: string;
  changes: StepChange[];
  feed: { category: string; message: string };
  todo?: TodoDef;
}

const newSteps: StepDef[] = [
  { id: 'submitted', title: 'Application submitted', detail: 'Waiting for your application', expected: '2 Mar' },
  { id: 'checks', title: 'Checks at submission passed', detail: 'Licence, NPI and exclusions', expected: '2 Mar' },
  { id: 'contract', title: 'Contract signed', detail: 'Runs alongside credentialing', expected: '5 Mar' },
  { id: 'verify', title: 'Verification', detail: '7 sources to confirm', expected: '10 Mar' },
  { id: 'clean', title: 'Clean file: fast-track review', detail: 'Medical director review', expected: '11 Mar' },
  { id: 'load', title: 'Loading into claims, directory, authorisations', detail: 'Data checked before go-live', expected: '16 Mar' },
  { id: 'effective', title: 'Effective date: start seeing members', detail: 'Welcome letter on the day', expected: '20 Mar' },
];

const groupSteps: StepDef[] = [
  { id: 'submitted', title: 'Application submitted', detail: 'Waiting for your application', expected: '2 Mar' },
  { id: 'checks', title: 'Checks at submission passed', detail: 'Licence, NPI and exclusions', expected: '2 Mar' },
  { id: 'roster', title: 'Added to group roster', detail: 'Lakeside Cardiology Group', expected: '3 Mar' },
  { id: 'verify', title: 'Verification', detail: '7 sources to confirm', expected: '8 Mar' },
  { id: 'clean', title: 'Clean file: fast-track review', detail: 'Medical director review', expected: '9 Mar' },
  { id: 'load', title: 'Loading into claims, directory, authorisations', detail: 'Data checked before go-live', expected: '11 Mar' },
  { id: 'effective', title: 'Effective date: start seeing members', detail: 'Welcome letter on the day', expected: '12 Mar' },
];

export const steps: Record<PersonaId, StepDef[]> = { new: newSteps, group: groupSteps };

const newEvents: TrackerEvent[] = [
  {
    day: 1,
    date: '2 Mar',
    changes: [
      { stepId: 'submitted', status: 'done', detail: 'All 14 checklist items complete on first try' },
      { stepId: 'checks', status: 'done', detail: 'Licence, NPI and exclusions confirmed' },
      { stepId: 'contract', status: 'current', detail: 'Drafted and sent, runs alongside credentialing' },
      { stepId: 'verify', status: 'current', detail: 'Requests sent to 7 sources' },
    ],
    feed: { category: 'Intake', message: 'Application accepted complete. All verification requests sent today.' },
  },
  {
    day: 3,
    date: '4 Mar',
    changes: [{ stepId: 'verify', title: 'Verification: 5 of 7 sources', detail: 'Licence, DEA, board certification, NPI, exclusions' }],
    feed: { category: 'Verification', message: 'Licence, DEA, board certification, NPI and exclusion checks confirmed' },
  },
  {
    day: 4,
    date: '5 Mar',
    changes: [{ stepId: 'contract', status: 'done', detail: 'Ran alongside credentialing, not after it' }],
    feed: { category: 'Contracting', message: 'Contract countersigned' },
    todo: {
      text: 'Please countersign one page: Medicaid addendum',
      button: 'Sign now',
      doneFeed: { category: 'You', message: 'Medicaid addendum signed. Nothing else needed from you.' },
    },
  },
  {
    day: 6,
    date: '7 Mar',
    changes: [{ stepId: 'verify', title: 'Verification: 6 of 7 sources', detail: 'Waiting on hospital privileges letter' }],
    feed: { category: 'Verification', message: 'Follow-up sent to Riverside Hospital (automatic)' },
  },
  {
    day: 9,
    date: '10 Mar',
    changes: [
      { stepId: 'verify', status: 'done', title: 'Verification: 7 of 7 sources', detail: 'Hospital privileges letter arrived after 2 automatic follow-ups' },
      { stepId: 'clean', status: 'current', detail: 'Checking for flags' },
    ],
    feed: { category: 'Verification', message: 'Riverside Hospital confirmed privileges' },
  },
  {
    day: 10,
    date: '11 Mar',
    changes: [
      { stepId: 'clean', status: 'done', detail: 'No flags, so no committee wait' },
      { stepId: 'load', status: 'current', detail: 'Address, specialty and taxonomy being checked' },
    ],
    feed: { category: 'Credentialing', message: 'File approved by medical director (clean file)' },
  },
  {
    day: 15,
    date: '16 Mar',
    changes: [
      { stepId: 'load', status: 'done', detail: 'Data checked before go-live: address, specialty, taxonomy' },
      { stepId: 'effective', status: 'current', detail: 'Welcome letter on the day' },
    ],
    feed: { category: 'Go-live', message: 'Directory listing checked: address and specialty correct' },
  },
  {
    day: 19,
    date: '20 Mar',
    changes: [{ stepId: 'effective', status: 'done', detail: 'Welcome letter sent automatically' }],
    feed: { category: 'Network', message: 'Effective date reached. Welcome letter sent.' },
  },
];

// Same story without contracting, compressed to 11 days.
const groupEvents: TrackerEvent[] = [
  {
    day: 1,
    date: '2 Mar',
    changes: [
      { stepId: 'submitted', status: 'done', detail: 'All 10 checklist items complete on first try' },
      { stepId: 'checks', status: 'done', detail: 'Licence, NPI and exclusions confirmed' },
      { stepId: 'roster', status: 'current', detail: 'Lakeside Cardiology Group' },
      { stepId: 'verify', status: 'current', detail: 'Requests sent to 7 sources' },
    ],
    feed: { category: 'Intake', message: 'Application accepted complete. All verification requests sent today.' },
  },
  {
    day: 2,
    date: '3 Mar',
    changes: [{ stepId: 'roster', status: 'done', detail: 'Group contract already in place' }],
    feed: { category: 'Roster', message: 'Added to Lakeside Cardiology Group roster. No new contract needed.' },
  },
  {
    day: 3,
    date: '4 Mar',
    changes: [{ stepId: 'verify', title: 'Verification: 5 of 7 sources', detail: 'Licence, DEA, board certification, NPI, exclusions' }],
    feed: { category: 'Verification', message: 'Licence, DEA, board certification, NPI and exclusion checks confirmed' },
  },
  {
    day: 5,
    date: '6 Mar',
    changes: [{ stepId: 'verify', title: 'Verification: 6 of 7 sources', detail: 'Waiting on hospital privileges letter' }],
    feed: { category: 'Verification', message: 'Follow-up sent to Riverside Hospital (automatic)' },
  },
  {
    day: 7,
    date: '8 Mar',
    changes: [
      { stepId: 'verify', status: 'done', title: 'Verification: 7 of 7 sources', detail: 'Hospital privileges letter arrived after 2 automatic follow-ups' },
      { stepId: 'clean', status: 'current', detail: 'Checking for flags' },
    ],
    feed: { category: 'Verification', message: 'Riverside Hospital confirmed privileges' },
  },
  {
    day: 8,
    date: '9 Mar',
    changes: [
      { stepId: 'clean', status: 'done', detail: 'No flags, so no committee wait' },
      { stepId: 'load', status: 'current', detail: 'Address, specialty and taxonomy being checked' },
    ],
    feed: { category: 'Credentialing', message: 'File approved by medical director (clean file)' },
  },
  {
    day: 10,
    date: '11 Mar',
    changes: [
      { stepId: 'load', status: 'done', detail: 'Data checked before go-live: address, specialty, taxonomy' },
      { stepId: 'effective', status: 'current', detail: 'Welcome letter on the day' },
    ],
    feed: { category: 'Go-live', message: 'Directory listing checked: address and specialty correct' },
  },
  {
    day: 11,
    date: '12 Mar',
    changes: [{ stepId: 'effective', status: 'done', detail: 'Welcome letter sent automatically' }],
    feed: { category: 'Network', message: 'Effective date reached. Welcome letter sent.' },
  },
];

export const trackerEvents: Record<PersonaId, TrackerEvent[]> = { new: newEvents, group: groupEvents };

/** Event index shown when someone opens #/tracker directly (the deck mockup state). */
export const directOpenIndex: Record<PersonaId, number> = { new: 5, group: 5 };

export const comingUp = 'Re-confirm CAQH profile by 30 Jun · reminder set';

/* ------------------------------------------------------------------ */
/* Analyst console                                                     */
/* ------------------------------------------------------------------ */

export const stats = {
  inProgress: 312,
  moving: 287,
  exceptions: 25,
  pastTarget: 2,
};

export interface ExceptionAction {
  label: string;
  primary?: boolean;
  /** Past-tense audit text; "{p}" is replaced by the provider name. */
  audit: string;
}

export interface ExceptionItem {
  id: string;
  provider: string;
  subline: string;
  finding: string;
  daysLeft: number;
  suggested: { label: string; tone: Tone };
  confidence: 'high' | 'medium' | null;
  summary: string;
  evidence: string[];
  actions: ExceptionAction[];
}

export const exceptions: ExceptionItem[] = [
  {
    id: 'khan',
    provider: 'Dr. Sara Khan',
    subline: 'Psychiatry · new',
    finding: 'Hospital privileges letter 9 days overdue; 2 follow-ups sent',
    daysLeft: 3,
    suggested: { label: 'Call hospital', tone: 'red' },
    confidence: null,
    summary: 'Riverside Hospital has not replied after 2 automatic follow-ups (4 Mar, 9 Mar).',
    evidence: ['Request log'],
    actions: [
      { label: 'Mark called', primary: true, audit: 'You called Riverside Hospital for {p}' },
      { label: 'Extend 5 days', audit: 'You extended the target for {p} by 5 days' },
    ],
  },
  {
    id: 'mehta',
    provider: 'Dr. Arjun Mehta',
    subline: 'Cardiology · group add',
    finding: 'Work-history gap Jun to Dec 2021; explanation uploaded',
    daysLeft: 6,
    suggested: { label: 'Review', tone: 'blue' },
    confidence: 'high',
    summary: '6-month gap matches a research fellowship. Fellowship letter uploaded; dates match CAQH work history. No other flags.',
    evidence: ['Fellowship letter (PDF, p.1)', 'CAQH work history', 'State board record'],
    actions: [
      { label: 'Approve as clean', primary: true, audit: 'You approved {p} as clean (AI: high confidence)' },
      { label: 'Send to committee', audit: 'You sent {p} to committee' },
      { label: 'Ask provider', audit: 'You asked {p} for more information' },
    ],
  },
  {
    id: 'ortiz',
    provider: 'Dr. Lena Ortiz',
    subline: 'Orthopaedics · new',
    finding: 'Malpractice claim 2019 disclosed and settled',
    daysLeft: 9,
    suggested: { label: 'Committee', tone: 'amber' },
    confidence: 'medium',
    summary: 'One 2019 claim, settled, disclosed by provider. Policy requires committee review for any claim in 5 years.',
    evidence: ['Malpractice carrier letter', 'NPDB report summary'],
    actions: [
      { label: 'Send to committee', primary: true, audit: 'You sent {p} to committee (AI: medium confidence)' },
      { label: 'Ask provider', audit: 'You asked {p} for more information' },
    ],
  },
  {
    id: 'hill',
    provider: 'Hill Family Practice',
    subline: '4 providers · new',
    finding: 'Address differs: CAQH vs licence board',
    daysLeft: 11,
    suggested: { label: 'Auto-fix ready', tone: 'green' },
    confidence: 'high',
    summary: 'Licence board lists Suite 200; CAQH lists Suite 210. Practice website and claims use Suite 200.',
    evidence: ['Licence board record', 'CAQH address', 'Recent claims'],
    actions: [
      { label: 'Apply fix', primary: true, audit: 'You applied the address fix for {p} (AI: high confidence)' },
      { label: 'Ask provider', audit: 'You asked {p} to confirm their address' },
    ],
  },
];

export const defaultSelectedException = 'mehta';
