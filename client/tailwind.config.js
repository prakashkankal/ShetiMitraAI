/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#246B3C',
        'primary-dark': '#1D5730',
        'primary-light': '#EEF5EF',
        forest: '#246B3C',
        leaf: '#246B3C',
        canvas: '#F8FBF8',
        ink: '#26352B',
        muted: '#55685C',
        line: '#DCE6DE',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'Nirmala UI', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        control: '12px',
      },
      boxShadow: {
        soft: '0 4px 20px rgba(36, 107, 60, 0.06)',
      },
    },
  },
  plugins: [],
}
