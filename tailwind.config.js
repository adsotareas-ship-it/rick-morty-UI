/** @type {import('tailwindcss').Config} */
module.exports = {
  // Tailwind solo genera las clases que encuentra en estos archivos.
  content: ['./projects/demo-app/src/**/*.{html,ts}', './projects/ui-lib/src/**/*.{html,ts}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
