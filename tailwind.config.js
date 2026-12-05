/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brandPink: {
          DEFAULT: '#E83B79',
          50: '#FCEAF1',
          100: '#FAD5E3',
          200: '#F5ABC7',
          300: '#F081AB',
          400: '#EB578F',
          500: '#E83B79', // Primary Brand Pink
          600: '#D42666',
          700: '#B01850',
          800: '#8A0E3C',
          900: '#650629',
        },
        brandBlack: {
          DEFAULT: '#151515',
          light: '#1F1F1F',
          card: '#1A1A1A',
          border: '#2A2A2A',
        },
        brandDark: '#151515',
        brandLightPink: '#FCEAF1',
        brandWhite: '#FFFFFF',
        brandText: '#333333',
        brandMuted: '#777777',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        accent: ['Cormorant Garamond', 'serif'],
      },
      boxShadow: {
        'pink-soft': '0 10px 30px -5px rgba(239, 52, 120, 0.15)',
        'pink-glow': '0 0 25px rgba(239, 52, 120, 0.35)',
      }
    },
  },
  plugins: [],
};
