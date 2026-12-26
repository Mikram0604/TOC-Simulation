/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--bg-canvas-rgb) / <alpha-value>)',
        surface: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
        elevated: 'rgb(var(--bg-elevated-rgb) / <alpha-value>)',
        muted: 'rgb(var(--bg-muted-rgb) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--text-primary-rgb) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
          muted: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
        },
        border: {
          subtle: 'rgb(var(--border-subtle-rgb) / <alpha-value>)',
          strong: 'rgb(var(--border-strong-rgb) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent-primary-rgb) / <alpha-value>)',
          hover: 'rgb(var(--accent-primary-hover-rgb) / <alpha-value>)',
          soft: 'rgb(var(--accent-primary-soft-rgb) / <alpha-value>)',
          fg: 'rgb(var(--accent-primary-fg-rgb) / <alpha-value>)',
        },
        accept: {
          DEFAULT: 'rgb(var(--status-accept-rgb) / <alpha-value>)',
          soft: 'rgb(var(--status-accept-soft-rgb) / <alpha-value>)',
        },
        reject: {
          DEFAULT: 'rgb(var(--status-reject-rgb) / <alpha-value>)',
          soft: 'rgb(var(--status-reject-soft-rgb) / <alpha-value>)',
        },
        running: {
          DEFAULT: 'rgb(var(--status-running-rgb) / <alpha-value>)',
          soft: 'rgb(var(--status-running-soft-rgb) / <alpha-value>)',
        },
        warn: {
          DEFAULT: 'rgb(var(--status-warn-rgb) / <alpha-value>)',
          soft: 'rgb(var(--status-warn-soft-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
    },
  },
  plugins: [],
};
