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
        'text-primary': '#F1F5F9',
        'text-secondary': '#94A3B8',
        'text-tertiary': '#64748B',
        'text-link': '#60A5FA',
        'text-link-hover': '#93BBFD',
        'primary': '#3B82F6',
        'accent': '#06B6D4',
        'cyan-600': '#0891B2',
        'success': '#10B981',
        'error': '#EF4444',
        'warning': '#F59E0B',
        'info': '#3B82F6',
      },
      backgroundColor: {
        'glass-light': 'rgba(255,255,255,0.04)',
        'glass-medium': 'rgba(255,255,255,0.06)',
        'glass-heavy': 'rgba(255,255,255,0.08)',
      },
      boxShadow: {
        'glow-accent': '0 0 30px rgba(6,182,212,0.15)',
        'glow-primary': '0 0 30px rgba(59,130,246,0.15)',
        'glow-success': '0 0 30px rgba(16,185,129,0.15)',
        'glow-danger': '0 0 30px rgba(239,68,68,0.15)',
      },
    },
  },
};
