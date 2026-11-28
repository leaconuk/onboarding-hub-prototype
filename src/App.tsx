import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';
import { consoleContext, groupOfficeContext, officeContext, type PersonaId } from './data/mock';
import { initialTracker, type TrackerState } from './state/tracker';
import Landing from './pages/Landing';
import Apply from './pages/Apply';
import Tracker from './pages/Tracker';
import Console from './pages/Console';

function readRoute() {
  const r = window.location.hash.replace(/^#/, '') || '/';
  return ['/', '/apply', '/tracker', '/console'].includes(r) ? r : '/';
}

function useHashRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onChange = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

const subLabels: Record<string, string> = {
  '/': 'Clickable prototype',
  '/apply': 'Smart application',
  '/tracker': 'Onboarding tracker',
  '/console': 'Credentialing operations',
};

export interface AppState {
  persona: PersonaId;
  setPersona: (p: PersonaId) => void;
  tracker: TrackerState;
  setTracker: (t: TrackerState) => void;
  showToast: (msg: string) => void;
}

export default function App() {
  const route = useHashRoute();
  const [persona, setPersona] = useState<PersonaId>('new');
  const [tracker, setTracker] = useState<TrackerState>(initialTracker);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<number>();

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const state: AppState = { persona, setPersona, tracker, setTracker, showToast };
  const context = route === '/console' ? consoleContext : persona === 'group' ? groupOfficeContext : officeContext;

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-2">
        Skip to content
      </a>
      <TopBar route={route} subLabel={subLabels[route]} context={context} />
      <main id="main" key={route} className="mx-auto max-w-7xl animate-page px-4 pb-28 pt-5 md:px-6 md:pb-12 md:pt-8">
        {route === '/' && <Landing {...state} />}
        {route === '/apply' && <Apply {...state} />}
        {route === '/tracker' && <Tracker {...state} />}
        {route === '/console' && <Console {...state} />}
      </main>
      <BottomNav route={route} />
      <Toast message={toast} />
    </div>
  );
}
