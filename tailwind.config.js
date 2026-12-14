/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        muted: 'var(--bg-muted)',
        ink: {
          DEFAULT: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
        accent: {
          DEFAULT: 'var(--accent-primary)',
          hover: 'var(--accent-primary-hover)',
          soft: 'var(--accent-primary-soft)',
          fg: 'var(--accent-primary-fg)',
        },
        accept: {
          DEFAULT: 'var(--status-accept)',
          soft: 'var(--status-accept-soft)',
        },
        reject: {
          DEFAULT: 'var(--status-reject)',
          soft: 'var(--status-reject-soft)',
        },
        running: {
          DEFAULT: 'var(--status-running)',
          soft: 'var(--status-running-soft)',
        },
        warn: {
          DEFAULT: 'var(--status-warn)',
          soft: 'var(--status-warn-soft)',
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
