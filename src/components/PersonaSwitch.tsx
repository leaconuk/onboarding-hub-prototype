import type { PersonaId } from '../data/mock';

const options: { id: PersonaId; label: string }[] = [
  { id: 'new', label: 'New practice' },
  { id: 'group', label: 'Joining a group' },
];

export function PersonaSwitch({ value, onChange }: { value: PersonaId; onChange: (p: PersonaId) => void }) {
  return (
    <div role="radiogroup" aria-label="Scenario" className="inline-flex rounded-btn border border-line bg-page p-1">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={`min-h-11 rounded-[8px] px-3 text-[13px] font-bold transition-colors duration-150 md:min-h-9 ${
              active ? 'bg-white text-ink shadow-sm ring-1 ring-line' : 'text-slate hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
