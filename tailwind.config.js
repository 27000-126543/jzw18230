/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        navy: {
          50: '#E8EDF5',
          100: '#D0D9EB',
          200: '#A1B3D7',
          300: '#728DC3',
          400: '#4367AF',
          500: '#2A4A7F',
          600: '#1B2A4A',
          700: '#15213A',
          800: '#101828',
          900: '#0B1018',
        },
        amber: {
          400: '#D4A574',
          500: '#C8956C',
          600: '#B07D54',
        },
        jade: {
          50: '#E6F5F2',
          100: '#C0E8DF',
          400: '#3DB89E',
          500: '#2D9B83',
          600: '#237A68',
        },
        coral: {
          50: '#FDF0EF',
          100: '#FAD7D4',
          400: '#E87373',
          500: '#E05252',
          600: '#C43A3A',
        },
        surface: {
          50: '#F7F8FA',
          100: '#EEF0F4',
          200: '#DDE1E8',
        },
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'Georgia', 'serif'],
        sans: ['Noto Sans SC', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 8px rgba(27, 42, 74, 0.06)',
        cardHover: '0 8px 24px rgba(27, 42, 74, 0.12)',
        navy: '0 4px 16px rgba(27, 42, 74, 0.15)',
      },
    },
  },
  plugins: [],
};
