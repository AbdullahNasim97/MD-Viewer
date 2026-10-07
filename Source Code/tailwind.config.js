/** @type {import('tailwindcss').Config} */
export default {
  // dark: follows the app theme (.dark on <html>), except inside a document
  // "paper" that sets its own theme: .paper-light forces light styles and
  // .paper-dark forces dark styles, whatever the app theme is.
  darkMode: ['variant', ['&:is(.dark *):not(.paper-light, .paper-light *)', '&:is(.paper-dark, .paper-dark *)']],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sepia: {
          50: '#faf8f5',
          100: '#f4efe6',
          200: '#e8ddcc',
          300: '#dac7ac',
          800: '#433422',
          900: '#2b2114',
          950: '#19130b',
        }
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '100%',
          }
        }
      }
    },
  },
  plugins: [],
}
