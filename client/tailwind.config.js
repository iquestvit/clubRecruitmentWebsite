/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand red sampled from the Innovators Quest logo.
        brand: {
          DEFAULT: '#FC073E',
          deep: '#C90531', // pressed / hover
          soft: '#FFE4EA', // tint for badges / selected states
        },
        spark: '#FFC21F', // the lightbulb "idea" accent - used sparingly
        ink: {
          DEFAULT: '#17110F',
          soft: '#6B625E',
          faint: '#A79E99',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          page: '#F4F5F7',
        },
        line: '#E6E4E1',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto',
          '"Helvetica Neue"', 'Arial', 'sans-serif',
        ],
      },
      borderRadius: {
        card: '14px',
      },
      boxShadow: {
        // Hard-offset "sticker" shadow echoing the logo's outlined look.
        sticker: '3px 3px 0 #17110F',
        'sticker-sm': '2px 2px 0 #17110F',
      },
      maxWidth: {
        content: '1120px',
      },
    },
  },
  plugins: [],
}
