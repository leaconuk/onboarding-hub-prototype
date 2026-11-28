import { CheckCircle2 } from 'lucide-react';

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 top-[72px] z-50 mx-auto flex max-w-md animate-fade items-center gap-3 rounded-card bg-deep px-4 py-3 text-sm font-semibold text-white shadow-lg md:top-auto md:bottom-8"
    >
      <CheckCircle2 className="h-5 w-5 shrink-0 text-green-bg" aria-hidden />
      {message}
    </div>
  );
}
