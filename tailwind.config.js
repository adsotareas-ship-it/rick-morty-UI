/** @type {import('tailwindcss').Config} */
module.exports = {
  // Los colores y fuentes viven en la librería, para que viajen con ella.
  presets: [require('./projects/ui-lib/tailwind-preset.cjs')],
  // Tailwind solo genera las clases que encuentra en estos archivos.
  content: ['./projects/demo-app/src/**/*.{html,ts}', './projects/ui-lib/src/**/*.{html,ts}'],
  theme: {
    extend: {
      animation: {
        portal: 'spin 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
