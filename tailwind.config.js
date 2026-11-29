/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        chilli: { DEFAULT: '#C62828', dark: '#8E0000' },
      },
    },
  },
  plugins: [],
};
