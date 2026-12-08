/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx,js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF6B35',
          50: '#FFF3EE',
          100: '#FFE4D5',
          200: '#FFC4A8',
          300: '#FFA07A',
          400: '#FF7C4D',
          500: '#FF6B35',
          600: '#E5521D',
          700: '#BF3E10',
          800: '#962E0A',
          900: '#6E1F04',
        },
        secondary: {
          DEFAULT: '#4ECDC4',
          50: '#EDFAF9',
          100: '#D5F4F2',
          200: '#A8E9E5',
          300: '#7ADDD8',
          400: '#4ECDC4',
          500: '#35BAB1',
          600: '#2A9690',
          700: '#1F706C',
          800: '#154B47',
          900: '#0A2523',
        },
        accent: {
          yellow: '#FFD166',
          purple: '#9B5DE5',
          pink: '#F72585',
          green: '#06D6A0',
        },
      },
      fontFamily: {
        kid: ['Nunito', 'Comic Sans MS', 'cursive'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'star-pop': 'starPop 0.5s ease-out forwards',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-5deg)' },
          '50%': { transform: 'rotate(5deg)' },
        },
        starPop: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '70%': { transform: 'scale(1.3)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
