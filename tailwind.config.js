/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        hospital: {
          bg: '#FAF7F2',
          surface: '#FFFFFF',
          charcoal: '#1C1917',
          'charcoal-dark': '#12100E',
          'charcoal-light': '#2E2A27',
          terracotta: '#B8643C',
          'terracotta-dark': '#9A4F2C',
          'terracotta-light': '#D4805A',
          body: '#2A2A2E',
          muted: '#6B6A72',
          border: '#E7E3DC',
        },
        dark: {
          bg: '#181716',
          surface: '#22201E',
          text: '#EDEBE6',
          muted: '#9BA3AF',
          accent: '#D9885F',
          border: 'rgba(237, 235, 230, 0.1)',
        },
        terracotta: {
          50: '#FBF5F2',
          100: '#F5E8E2',
          200: '#EBD2C5',
          300: '#DEB5A0',
          400: '#CB9075',
          500: '#B8643C',
          600: '#A45430',
          700: '#8A4225',
          800: '#71351E',
          900: '#5D2D1B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        telugu: ['"Noto Serif Telugu"', '"Noto Sans Telugu"', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -2px rgba(28, 25, 23, 0.04), 0 1px 4px -1px rgba(28, 25, 23, 0.02)',
        'soft': '0 10px 30px -10px rgba(28, 25, 23, 0.06), 0 2px 8px -2px rgba(28, 25, 23, 0.03)',
        'soft-lg': '0 20px 40px -15px rgba(28, 25, 23, 0.08), 0 4px 12px -2px rgba(28, 25, 23, 0.04)',
        'soft-hover': '0 24px 48px -12px rgba(28, 25, 23, 0.12), 0 8px 16px -4px rgba(184, 100, 60, 0.08)',
      },
      borderRadius: {
        'lg': '0.625rem',
        'xl': '0.875rem',
        '2xl': '1rem',
      }
    },
  },
  plugins: [],
}
