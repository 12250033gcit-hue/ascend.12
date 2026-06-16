/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Warm Paper palette
        primary:          '#1a1714',
        'primary-dark':   '#0e0c0a',
        'primary-light':  'rgba(26,23,20,0.08)',
        secondary:        '#5c5349',
        'secondary-dark': '#4a4139',
        accent:           '#9e9089',
        'accent-warm':    '#bab3a8',
        'text-primary':   '#1a1714',
        'text-secondary': '#bab3a8',
        background:       '#f7f4ef',
        surface:          '#ffffff',
        border:           '#e8e3dc',
        'border-input':   '#d6cfc6',
      },
      fontFamily: {
        sans: ['Poppins', 'Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        card:       '0 1px 8px rgba(26,23,20,0.06), 0 0 0 1px #e8e3dc',
        'card-hover':'0 4px 20px rgba(26,23,20,0.10)',
        glow:       'none',
        input:      '0 0 0 3px rgba(158,144,137,0.2)',
      },
      animation: {
        'float':         'float 3s ease-in-out infinite',
        'float-slow':    'float 5s ease-in-out infinite',
        'slide-up':      'slideUp 0.4s ease-out',
        'fade-in':       'fadeIn 0.3s ease-out',
        'bounce-subtle': 'bounceSubtle 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(16px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' },
        },
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}
