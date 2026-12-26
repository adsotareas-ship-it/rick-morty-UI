import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Ovni decorativo del fondo.
 *
 * `ufo.avif` tiene 24 cuadros por fila y una animación de CSS los pasa, para que las luces corran
 * por el borde. En la primera fila la nave tiene el rayo encendido y en la segunda, apagado.
 */
@Component({
  selector: 'app-ufo',
  templateUrl: './ufo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Ufo {
  /** Muestra el rayo de luz bajo la nave. */
  readonly beam = input(false);
}
