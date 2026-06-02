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
        primary: { DEFAULT: '#3B82F6', hover: '#2563EB' },
        secondary: '#8B5CF6',
        accent: { DEFAULT: '#06B6D4', warm: '#F59E0B' },
        success: '#10B981',
        error: '#EF4444',
        warning: '#F59E0B',
        'text-primary': '#F1F5F9',
        'text-secondary': '#94A3B8',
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
        'org-lead': '#8B5CF6',
        'org-onboarded': '#10B981',
        'org-paused': '#F59E0B',
        'org-archived': '#6B7280',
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
