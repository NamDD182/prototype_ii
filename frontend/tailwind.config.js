/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c1a16',
        'ink-soft': '#16130e',
        paper: '#f4f1ea',
        muted: '#8a857c',
        'muted-2': '#56524a',
        'muted-3': '#3c3933',
        sand: '#26231f',
        'sand-2': '#39352f',
        warn: '#9a3b22',
      },
      fontFamily: {
        mono: ["'American Typewriter'", "'Courier Prime'", "'Courier New'", 'monospace'],
      },
      keyframes: {
        'pii-slide': { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        'pii-fade': { from: { opacity: '0' }, to: { opacity: '1' } },
        'pii-rise': { from: { opacity: '0', transform: 'translateY(14px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        shimmer: { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(200%)' } },
      },
      animation: {
        'pii-slide': 'pii-slide .34s cubic-bezier(.22,.61,.36,1)',
        'pii-fade': 'pii-fade .3s ease',
        'pii-rise': 'pii-rise .4s ease',
      },
    },
  },
  plugins: [],
};
