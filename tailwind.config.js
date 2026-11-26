/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#08090D',
          secondary: '#10121A',
          card: '#151823',
          elevated: '#1B2030',
        },
        accent: {
          primary: '#8B5CF6',
          secondary: '#06B6D4',
          highlight: '#C4B5FD',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#A1A1AA',
        },
        border: {
          subtle: '#272A3A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(139, 92, 246, 0.25)',
        'glow-cyan': '0 0 30px rgba(6, 182, 212, 0.2)',
        luxury: '0 20px 50px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};
