import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#EEF0F2',
          card: '#FFFFFF',
          'blue-subtle': '#DDE7F0',
          'blue-light': '#C5D6E5',
          blue: '#5B8DB8',
          'blue-deep': '#1F2D3D',
        },
        text: {
          primary: '#1F2D3D',
          secondary: '#5B8DB8',
          muted: '#8FA5BC',
          'on-blue': '#FFFFFF',
        },
        danger: '#BF4040',
        warning: '#C9A84C',
        success: '#4A7A5C',
        border: {
          DEFAULT: '#C5D6E5',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        none: '0',
        DEFAULT: '0',
        sm: '0',
        md: '0',
        lg: '0',
        xl: '0',
        '2xl': '0',
        full: '0',
      },
      boxShadow: {
        none: 'none',
        DEFAULT: 'none',
      },
    },
  },
  plugins: [],
};

export default config;
