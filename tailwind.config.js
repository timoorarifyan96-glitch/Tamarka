import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Primary: dark green
        pine: {
          50: '#eef7f3',
          100: '#d7ebe2',
          200: '#aed7c4',
          300: '#7dbca2',
          400: '#4d9a7e',
          500: '#2c7c62',
          600: '#0d5c46',
          700: '#0a4a39',
          800: '#073a2d',
          900: '#052a21',
        },
        // Accent: orange
        amberish: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#fedaa8',
          300: '#fcbf70',
          400: '#f89c37',
          500: '#f5830f',
          600: '#e0640a',
          700: '#b9480c',
          800: '#933a11',
          900: '#783212',
        },
        sand: {
          50: '#f7f6f2',
          100: '#efede5',
          200: '#dedbcd',
        },
        ink: '#1c2b26',
      },
    },
  },
  plugins: [],
} satisfies Config;
