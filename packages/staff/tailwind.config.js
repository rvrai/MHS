/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'bg-void': '#0A0E17',
        'bg-deep': '#0F1420',
        'surface': '#1a1a2e',
        'glass-border': 'rgba(255,255,255,0.06)',
        'glass-bg': 'rgba(255,255,255,0.03)',
        white: 'rgb(var(--color-text-primary) / <alpha-value>)',
        'text-primary': 'rgb(var(--color-text-primary) / <alpha-value>)',
        'text-secondary': 'rgb(var(--color-text-secondary) / <alpha-value>)',
        'text-tertiary': '#64748B',
        'text-link': '#60A5FA',
        'text-link-hover': '#93BBFD',
        'primary': 'rgb(var(--color-primary) / <alpha-value>)',
        'primary-hover': 'rgb(var(--color-primary-hover) / <alpha-value>)',
        'secondary': 'rgb(var(--color-secondary) / <alpha-value>)',
        'accent': 'rgb(var(--color-accent) / <alpha-value>)',
        'success': 'rgb(var(--color-success) / <alpha-value>)',
        'error': 'rgb(var(--color-error) / <alpha-value>)',
        'warning': 'rgb(var(--color-warning) / <alpha-value>)',
        'pending': 'rgb(var(--color-pending) / <alpha-value>)',
        'info': 'rgb(var(--color-primary) / <alpha-value>)',
        'emerald-600': 'rgb(var(--color-success-hover) / <alpha-value>)',
      },
      backgroundColor: {
        'glass-light': 'rgba(255,255,255,0.04)',
        'glass-medium': 'rgba(255,255,255,0.06)',
        'glass-heavy': 'rgba(255,255,255,0.08)',
      },
      boxShadow: {
        'glow-primary': '0 0 30px rgba(59,130,246,0.15)',
        'glow-success': '0 0 30px rgba(16,185,129,0.15)',
        'glow-danger': '0 0 30px rgba(239,68,68,0.15)',
      },
    },
  },
};
