/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sacred: {
          cream: '#FCF9F4',
          sand: '#F5EFE6',
          border: '#E9DFD1',
          maroon: '#6E1D1D',
          crimson: '#8B2626',
          saffron: '#EA580C',
          marigold: '#F59E0B',
          gold: '#C58B2B',
          ink: '#1F1815',
          muted: '#6E6259',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Cinzel"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(62, 39, 18, 0.05), 0 4px 16px rgba(62, 39, 18, 0.04)',
        drawer: '-12px 0 36px rgba(31, 24, 21, 0.14)',
      },
    },
  },
  plugins: [],
};
