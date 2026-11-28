import { navItems } from './nav';

export function BottomNav({ route }: { route: string }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-3">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = route === path;
          return (
            <a
              key={path}
              href={`#${path}`}
              aria-current={active ? 'page' : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-bold ${active ? 'text-navy' : 'text-slate'}`}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
              <span className={`h-0.5 w-6 rounded-full ${active ? 'bg-navy' : 'bg-transparent'}`} />
            </a>
          );
        })}
      </div>
    </nav>
  );
}
