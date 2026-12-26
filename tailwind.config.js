/** @type {import('tailwindcss').Config} */
module.exports = {
  // Tailwind solo genera las clases que encuentra en estos archivos.
  content: ['./projects/demo-app/src/**/*.{html,ts}', './projects/ui-lib/src/**/*.{html,ts}'],
  theme: {
    extend: {
      // La librería usa estos nombres: cambiar el tema aquí cambia todos los componentes.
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
        portal: 'spin 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
