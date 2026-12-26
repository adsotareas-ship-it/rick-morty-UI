# Bitácora de desarrollo Samuel Rodriguez

## Retos principales

Los tres más importantes. Cada fase tiene su propia tabla con todos los retos y soluciones.

| Reto | Solución | Dónde |
|---|---|---|
| La prueba pide filtrar por status, pero en la API solo los personajes lo tienen | Se bloquea el filtro en episodios y lugares, y la pantalla lo explica | Fase 4 |
| Al cambiar de recurso muy rápido, una respuesta anterior podía reemplazar a la nueva | `httpResource` cancela la petición anterior, y hay una prueba que lo cubre | Fase 4 |
| Dibujar los extraterrestres en vivo congelaba la página más de 20 segundos | Los cuadros se dibujaron una sola vez y se guardaron en una imagen | Ajuste final |

## Fase 1: configuración del workspace (2026-12-22)

### Decisiones

- **Workspace sin app inicial** (`--create-application=false`): la librería y la demo quedan las dos dentro de `projects/`, como pide el enunciado.
- **`strict: true` explícito**: Angular 22 no lo escribe en `tsconfig.json` porque TypeScript 6 ya lo activa por defecto. Se agrega para que sea visible y no dependa de la versión.
- **Tailwind 3 instalado a mano**: la opción `--style tailwind` de la CLI instala la versión 4, que el enunciado prohíbe.
- **`content` de Tailwind incluye la librería**: sin esa ruta, las clases usadas dentro de `ui-lib` no se generan.
- **`postinstall` compila `ui-lib`**: la demo importa la librería desde `dist/`, así `npm install` seguido de `ng serve demo-app` funciona en un equipo limpio.

### Retos y soluciones

| Reto | Solución |
|---|---|
| El `tsconfig.json` generado no traía `strict` | Se agregó `strict` y `strictTemplates` |
| La demo depende de la librería ya compilada | Script `postinstall` con `ng build ui-lib` |


**Prompts utilizados**

Resumen de lo solicitado:

1. Analizar los requisitos de la prueba (PDF adjunto) y desarrollar la solución explicando paso a paso cada proceso, para poder sustentar técnicamente el código.
2. Iniciar la fase 1: configuración del workspace.

**Qué hizo la IA:** ejecutó los comandos de la CLI, ajustó `tsconfig.json`, configuró Tailwind, creó los scripts de npm y una prueba de conexión entre la demo y la librería. Compiló, ejecutó la prueba unitaria y revisó la página en el navegador.

**Qué se aceptó y por qué:** separar la librería y la demo en dos carpetas, porque da mejor organización del código y mejor escalabilidad.

**Qué se rechazó o modificó:** la opción `--style tailwind` instalaba la versión 4, que el enunciado prohíbe; se instaló la 3 a mano. Lo detectó la IA.

## Fase 2: ui-button y ui-card (2026-12-22)

### Decisiones

- **`input.required()`** en `label` y `title`: si faltan, el error aparece al compilar y no en pantalla.
- **Clases de Tailwind completas en un `Record`**: Tailwind no detecta clases armadas por partes, y el tipo obliga a definir todas las variantes.
- **Paleta estándar de Tailwind en la librería**: no depende de colores personalizados de la app que la use. Los estilos están pensados para fondos oscuros.
- **`<button>` nativo** en el botón y en el encabezado de la tarjeta: funcionan con teclado sin código extra.
- **Doble bloqueo del click**: atributo `disabled` y comprobación antes de emitir `clicked`.
- **`OnPush` explícito**: en Angular 22 es el valor por defecto, pero el enunciado pide declararlo.
- **Estados no aplicables**: la tarjeta no tiene estado deshabilitado, de carga ni de error porque su API no los define.

### Retos y soluciones

| Reto | Solución |
|---|---|
| `<ui-card title="...">` dejaba el atributo en la etiqueta y activaba el tooltip nativo | `host: { '[attr.title]': 'null' }` y una prueba que lo cubre |
| `<ui-button>` ignoraba los márgenes verticales por ser inline | `host: { class: 'inline-block' }` |
| `Cannot find module 'ui-lib'` al compilar con el servidor encendido | La compilación borra `dist/` un momento; basta con recargar la página |

### Uso de IA (Claude Code)

**Prompts utilizados**

Resumen de lo solicitado:

1. Iniciar la fase 2: `ui-button` y `ui-card`.

Además pedí a la IA una guía de estudio personal en Word, que no se incluye en el repositorio.

**Qué hizo la IA:** escribió `ui-button`, `ui-card`, sus pruebas y la muestra en la demo; ejecutó las pruebas y revisó el resultado en el navegador.

**Qué se aceptó y por qué:** que el botón no avise cuando está bloqueado o cargando, porque es útil para que no haya peticiones dobles.

**Qué se rechazó o modificó:** la tarjeta dejaba un tooltip nativo y el botón ignoraba los márgenes; la IA corrigió su primera versión al probarla. Yo pedí que quedara registrado en qué archivos estaban los errores y cómo explicarlos.

## Fase 3: ui-select y ui-table (2026-12-22)

### Decisiones

- **`<select>` nativo**: teclado y lectores de pantalla funcionan sin código propio.
- **`model()` para `value`** y `output()` para `selectionChange`: el primero sincroniza el valor; el segundo entrega la opción completa solo cuando elige el usuario.
- **Placeholder no seleccionable**: para quitar la selección, el padre asigna `null`. La demo necesitará un control para limpiar el filtro.
- **Tabla genérica `Table<T>`**: no conoce el dominio y el compilador valida las claves de las columnas.
- **`ColumnKey<T>` distributivo**: si las filas son una unión de tipos, admite las claves de cualquiera de ellos.
- **Celdas solo de texto o número**: otros valores se muestran como "—" y el padre decide qué columnas usar.
- **Prioridad de estados**: cargando, error, vacío y datos.
- **La tabla reutiliza `ui-button`** para las acciones. La confirmación de borrado será responsabilidad del padre.

### Retos y soluciones

| Reto | Solución |
|---|---|
| En móvil las acciones de la tabla quedan fuera de la vista | La tabla se desplaza en horizontal; resuelto en la fase 5, con cada fila como una ficha |


**Prompts utilizados**

Resumen de lo solicitado:

1. Iniciar la fase 3: `ui-select` y `ui-table`.

**Qué hizo la IA:** escribió `ui-select`, `ui-table`, sus pruebas y la muestra en la demo; ejecutó las pruebas y revisó el resultado en el navegador, en escritorio y móvil.

**Qué se aceptó y por qué:** usar la misma tabla para los tres recursos, porque da mayor visibilidad y orden a los datos.

**Qué se rechazó o modificó:** la primera tabla obligaba a desplazarse de lado en el celular; en la Fase 5 se cambió por fichas. Lo detectó la IA al probar.

## Fase 4: estado y API (2026-12-22)

### Decisiones

- **Un servicio con signals (`ResourceStore`)** guarda recurso, filtro, registros, carga y error. Los componentes no hacen peticiones.
- **`httpResource`** (estable desde Angular 22): vuelve a pedir cuando cambia un signal, cancela la petición anterior y expone carga y error.
- **Signals privados y lectura pública (`asReadonly`)**: el estado solo cambia mediante métodos del servicio.
- **Filtro solo en personajes**: la API ignora `status` en episodios y lugares (comprobado), así que el select se deshabilita con una explicación.
- **404 como lista vacía**: la API responde 404 cuando no hay resultados.
- **Interfaces `Character`, `Episode` y `Location`** con todos los campos de la respuesta.
- **Primera página de resultados** (20 registros); no hay paginación.
- **Botón «Quitar filtro»**: el placeholder del select no se puede volver a elegir.

### Retos y soluciones

| Reto | Solución |
|---|---|
| El enunciado pide filtrar por status «dentro del recurso activo», pero solo los personajes lo tienen | Se deshabilita el filtro en los otros recursos y se documenta |
| Una respuesta antigua podía pisar a una nueva al cambiar rápido | `httpResource` cancela la petición anterior; hay una prueba que lo cubre |

### Uso de IA (Claude Code)

**Prompts utilizados**

Resumen de lo solicitado:

1. Iniciar la fase 4: estado y API.

**Qué hizo la IA:** consultó la API, escribió las interfaces, el servicio, la pantalla y sus pruebas, y comprobó el flujo en el navegador con la API real y simulando un fallo de red.

**Qué se aceptó y por qué:** que los datos los pida el servicio y no la pantalla, porque es el que se conecta con la API.

**Qué se rechazó o modificó:** el filtro por status se limitó a los personajes, porque la API lo ignora en episodios y lugares. Lo comprobó la IA.

## Fase 5: detalle, eliminar y diseño (2026-12-25)

### Decisiones

- **`<dialog>` nativo para las ventanas**: resuelve Escape, el foco y el bloqueo del fondo sin código propio.
- **Un solo componente `Modal`** para el detalle y la confirmación, con `ui-card` dentro y dos huecos de contenido.
- **El tipo de registro se distingue con `in`** (`species`, `air_date`, `dimension`), sin `any` ni campos añadidos.
- **Eliminar es local**: la API es de solo lectura. El servicio recuerda lo eliminado hasta recargar la página, y la ventana lo avisa.
- **`ui-card` tiene `interactive`** (por defecto `true`): dentro de la ventana el encabezado no hace nada, así que no debe ser un botón.
- **`ui-table` admite contenido propio** para la lista vacía y el error, así la librería no conoce el tema de la demo.
- **Colores con nombre en `tailwind.config.js`**: índigo de fondo, verde portal, celeste de Rick, amarillo de Morty y blanco de bata.
- **Fuentes instaladas con npm** (Londrina Solid y Rubik, licencia OFL): no dependen de un servicio externo.
- **El portal gira solo durante una petición**: la animación informa. Se respeta la preferencia de reducir movimiento.

### Retos y soluciones

| Reto | Solución |
|---|---|
| En móvil había que desplazar la tabla de lado para ver los botones | Cada fila se muestra como una ficha por debajo de 640 px |
| La página saltaba de lado al aparecer y desaparecer la barra de desplazamiento | `scrollbar-gutter: stable` |
| El navegador simulado de las pruebas no implementa `showModal` | Las pruebas de pantalla lo sustituyen; el comportamiento real se comprobó en el navegador |
| Con la ventana abierta, la recarga en caliente la dejaba sin abrir | Solo ocurre al editar código con el servidor encendido; se recarga la página |

### Uso de IA (Claude Code)

**Prompts utilizados**

Resumen de lo solicitado:

1. Iniciar la fase 5: detalle, eliminar y diseño.

**Qué hizo la IA:** propuso la paleta y las fuentes, dibujó el portal, escribió la ventana, el detalle, la confirmación y las pruebas, y comprobó el flujo en escritorio y móvil.

**Qué se aceptó y por qué:** pedir confirmación antes de eliminar, porque siempre es bueno que el usuario esté seguro de lo que va a eliminar.

**Qué se rechazó o modificó:** los colores iniciales, casi negro con verde, se reemplazaron por una paleta basada en la serie. Lo propuso la IA.

## Fase 6: documentación y entrega (2026-12-25)

### Decisiones

- **El tema viaja con la librería** (`tailwind-preset.cjs`): reemplaza la decisión de la Fase 2 de usar la paleta estándar. Sin él, quien instale el paquete vería los componentes sin color.
- **`tailwindcss` como `peerDependency`**: la librería entrega clases, no CSS, y necesita que el proyecto las genere.
- **Se quitaron `@angular/forms` y `@angular/router`**: ningún archivo los usaba.

### Retos y soluciones

| Reto | Solución |
|---|---|
| Los colores estaban fuera de la librería, que debía ser reutilizable | Preset de Tailwind incluido en el paquete y probado desde un proyecto externo |
| Los ejemplos del README podían tener errores | Se compilaron los cuatro ejemplos de HTML |
| Confirmar que el proyecto funciona sin ayuda | Se clonó en otra carpeta y se siguió el README: instalación, pruebas y servidor |

### Uso de IA (Claude Code)

**Prompts utilizados**

Resumen de lo solicitado:

1. Iniciar la fase 6: documentación y entrega.

**Qué hizo la IA:** revisó el proyecto contra el enunciado, movió el tema a la librería, escribió el README y comprobó la instalación en una copia limpia. También preparó un guion para el video, que no se incluye en el repositorio.

**Qué se aceptó y por qué:** probar el proyecto en una copia limpia, porque si falta un archivo que solo está en mi computador, a otra persona no le funcionaría.

**Qué se rechazó o modificó:** los colores estaban fuera de la librería y se movieron dentro. Lo detectó la IA al revisar el enunciado.

## Ajuste final: galaxia y extraterrestres (2026-12-26)

### Decisiones

- **El fondo es un componente de la demo** (`app-galaxy`): es decoración de esta página, no una pieza reutilizable de la librería.
- **Un solo signal guarda la posición del mouse**, y las tres capas de estrellas y la luz se mueven a partir de él.
- **Las estrellas solo se mueven cuando el usuario mueve el mouse.** Los ovnis y los meteoritos se mueven por su cuenta.
- **En el encabezado hay dos extraterrestres (`app-aliens`)** de diseño propio, que se asoman por detrás de la tabla y siguen el mouse. Reemplazan al portal verde, que se parecía demasiado al de la serie.
- **Funcionan como un folioscopio**: una imagen tiene 39 cuadros (13 direcciones por 3 estados) y un `computed` elige cuál se ve. El componente no dibuja nada.
- **Miran la tabla con los ojos encendidos mientras hay una petición**, para que la animación informe.
- **Suben con una animación de CSS** que ocurre una vez, al terminar la entrada, y no retrasa la carga de los datos.
- **Los ovnis son un solo componente (`app-ufo`) usado cinco veces**, con distinto tamaño, lugar y movimiento. Se ocultan por debajo de 1024 px, donde no hay espacio a los lados.
- **Los ovnis también son una imagen con cuadros**: 24 por fila, para que las luces corran por el borde. Aquí no hace falta TypeScript, porque no responden al mouse: una animación de CSS pasa los cuadros.
- **Los meteoritos caen de vez en cuando**: la animación solo se ve en el 8 % de su tiempo, y cada uno tiene un ritmo distinto.
- **La página abre con un planeta en 3D (`app-intro`)**: unos puntos de luz lo forman, gira con el mouse y estalla con un clic, con una tecla o solo a los 4,8 segundos. Los datos se piden mientras tanto.
- **No se instaló una librería 3D para un solo planeta.** Los puntos están en `intro/planet.ts` y se dibujan en un `canvas`. La superficie está en `intro/planet-surface.ts` y la pinta la tarjeta gráfica con WebGL. Sin WebGL se ven solo los puntos.
- **El planeta se calcula con fórmulas y no con fotos**, para no agregar peso a la página.
- **Un botón simula la falta de internet (`app-offline-switch`)**, para mostrar el estado de error y la recuperación. Se pidió para grabar el video y se dejó en la demo. Usa un interceptor de `HttpClient`: `ResourceStore` no cambió ni sabe que existe.
- **Todo respeta la preferencia de reducir movimiento.**

### Retos y soluciones

| Reto | Solución |
|---|---|
| El fondo podía tapar los botones | `pointer-events-none`: los clics lo atraviesan |
| En el celular las estrellas se juntaban y parecían tildes sobre el texto | La capa de estrellas es más ancha que la pantalla, y el texto lleva un halo del color del fondo |
| La tabla mostraba por un instante su propia barra de desplazamiento cuando aparecían las filas | `overflow-y-hidden` en el contenedor de `ui-table`; se midió antes (15 px) y después (0 px) |
| El planeta realista podía ir lento en un computador sencillo | Si un cuadro tarda más de 40 ms, se dibuja con menos píxeles; se probó simulando un computador lento |
| Dibujar los extraterrestres en vivo con la tarjeta gráfica tardaba más de 20 segundos en prepararse y congelaba la página | Se dibujaron una sola vez, aparte, y los cuadros se guardaron en una imagen de unos 450 KB |
| Los ovnis y los meteoritos se movían todos al mismo tiempo: la clase de la animación anulaba la de la espera | La espera se pone como estilo de cada elemento (`[style.animation-delay.s]`) |
| Las luces de los cinco ovnis cambiaban a la vez | El dibujo hereda la espera de su nave (`animation-delay: inherit`) |
| Un botón fijo en la esquina podía tapar los botones de la tabla en pantallas medianas y en el celular | Solo es fijo desde 1400 px, donde hay espacio al lado; en las demás va debajo de la tabla |

### Uso de IA (Claude Code)

**Prompts utilizados**

Resumen de lo solicitado:

1. Fondo de galaxia interactivo para la demo.
2. Mejora visual del portal del encabezado.
3. Animación de entrada al cargar la página, como un portal que se abre.
4. Ovnis animados en el fondo y, en una segunda iteración, dos más.
5. Animación de meteoritos que caen de forma ocasional.
6. Pantalla de carga interactiva en 3D con los personajes principales de la serie.
7. Reemplazo de esos personajes por otro elemento interactivo.
8. Mayor realismo en el planeta de la entrada, en dos iteraciones: la segunda agregó relieve y nubes con sombra.
9. Rediseño del portal del encabezado, en verde y cercano a la versión anterior.
10. Reemplazo del planeta esmeralda del encabezado por personajes extraterrestres realistas.
11. Mejora del diseño y del realismo de los ovnis.
12. Botón para simular la falta de internet y mostrar el estado de error.

**Qué hizo la IA:** escribió la galaxia y su prueba, hizo el planeta de la entrada, dibujó los ovnis, los meteoritos y los extraterrestres, escribió el botón que simula la falta de internet con su prueba, y lo comprobó en escritorio y móvil.

**Qué se aceptó y por qué:** el fondo de galaxia, porque quería que la página tuviera algo interactivo, la entrada en 3D, los ovnis y los meteoritos.

**Qué se rechazó o modificó:** pedí la entrada con los personajes de la serie, y la IA propuso dos personajes propios por los derechos de autor. Los rechacé, y también rechacé una versión con las piezas de la librería. Quedó el planeta, y pedí que fuera más realista porque el primero era solo de puntos. La IA recomendaba dejar el fondo liso y yo pedí cambiarlo. También pedí mejorar el portal, que ya estaba hecho. Quise conservar el portal verde, y la IA no lo mantuvo por los derechos de autor. Rechacé un sistema de órbitas y un portal de cristal. Después hubo un planeta esmeralda, y pedí cambiarlo por extraterrestres realistas. Los primeros ovnis eran dibujos planos, y pedí que fueran realistas. La IA corrigió dos versiones suyas al probarlas: una galaxia muy tenue y una apertura demasiado rápida.
