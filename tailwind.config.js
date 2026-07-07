/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ops: {
          bg: '#0f172a',
          panel: '#1e293b',
          border: '#334155',
          accent: '#38bdf8',
          critical: '#ef4444',
          elevated: '#f59e0b',
          normal: '#22c55e',
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
