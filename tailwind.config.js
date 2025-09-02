/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      extend: {
        colors: {
          primary: "#2FB95D",
          secondary: "#9FAFA4",
        },
      },
    },
  },
  plugins: [],
};
