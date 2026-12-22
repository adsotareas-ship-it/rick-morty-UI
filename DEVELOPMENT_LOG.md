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
