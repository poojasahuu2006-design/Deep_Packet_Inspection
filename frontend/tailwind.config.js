/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        dpa: {
          canvas: '#F6F2FA',
          lavender: '#F3EDF9',
          lilac: '#EAE0F6',
          line: '#E6DDF0',
          ink: '#0D0A14',
          muted: '#574F66',
          subtle: '#776E87',
          plum: '#6F2493',
          'plum-dark': '#581A76',
          signal: '#F05A1A',
        },
      },
      zIndex: {
        nav: '30',
        drawer: '50',
        modal: '60',
        toast: '70',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        drawerIn: {
          '0%': { opacity: '0', transform: 'translateX(28px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        calloutFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'drawer-in': 'drawerIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'modal-in': 'modalIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'callout-float': 'calloutFloat 4.2s ease-in-out infinite',
        marquee: 'marquee 38s linear infinite',
      },
    },
  },
  plugins: [],
};
