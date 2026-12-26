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
        display: ['Zalando Sans Expanded', 'Montserrat', 'sans-serif'],
        cta: ['Manrope', 'Montserrat', 'sans-serif'],
      },
      colors: {
        enzolt: {
          lime: '#B9FF00',
          green: '#B9F004',
          black: '#000000',
          white: '#FFFFFF',
          grey: '#B0B0B0',
          border: '#333333',
        },
        vvk: {
          50: '#141a00',
          100: '#1f2900',
          200: '#333333',
          300: '#B9F004',
          400: '#B9FF00',
          500: '#B9FF00',
          600: '#B9F004',
          700: '#B9FF00',
          800: '#9ee000',
          900: '#FFFFFF',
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
