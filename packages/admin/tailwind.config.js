/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../shared/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#0a0a0f',
        deep: '#13131f',
        surface: '#1a1a2e',
        'glass-border': 'rgba(255,255,255,0.06)',
        'glass-bg': 'rgba(255,255,255,0.03)',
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