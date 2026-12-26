# ui-lib

Componentes Angular con signals y Tailwind CSS v3: `ui-button`, `ui-card`, `ui-select` y `ui-table`.

```ts
import { Button, Card, Select, Table } from 'ui-lib';
```

Agrega el tema y las clases de la librería a tu `tailwind.config.js`:

```js
module.exports = {
  presets: [require('ui-lib/tailwind-preset')],
  content: ['./src/**/*.{html,ts}', './node_modules/ui-lib/**/*.mjs'],
};
```

La API de cada componente, con ejemplos, está en el README del repositorio.
