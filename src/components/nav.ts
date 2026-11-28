import { ClipboardCheck, ListChecks, ShieldCheck } from 'lucide-react';

export const navItems = [
  { path: '/apply', label: 'Apply', icon: ClipboardCheck },
  { path: '/tracker', label: 'Tracker', icon: ListChecks },
  { path: '/console', label: 'Console', icon: ShieldCheck },
] as const;

export function go(path: string) {
  window.location.hash = path;
}
