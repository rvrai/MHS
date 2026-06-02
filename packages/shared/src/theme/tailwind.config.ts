import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

/**
 * MHS Tailwind Configuration
 * Dark glassmorphic design system based on docs/DESIGN.md tokens.
 * Dark-only theme — no light mode per AI system rules.
 */
const config: Config = {
  content: [
    '../../packages/shared/src/**/*.{js,jsx,ts,tsx}',
    '../../packages/super-admin/src/**/*.{js,jsx,ts,tsx}',
    '../../packages/admin/src/**/*.{js,jsx,ts,tsx}',
    '../../packages/staff/src/**/*.{js,jsx,ts,tsx}',
    '../../packages/customer/src/**/*.{js,jsx,ts,tsx}',
  ],
  darkMode: 'class', // Always dark — class always present on <html>
  theme: {
    extend: {
      // === Core Surfaces (Dark Base) ===
      colors: {
        'bg-void': '#0A0E17',
        'bg-deep': '#0F1420',
        'bg-surface': '#151B28',
        'bg-elevated': '#1C2333',
        'bg-overlay': '#222B3D',

        // === Brand & Accent ===
        primary: {
          DEFAULT: '#3B82F6',
          hover: '#2563EB',
          muted: 'rgba(59, 130, 246, 0.15)',
        },
        secondary: {
          DEFAULT: '#8B5CF6',
        },
        accent: {
          DEFAULT: '#06B6D4',
          warm: '#F59E0B',
        },

        // === Semantic ===
        success: {
          DEFAULT: '#10B981',
          muted: 'rgba(16, 185, 129, 0.15)',
        },
        error: {
          DEFAULT: '#EF4444',
          muted: 'rgba(239, 68, 68, 0.15)',
        },
        warning: {
          DEFAULT: '#F59E0B',
          muted: 'rgba(245, 158, 11, 0.15)',
        },
        info: {
          DEFAULT: '#3B82F6',
          muted: 'rgba(59, 130, 246, 0.15)',
        },

        // === Text ===
        text: {
          primary: '#F1F5F9',
          secondary: '#94A3B8',
          tertiary: '#64748B',
          link: '#60A5FA',
          'link-hover': '#93BBFD',
        },

        // === Patient Alert Colors ===
        alert: {
          critical: '#EF4444',
          high: '#F97316',
          medium: '#F59E0B',
          low: '#06B6D4',
        },

        // === Glass Surfaces ===
        glass: {
          light: 'rgba(21, 27, 40, 0.55)',
          medium: 'rgba(28, 35, 51, 0.65)',
          heavy: 'rgba(34, 43, 61, 0.80)',
          border: 'rgba(255, 255, 255, 0.06)',
          'border-hover': 'rgba(255, 255, 255, 0.12)',
        },

        // === Organization Status Colors ===
        'org-lead': '#8B5CF6',
        'org-onboarded': '#10B981',
        'org-paused': '#F59E0B',
        'org-archived': '#6B7280',
      },

      // === Typography ===
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Cascadia Code', 'monospace'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1.5' }],
        'sm': ['0.875rem', { lineHeight: '1.5' }],
        'base': ['1rem', { lineHeight: '1.6' }],
        'lg': ['1.125rem', { lineHeight: '1.6' }],
        'xl': ['1.25rem', { lineHeight: '1.5' }],
        '2xl': ['1.5rem', { lineHeight: '1.4' }],
        '3xl': ['1.875rem', { lineHeight: '1.3' }],
        '4xl': ['2.25rem', { lineHeight: '1.2' }],
        '5xl': ['3rem', { lineHeight: '1.1' }],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
      },

      // === Border Radius ===
      borderRadius: {
        'sm': '0.25rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.5rem',
      },

      // === Shadows (Glassmorphic) ===
      boxShadow: {
        'glass-sm': '0 1px 2px rgba(0,0,0,0.3)',
        'glass-md': '0 4px 8px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.05)',
        'glass-lg': '0 8px 24px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.08)',
        'glass-xl': '0 16px 48px rgba(0,0,0,0.6), 0 0 2px rgba(255,255,255,0.1)',
        'glow-primary': '0 0 16px rgba(59, 130, 246, 0.3)',
        'glow-error': '0 0 16px rgba(239, 68, 68, 0.3)',
        'inner-glass': 'inset 0 1px 0 rgba(255,255,255,0.06)',
      },

      // === Backdrop Blur ===
      backdropBlur: {
        'glass-sm': '8px',
        'glass-md': '12px',
        'glass-lg': '16px',
        'glass-xl': '24px',
      },

      // === Animations ===
      animation: {
        'fade-in': 'fadeIn 200ms ease',
        'slide-up': 'slideUp 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'modal-in': 'modalIn 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'toast-in': 'toastIn 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer': 'shimmer 1.5s ease-in-out infinite',
        'pulse': 'pulse 2s ease-in-out infinite',
        'spin': 'spin 0.8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(10px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        toastIn: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        pulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(1.2)' },
        },
        spin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    plugin(function ({ addComponents }) {
      addComponents({
        // Glass card component
        '.glass-card': {
          background: 'rgba(21, 27, 40, 0.55)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: '0.75rem',
          boxShadow: '0 4px 8px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.06)',
        },
        '.glass-card-interactive': {
          background: 'rgba(28, 35, 51, 0.65)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: '0.75rem',
          boxShadow: '0 4px 8px rgba(0,0,0,0.4), 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.06)',
          transition: 'all 200ms ease',
          cursor: 'pointer',
          '&:hover': {
            borderColor: 'rgba(255, 255, 255, 0.12)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5), 0 0 1px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
            transform: 'translateY(-2px)',
          },
        },
      });
    }),
  ],
};

export default config;
