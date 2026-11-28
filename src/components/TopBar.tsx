import { navItems } from './nav';

export function PrototypeLabel({ className = '' }: { className?: string }) {
  return (
    <span className={`whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/85 ring-1 ring-white/20 ${className}`}>
      Prototype · fictional data
    </span>
  );
}

export function TopBar({ route, subLabel, context }: { route: string; subLabel: string; context: string }) {
  return (
    <header className="sticky top-0 z-30 bg-deep text-white">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center gap-3 px-4 md:px-6">
        <a href="#/" className="flex h-11 min-w-0 items-center gap-3" aria-label="Onboarding Hub home">
          <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-orange text-base font-extrabold">O</span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[15px] font-bold">Onboarding Hub</span>
            <span className="truncate text-xs text-white/65">{subLabel}</span>
          </span>
        </a>
        <nav aria-label="Main" className="ml-6 hidden items-center gap-1 md:flex">
          {navItems.map((n) => {
            const active = route === n.path;
            return (
              <a
                key={n.path}
                href={`#${n.path}`}
                aria-current={active ? 'page' : undefined}
                className={`rounded-btn px-3 py-2 text-[13px] font-semibold transition-colors duration-150 ${
                  active ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                {n.label}
              </a>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <span className="hidden text-[13px] text-white/75 lg:inline">{context}</span>
          <PrototypeLabel />
        </div>
      </div>
    </header>
  );
}
