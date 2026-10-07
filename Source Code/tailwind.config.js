/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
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
