const shade = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const NEUTRALS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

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
        // Set in styles/palette.css, so the sepia theme can warm them
        white: shade('white'),
        neutral: Object.fromEntries(NEUTRALS.map((n) => [n, shade(`neutral-${n}`)])),
        // Dark-theme surfaces, from back to front
        canvas: '#0d0f13',
        surface: '#12151b',
        raised: '#181b22',
        hover: '#232834',
        line: '#262c3a',
        // Secondary text that meets WCAG AA on every surface, in each theme
        muted: 'var(--text-muted)',
      },
      fontSize: { '2xs': ['11px', '15px'] },
      spacing: { 8.5: '2.125rem', 9.5: '2.375rem' },
      borderRadius: { xs: '2px' },
      boxShadow: { xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)' },
      backdropBlur: { xs: '2px' },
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
