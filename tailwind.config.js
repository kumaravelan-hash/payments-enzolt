/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./client/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        display: ['Montserrat', 'sans-serif'],
        cta: ['Montserrat', 'sans-serif'],
      },
      colors: {
        enzolt: {
          black: '#000000',
          white: '#FFFFFF',
          grey: '#B0B0B0',
          border: '#333333',
        },
        vvk: {
          50: '#f4f4f5',
          100: '#e4e4e7',
          200: '#d4d4d8',
          300: '#a1a1aa',
          400: '#71717a',
          500: '#52525b',
          600: '#27272a',
          700: '#111111',
          800: '#000000',
          900: '#000000',
          950: '#000000',
        },
        gold: {
          50: '#fbf9ed',
          100: '#f5f0ce',
          200: '#ece09c',
          300: '#dfc963',
          400: '#d4b338',
          500: '#bc9827',
          600: '#9d751e',
          700: '#7d551c',
          800: '#69441e',
          900: '#5a3a1f',
        }
      }
    },
  },
  plugins: [],
}
