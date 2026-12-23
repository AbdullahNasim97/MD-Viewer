const shade = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const NEUTRALS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
/** One accent, an ink blue. It replaces Tailwind's brighter blue everywhere. */
const INK = {
  50: '#eef3f8', 100: '#dce6f1', 200: '#bbcde2', 300: '#94b2d3', 400: '#6c93bf', 500: '#44719f',
  600: '#2c5784', 700: '#23476d', 800: '#1d3a59', 900: '#19314a', 950: '#112133',
};

/** @type {import('tailwindcss').Config} */
export default {
  // dark: follows the app theme (.dark on <html>), except inside a document
  // "paper" that sets its own theme: .paper-light forces light styles and
  // .paper-dark forces dark styles, whatever the app theme is.
  darkMode: ['variant', ['&:is(.dark *):not(.paper-light, .paper-light *)', '&:is(.paper-dark, .paper-dark *)']],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Set in styles/palette.css, so each theme (including sepia) can change them
        white: shade('white'),
        neutral: Object.fromEntries(NEUTRALS.map((n) => [n, shade(`neutral-${n}`)])),
        blue: INK,
        // Window surfaces: these follow the theme without a dark: variant
        chrome: shade('chrome'),
        panel: shade('panel'),
        desk: shade('desk'),
        edge: shade('edge'),
        ink: shade('ink'),
        accent: shade('accent'),
        // Dark-theme surfaces, from back to front
        canvas: '#161617',
        surface: '#202022',
        raised: '#28282a',
        hover: '#323235',
        line: '#3a3a3e',
        // Secondary text that meets WCAG AA on every surface, in each theme
        muted: 'var(--text-muted)',
      },
      fontFamily: {
        sans: ['"Segoe UI Variable Text"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        serif: ['Cambria', '"Source Serif 4"', 'Georgia', '"Times New Roman"', 'serif'],
        // Computer Modern as shipped with KaTeX: the face LaTeX documents are set in
        latex: ['KaTeX_Main', '"Latin Modern Roman"', 'Cambria', 'serif'],
      },
      fontSize: { '2xs': ['11px', '15px'] },
      spacing: { 8.5: '2.125rem', 9.5: '2.375rem' },
      borderRadius: { xs: '2px' },
      boxShadow: { xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)', page: '0 0 0 1px rgb(0 0 0 / 0.08), 0 2px 8px rgb(0 0 0 / 0.10)' },
      backdropBlur: { xs: '0' },
      borderWidth: { 3: '3px' },
    },
  },
  plugins: [
    ({ addUtilities }) =>
      addUtilities({
        '.scrollbar-none': { 'scrollbar-width': 'none', '&::-webkit-scrollbar': { display: 'none' } },
      }),
  ],
};
