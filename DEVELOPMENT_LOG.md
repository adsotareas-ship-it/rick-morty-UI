# Bitácora de desarrollo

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

### Uso de IA (Claude Code)

**Prompts utilizados**

1. "ok analiza este archivo y necesito que sea mi profesor y me ayudes a desarollar esto y me expliques paso a paso cada proceso de cada desarrollo ya que este framework no lo conozco mucho y ya que despues de esto tengo una entrevista sobre lo que he desarollado" (adjuntando el PDF de la prueba)
2. "Empezar Fase 1"

**Qué hizo la IA:** ejecutó los comandos de la CLI, ajustó `tsconfig.json`, configuró Tailwind, creó los scripts de npm y una prueba de conexión entre la demo y la librería. Compiló, ejecutó la prueba unitaria y revisó la página en el navegador.

**Qué se aceptó y por qué:** _pendiente, escribir con mis palabras._

**Qué se rechazó o modificó:** _pendiente, escribir con mis palabras._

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

1. "Empezar Fase 2"

Además pedí a la IA una guía de estudio personal en Word, que no se incluye en el repositorio.

**Qué hizo la IA:** escribió `ui-button`, `ui-card`, sus pruebas y la muestra en la demo; ejecutó las pruebas y revisó el resultado en el navegador.

**Qué se aceptó y por qué:** _pendiente, escribir con mis palabras._

**Qué se rechazó o modificó:** _pendiente, escribir con mis palabras._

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
| En móvil las acciones de la tabla quedan fuera de la vista | La tabla se desplaza en horizontal; queda pendiente revisar el diseño |

### Uso de IA (Claude Code)

**Prompts utilizados**

1. "Empezar Fase 3"

**Qué hizo la IA:** escribió `ui-select`, `ui-table`, sus pruebas y la muestra en la demo; ejecutó las pruebas y revisó el resultado en el navegador, en escritorio y móvil.

**Qué se aceptó y por qué:** _pendiente, escribir con mis palabras._

**Qué se rechazó o modificó:** _pendiente, escribir con mis palabras._
