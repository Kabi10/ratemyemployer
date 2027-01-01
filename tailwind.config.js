const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Set for light and dark in src/app/globals.css
      colors: {
        ink: { DEFAULT: token('ink'), soft: token('ink-soft') },
        surface: token('surface'),
        line: token('line'),
        link: token('link'),
        alert: token('alert'),
      },
      fontFamily: { sans: ['var(--font-inter)', 'system-ui', 'sans-serif'] },
    },
  },
};
