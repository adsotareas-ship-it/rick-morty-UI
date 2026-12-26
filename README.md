# Rick and Morty Explorer

Workspace de Angular con dos proyectos:

- **`ui-lib`**: librería propia con cuatro componentes (`ui-button`, `ui-card`, `ui-select` y `ui-table`).
- **`demo-app`**: aplicación que usa la librería para explorar los personajes, episodios y lugares de la [Rick and Morty API](https://rickandmortyapi.com/documentation).

![Pantalla principal con la tabla de personajes](docs/escritorio.png)

<img src="docs/movil.png" alt="La misma pantalla en un celular, con cada fila como una ficha" width="260" />

## Video explicativo

[Ver el video en Google Drive](https://drive.google.com/file/d/1ombV740tfHEQlOteAR9G0k6d4ge9UdZo/view): recorrido por la demo y explicación de las decisiones de la librería.

## Instalar y ejecutar

Necesitas Node.js 22.22.3 o superior de la rama 22, 24.15 o superior de la rama 24, o 26 en adelante.

```bash
npm install
npx ng serve demo-app
```

Abre `http://localhost:4200`. `npm install` también compila la librería, porque la demo la importa ya compilada desde `dist/ui-lib`.

| Comando | Qué hace |
|---|---|
| `npm start` | Inicia la demo, igual que `ng serve demo-app` |
| `npm run build` | Compila la librería y después la demo |
| `npm run build:lib` | Compila solo la librería |
| `npx ng test ui-lib --watch=false` | Ejecuta las pruebas de la librería (Vitest) |
| `npx ng test demo-app --watch=false` | Ejecuta las pruebas de la demo (Vitest) |

Si cambias código de `ui-lib`, ejecuta `npm run build:lib` para que la demo lo reciba.

## Arquitectura

```text
projects/
├── ui-lib/
│   ├── tailwind-preset.cjs      colores y fuentes de la librería
│   └── src/
│       ├── public-api.ts        lo único que se puede importar desde fuera
│       └── lib/                 button, card, select y table
└── demo-app/
    └── src/app/
        ├── app.ts / app.html    pantalla: une el servicio con los componentes
        ├── resource-store.ts    estado con signals y peticiones a la API
        ├── models/resources.ts  interfaces Character, Episode y Location
        ├── modal/               ventana con ui-card
        ├── resource-detail/     campos de cada tipo de registro
        ├── offline-switch/      botón que simula la falta de internet
        ├── intro/               entrada en 3D al abrir la página
        ├── aliens/              extraterrestres del encabezado, que siguen el mouse
        ├── galaxy/              fondo de estrellas y ovnis que sigue al mouse
        └── ufo/                 ovni animado
```

Los datos van en una sola dirección:

1. El usuario elige un recurso o un filtro en `ui-select`.
2. `App` llama a un método de `ResourceStore`.
3. El servicio cambia un signal, `httpResource` pide los datos y cancela la petición anterior.
4. `ui-table` muestra carga, error, lista vacía o registros, según los signals del servicio.

Los componentes no hacen peticiones HTTP, y la librería no sabe nada de Rick and Morty.

## API de los componentes

Todos se importan desde `ui-lib`, son standalone y usan `OnPush`.

```ts
import { Button, Card, Select, Table } from 'ui-lib';
```

### `<ui-button>`

| Tipo | Nombre | Tipo TS | Por defecto | Descripción |
|---|---|---|---|---|
| input | `label` | `string` | obligatorio | Texto visible |
| input | `variant` | `'primary' \| 'secondary' \| 'danger'` | `'primary'` | Estilo visual |
| input | `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Tamaño |
| input | `disabled` | `boolean` | `false` | Bloquea la interacción |
| input | `loading` | `boolean` | `false` | Muestra un spinner y bloquea el click |
| output | `clicked` | `void` | | Se emite al hacer click, salvo si está deshabilitado o cargando |

```html
<ui-button label="Guardar" variant="primary" [loading]="saving()" (clicked)="save()" />
```

### `<ui-card>`

| Tipo | Nombre | Tipo TS | Por defecto | Descripción |
|---|---|---|---|---|
| input | `title` | `string` | obligatorio | Título del encabezado |
| input | `subtitle` | `string \| null` | `null` | Texto bajo el título |
| input | `elevation` | `'flat' \| 'raised' \| 'outlined'` | `'raised'` | Estilo del contenedor |
| input | `interactive` | `boolean` | `true` | Con `false`, el encabezado es solo texto y no emite |
| output | `headerClicked` | `void` | | Se emite al hacer click en el encabezado |
| ng-content | | | | Contenido del cuerpo |

```html
<ui-card title="Rick Sanchez" subtitle="Human" elevation="outlined" (headerClicked)="toggle()">
  <p>Cualquier contenido.</p>
</ui-card>
```

### `<ui-select>`

| Tipo | Nombre | Tipo TS | Por defecto | Descripción |
|---|---|---|---|---|
| input | `options` | `readonly SelectOption[]` | obligatorio | Opciones `{ label, value }` |
| input | `label` | `string` | obligatorio | Etiqueta visible |
| input | `placeholder` | `string` | `'Selecciona una opción'` | Texto sin selección |
| input | `loading` | `boolean` | `false` | Muestra un spinner y bloquea el select |
| input | `disabled` | `boolean` | `false` | Bloquea la interacción |
| model | `value` | `string \| null` | `null` | Valor seleccionado; admite `[(value)]` |
| output | `selectionChange` | `SelectOption` | | Opción completa, solo cuando elige el usuario |

```html
<ui-select
  label="Status"
  placeholder="Todos"
  [options]="statusOptions"
  [(value)]="status"
  (selectionChange)="onSelect($event)"
/>
```

El placeholder no se puede volver a elegir. Para quitar la selección, asigna `null` a `value`.

### `<ui-table>`

| Tipo | Nombre | Tipo TS | Por defecto | Descripción |
|---|---|---|---|---|
| input | `columns` | `readonly TableColumn<T>[]` | obligatorio | Columnas `{ key, header }` |
| input | `rows` | `readonly T[]` | obligatorio | Datos |
| input | `loading` | `boolean` | `false` | Muestra filas de esqueleto |
| input | `emptyMessage` | `string` | `'No hay resultados.'` | Mensaje sin filas |
| input | `errorMessage` | `string \| null` | `null` | Si tiene texto, reemplaza a los datos |
| output | `actionTriggered` | `TableAction<T>` | | `{ action: 'view' \| 'delete', row: T }` |
| ng-content | `tableEmpty` | | | Ilustración para la lista vacía |
| ng-content | `tableError` | | | Contenido bajo el error, como un botón |

```html
<ui-table
  [columns]="columns"
  [rows]="characters()"
  [loading]="loading()"
  [errorMessage]="error()"
  (actionTriggered)="handleAction($event)"
>
  <ui-button tableError label="Reintentar" (clicked)="reload()" />
</ui-table>
```

```ts
readonly columns: TableColumn<Character>[] = [
  { key: 'name', header: 'Nombre' },
  { key: 'species', header: 'Especie' }, // una clave que no exista en Character no compila
];
```

Las celdas muestran texto y números. Cualquier otro valor aparece como «—».

## Usar la librería en otro proyecto

El paquete no está publicado en npm. Se genera en `dist/ui-lib` con `npm run build:lib`. El proyecto que lo use necesita Tailwind CSS v3 con esta configuración:

```js
module.exports = {
  presets: [require('ui-lib/tailwind-preset')],
  content: ['./src/**/*.{html,ts}', './node_modules/ui-lib/**/*.mjs'],
};
```

El preset define los colores y los nombres de las fuentes, pero no las descarga. La demo las carga en `styles.css`; sin ellas se usa la fuente sans-serif del sistema.

## Decisiones de diseño

- **El filtro de status solo se activa en Characters.** La API ignora ese parámetro en episodios y lugares, así que en ellos el select se deshabilita y lo explica.
- **«Quitar filtro» es un botón aparte**, porque el placeholder de `ui-select` no se puede volver a elegir.
- **Un 404 se muestra como lista vacía.** Es lo que responde la API cuando no hay coincidencias. Los demás fallos muestran un error con botón para reintentar.
- **«Simular sin internet» permite ver el estado de error** sin desconectar el equipo. Un interceptor hace fallar las peticiones mientras está activo, así que el error recorre el mismo camino que uno real. Después se pulsa «Volver a conectar» y «Reintentar».
- **La tabla muestra la primera página**, 20 registros. No hay paginación.
- **Eliminar pide confirmación y solo afecta a la lista.** La API es de solo lectura: el registro vuelve al recargar la página.
- **La ventana usa `<dialog>` nativo**, que ya resuelve la tecla Escape, el foco y el bloqueo del fondo.
- **Solo la tabla tiene estado de error**, con `errorMessage`. El enunciado no define uno para el botón, la tarjeta ni el select.
- **La tabla es genérica.** Valida las columnas al compilar y solo avisa qué acción se pidió; quien la usa decide qué hacer.
- **En móvil cada fila es una ficha**, para que los datos y las acciones se vean sin desplazarse de lado.
- **La paleta sale de la serie**: índigo del espacio, verde portal, celeste del pelo de Rick, amarillo de la camiseta de Morty y blanco de bata. Los dibujos de la página son diseños propios; las únicas imágenes de la serie son los retratos que entrega la API en el detalle.
- **Dos extraterrestres se asoman por detrás de la tabla.** Siguen el mouse con la mirada, parpadean y miran la tabla mientras hay una petición. Son una sola imagen (`public/aliens.avif`, unos 450 KB) con 39 cuadros, y el componente elige cuál se ve. Se dibujaron aparte, con un programa hecho para eso, porque dibujarlos en vivo habría congelado la página.
- **El fondo es una galaxia que sigue al mouse.** Las estrellas cercanas se mueven más que las lejanas, para dar profundidad. En pantallas anchas hay cinco ovnis, y uno cruza por detrás de la tabla. También son una imagen con cuadros (`public/ufo.avif`, unos 240 KB), que pasa una animación de CSS. De vez en cuando cae un meteorito. Vive en la demo y no en la librería, y se queda quieta si el usuario pidió reducir el movimiento.
- **La página abre con un planeta en 3D.** Unos puntos de luz se juntan y forman un planeta con relieve, océanos, nubes y anillo, pintado con WebGL y sin imágenes ni librerías externas. Si el computador va lento, baja la calidad del dibujo. Gira con el mouse, y estalla con un clic, con una tecla o solo a los pocos segundos. Sin WebGL se ven solo los puntos. Los datos se piden mientras tanto.

El proceso completo, los retos y el uso de IA están en [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md).
