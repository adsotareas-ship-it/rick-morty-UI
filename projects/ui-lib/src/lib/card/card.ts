import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Estilo visual del contenedor de la tarjeta. */
export type CardElevation = 'flat' | 'raised' | 'outlined';

const ELEVATION_CLASSES: Record<CardElevation, string> = {
  flat: 'bg-coat',
  raised: 'bg-coat shadow-2xl shadow-black/50',
  outlined: 'border-2 border-portal bg-coat',
};

/** Tarjeta con encabezado y contenido proyectado. */
@Component({
  selector: 'ui-card',
  imports: [NgTemplateOutlet],
  templateUrl: './card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // "title" es también un atributo HTML: se quita para que no salga el tooltip nativo.
  host: { '[attr.title]': 'null' },
})
export class Card {
  /** Título del encabezado. */
  readonly title = input.required<string>();

  /** Subtítulo opcional bajo el título. */
  readonly subtitle = input<string | null>(null);

  /** Estilo visual del contenedor. */
  readonly elevation = input<CardElevation>('raised');

  /** Si es `false`, el encabezado es solo texto y `headerClicked` no se emite. */
  readonly interactive = input(true);

  /** Se emite al hacer click en el encabezado. */
  readonly headerClicked = output<void>();

  protected readonly classes = computed(
    () => `block overflow-hidden rounded-2xl text-space ${ELEVATION_CLASSES[this.elevation()]}`,
  );
}
