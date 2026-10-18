/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../shared/src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'bg-void': '#0A0E17',
        'bg-deep': '#0F1420',
        'bg-surface': '#151B28',
        // Short-form aliases so `bg-void` / `bg-deep` / `bg-surface` resolve
        // (code uses the short form; the `bg-*` keys above generate `bg-bg-*`).
        void: '#0A0E17',
        deep: '#0F1420',
        surface: '#151B28',
        primary: {
          DEFAULT: 'rgb(var(--color-primary) / <alpha-value>)',
          hover: 'rgb(var(--color-primary-hover) / <alpha-value>)',
          muted: 'var(--color-primary-muted)',
        },
        secondary: 'rgb(var(--color-secondary) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)',
          warm: 'rgb(var(--color-warning) / <alpha-value>)',
        },
        success: 'rgb(var(--color-success) / <alpha-value>)',
        error: 'rgb(var(--color-error) / <alpha-value>)',
        warning: 'rgb(var(--color-warning) / <alpha-value>)',
        pending: 'rgb(var(--color-pending) / <alpha-value>)',
        white: 'rgb(var(--color-text-primary) / <alpha-value>)',
        'text-primary': 'rgb(var(--color-text-primary) / <alpha-value>)',
        'text-secondary': 'rgb(var(--color-text-secondary) / <alpha-value>)',
        'text-tertiary': '#64748B',
        'text-link': '#60A5FA',
        'text-link-hover': '#93BBFD',
        glass: {
          light: 'rgba(21, 27, 40, 0.55)',
          medium: 'rgba(28, 35, 51, 0.65)',
          heavy: 'rgba(34, 43, 61, 0.80)',
          border: 'rgba(255, 255, 255, 0.06)',
          'border-hover': 'rgba(255, 255, 255, 0.12)',
        },
        'org-lead': 'rgb(var(--color-secondary) / <alpha-value>)',
        'org-onboarded': 'rgb(var(--color-success) / <alpha-value>)',
        'org-paused': 'rgb(var(--color-warning) / <alpha-value>)',
        'org-archived': 'rgb(var(--color-pending) / <alpha-value>)',
      },
      backdropBlur: {
        'glass-sm': '8px',
        'glass-md': '12px',
        'glass-lg': '16px',
      },
      boxShadow: {
        'glass-md': '0 4px 8px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.05)',
        'glass-xl': '0 16px 48px rgba(0,0,0,0.6), 0 0 2px rgba(255,255,255,0.1)',
        'glow-primary': '0 0 16px rgba(59, 130, 246, 0.3)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
