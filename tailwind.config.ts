import type { Config } from 'tailwindcss';

// Paleta amostrada do logo: âmbar/brasa à esquerda, índigo/violeta à direita.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // indigo do lado direito do logo: botões, header e textos de destaque
        bottle: { DEFAULT: '#2B3A85', soft: '#364B9E' },
        violet: '#5F1882',
        ember: { DEFAULT: '#681D06', warm: '#8E3E01' },
        foam: { DEFAULT: '#F8F4EC', dim: '#EDE6DA' },
        malt: '#2A1410',
        hop: '#27698F',
        // dourado da cerveja no logo
        amber: { DEFAULT: '#EEA903', deep: '#A8570B' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
