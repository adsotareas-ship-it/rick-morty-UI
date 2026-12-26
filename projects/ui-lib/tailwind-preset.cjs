/**
 * Tema de ui-lib para Tailwind CSS v3. Quien use la librería lo agrega en `presets`;
 * cambiar un color aquí lo cambia en todos los componentes.
 *
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: [],
  theme: {
    extend: {
      colors: {
        space: { DEFAULT: '#1f1c4d', light: '#37338a' }, // fondo y texto sobre superficies claras
        coat: { DEFAULT: '#f3f8f5', dark: '#d5e3e2' }, // superficies, como la bata de Rick
        portal: { DEFAULT: '#97ce4c', light: '#b9e56f', dark: '#5b9a2b' }, // acción principal
        rick: { DEFAULT: '#a6ddeb', light: '#c8ecf5' }, // acción secundaria, como su pelo
        morty: '#f5e65c', // foco del teclado, como su camiseta
        alarm: '#c4283d', // errores y eliminar
      },
      fontFamily: {
        display: ['"Londrina Solid"', 'sans-serif'],
        body: ['"Rubik Variable"', 'sans-serif'],
      },
      keyframes: {
        appear: { from: { opacity: '0', transform: 'translateY(6px)' } },
      },
      animation: {
        appear: 'appear 220ms ease-out',
      },
    },
  },
};
