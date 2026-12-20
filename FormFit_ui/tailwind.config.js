/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366F1',
          dark: '#4F46E5',
          light: '#EDE9FE',
        },
        surface: {
          light: '#F8F9FF',
          dark: '#0F172A',
        },
        pastel: {
          lavender: '#EDE9FE',
          ice: '#E0F2FE',
          mint: '#DCFCE7',
          peach: '#FFEDD5',
          pink: '#FCE7F3',
        },
        success: '#16A34A',
        danger: '#DC2626',
      },
      fontFamily: {
        sans: [
          'Inter',
          'Noto Sans Devanagari',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        heading: [
          '"Plus Jakarta Sans"',
          'Inter',
          'Noto Sans Devanagari',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
