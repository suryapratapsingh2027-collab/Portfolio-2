/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { poppins: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        grey: { 800: '#18141c', 900: '#120f16' },
        yellow: { 400: '#FEDE00' },
      },
      keyframes: {
        wave: {
          '0%, 60%, 100%': { transform: 'rotate(0deg)' },
          '10%, 30%': { transform: 'rotate(14deg)' },
          '20%': { transform: 'rotate(-8deg)' },
          '40%': { transform: 'rotate(-4deg)' },
          '50%': { transform: 'rotate(10deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0,0) rotate(-28deg)' },
          '50%': { transform: 'translate(2%, -2%) rotate(-24deg)' },
        },
      },
      animation: {
        wave: 'wave 2.2s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        drift: 'drift 18s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
