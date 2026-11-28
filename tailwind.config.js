/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        deep: '#0F2A4A',
        navy: '#1D4E89',
        orange: { DEFAULT: '#C2410C', dark: '#9A3412' },
        green: { DEFAULT: '#16A34A', text: '#15803D', bg: '#DCFCE7', ink: '#166534' },
        amber: { bg: '#FEF3C7', text: '#92400E' },
        red: { bg: '#FEE2E2', text: '#991B1B' },
        blue: { bg: '#DBEAFE', text: '#1E40AF' },
        ink: '#0F172A',
        slate: '#64748B',
        line: '#E2E8F0',
        page: '#F8FAFC',
      },
      borderRadius: { card: '14px', btn: '10px' },
      keyframes: {
        fade: { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'none' } },
        fadeonly: { from: { opacity: '0' }, to: { opacity: '1' } },
        pop: { '0%': { transform: 'scale(0.6)' }, '60%': { transform: 'scale(1.15)' }, '100%': { transform: 'scale(1)' } },
        sheet: { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        spin: { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        fade: 'fade 220ms ease-out both',
        page: 'fadeonly 200ms ease-out',
        pop: 'pop 250ms ease-out both',
        sheet: 'sheet 220ms ease-out both',
        spin: 'spin 800ms linear infinite',
      },
    },
  },
  plugins: [],
};
