import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        surface2: 'rgb(var(--c-surface2) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        wine: 'rgb(var(--c-wine) / <alpha-value>)',
        gold: 'rgb(var(--c-gold) / <alpha-value>)',
        rose: 'rgb(var(--c-rose) / <alpha-value>)',
        plum: 'rgb(var(--c-plum) / <alpha-value>)',
        blush: 'rgb(var(--c-blush) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'ui-serif', 'serif'],
        sans: ['Jost', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { widest2: '0.28em' },
      opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, String(i / 100)])),
      boxShadow: {
        soft: '0 1px 2px rgba(42,33,29,0.04), 0 18px 40px -24px rgba(42,33,29,0.28)',
        lift: '0 2px 4px rgba(42,33,29,0.05), 0 32px 60px -32px rgba(42,33,29,0.38)',
        glow: '0 0 0 1px rgb(var(--c-gold) / 0.35), 0 20px 50px -30px rgb(var(--c-gold) / 0.5)',
      },
      borderRadius: { xl2: '1.35rem', xl3: '1.75rem' },
      transitionTimingFunction: { silk: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        breathe: {
          '0%,100%': { opacity: '0.55', transform: 'scale(1)' },
          '50%': { opacity: '0.9', transform: 'scale(1.04)' },
        },
        drift: {
          '0%,100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-10px,0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fadeIn 0.6s ease both',
        'scale-in': 'scaleIn 0.35s cubic-bezier(0.22,1,0.36,1) both',
        breathe: 'breathe 9s ease-in-out infinite',
        drift: 'drift 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
