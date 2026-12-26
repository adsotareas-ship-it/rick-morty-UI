/** @type {import('tailwindcss').Config} */
module.exports = {
  // Los colores y fuentes viven en la librería, para que viajen con ella.
  presets: [require('./projects/ui-lib/tailwind-preset.cjs')],
  // Tailwind solo genera las clases que encuentra en estos archivos.
  content: ['./projects/demo-app/src/**/*.{html,ts}', './projects/ui-lib/src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        nebula: '#7b52d6', // luz del fondo de galaxia; solo lo usa la demo
      },
      keyframes: {
        // Suben desde detrás de la tabla: el recorte tapa lo que todavía está abajo.
        // Al final aparecen los dedos, que cuelgan del borde.
        'aliens-rise': {
          '0%': { transform: 'translateY(95%)', clipPath: 'inset(0 0 100% 0)' },
          '85%': { transform: 'translateY(0)', clipPath: 'inset(0 0 5% 0)' },
          '100%': { transform: 'translateY(0)', clipPath: 'inset(0)' },
        },
        'intro-exit': { to: { opacity: '0' } },
        'ufo-hover': {
          '0%, 100%': { transform: 'translateY(0) rotate(-4deg)' },
          '50%': { transform: 'translateY(-14px) rotate(4deg)' },
        },
        // Pasa los cuadros de `ufo.avif`, uno al lado del otro.
        'ufo-lights': {
          from: { backgroundPositionX: '0%' },
          to: { backgroundPositionX: '100%' },
        },
        'ufo-fly': {
          from: { transform: 'translate(-10vw, 0) rotate(8deg)' },
          to: { transform: 'translate(110vw, -25vh) rotate(8deg)' },
        },
        // Cae en el primer 8 % del tiempo y el resto espera invisible, para que aparezca a veces.
        'meteor-fall': {
          '0%': { transform: 'rotate(145deg) translateX(0)', opacity: '0' },
          '1%': { opacity: '1' },
          '6%': { opacity: '1' },
          '8%, 100%': { transform: 'rotate(145deg) translateX(75vw)', opacity: '0' },
        },
      },
      animation: {
        'aliens-rise': 'aliens-rise 1400ms ease-out',
        'intro-exit': 'intro-exit 250ms ease-out forwards',
        'ufo-hover': 'ufo-hover 5s ease-in-out infinite',
        'ufo-lights': 'ufo-lights 3s steps(24, jump-none) infinite',
        'ufo-fly': 'ufo-fly 24s linear infinite',
        'meteor-fall': 'meteor-fall 17s linear infinite backwards',
      },
    },
  },
  plugins: [],
};
