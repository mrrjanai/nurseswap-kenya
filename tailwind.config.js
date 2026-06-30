/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Deep, trustworthy green — primary brand color
        forest: {
          50: '#F2F8F5',
          100: '#E1F0E7',
          200: '#BFE0CC',
          300: '#92CAA9',
          400: '#5CAB81',
          500: '#358A60',
          600: '#226B49', // primary
          700: '#1C543A',
          800: '#17422F',
          900: '#123727',
        },
        sand: {
          50: '#FBFAF7',
          100: '#F5F2EA',
        },
        amber: {
          500: '#D9A441',
          600: '#B9842A',
        },
      },
      fontFamily: {
        display: ['"Manrope"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.875rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(18, 55, 39, 0.06), 0 8px 24px -12px rgba(18, 55, 39, 0.12)',
      },
    },
  },
  plugins: [],
}
