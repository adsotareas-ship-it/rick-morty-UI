import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Button, Card } from 'ui-lib';

/**
 * Ventana modal con una `ui-card` dentro. Se abre al crearse y avisa al cerrarse,
 * así que quien la usa la muestra con `@if`.
 *
 * El `<dialog>` nativo ya resuelve la tecla Escape, el foco y el bloqueo del fondo.
 */
@Component({
  selector: 'app-modal',
  imports: [Button, Card],
  templateUrl: './modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Modal {
  /** Título de la tarjeta. */
  readonly heading = input.required<string>();

  /** Texto del botón que cierra. */
  readonly closeLabel = input('Cerrar');

  /** Se emite cuando la ventana se cierra, sea con el botón, con Escape o con click fuera. */
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // El <dialog> existe en la página solo después del primer renderizado.
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}
