/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        espresso: '#2C2A26',
        'espresso-soft': '#3A3630',
        linen: '#F0ECE4',
        parchment: '#F7F5F0',
        ink: '#2C2A26',
        walnut: '#8A7D6B',
        'walnut-deep': '#6B5F4F',
        brass: '#A8875A',
        'brass-bright': '#C2A06A',
        sage: '#8B968A',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Iowan Old Style', 'Georgia', 'serif'],
        body: ['Jost', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['Jost', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      maxWidth: {
        site: '1280px',
      },
      padding: {
        edge: 'clamp(1.5rem, 5vw, 4rem)',
      },
      spacing: {
        section: 'clamp(5rem, 12vw, 9rem)',
      },
      borderColor: {
        line: 'rgba(44, 42, 38, 0.14)',
        'line-dark': 'rgba(247, 245, 240, 0.16)',
      },
      keyframes: {
        floatIn: {
          '0%': { opacity: '0', transform: 'translate(-50%, 16px)' },
          '100%': { opacity: '1', transform: 'translate(-50%, 0)' },
        },
      },
      animation: {
        floatIn: 'floatIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
