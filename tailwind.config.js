/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#14213D', soft: '#46536F' },
        hivis: { DEFAULT: '#FFD60A', deep: '#E0B800' },
        page: '#F3F5F9',
        line: '#D5DBE6',
        link: '#1D4ED8',
        alert: '#A61B1B',
      },
      fontFamily: { sans: ['var(--font-archivo)', 'system-ui', 'sans-serif'] },
    },
  },
};
