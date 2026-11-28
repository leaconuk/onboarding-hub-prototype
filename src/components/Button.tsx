import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'navy' | 'link';

const styles: Record<Variant, string> = {
  primary: 'bg-orange text-white hover:bg-orange-dark disabled:bg-slate-300 disabled:text-slate-600',
  secondary: 'border border-line bg-white text-ink hover:bg-page disabled:text-slate',
  navy: 'bg-navy text-white hover:bg-deep',
  link: 'text-navy underline-offset-4 hover:underline px-2',
};

export function Button({
  variant = 'primary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-btn px-4 text-sm font-bold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed md:min-h-10 ${styles[variant]} ${className}`}
      {...rest}
    />
  );
}
