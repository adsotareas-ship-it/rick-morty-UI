import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Estilo visual del contenedor de la tarjeta. */
export type CardElevation = 'flat' | 'raised' | 'outlined';

const ELEVATION_CLASSES: Record<CardElevation, string> = {
  flat: 'bg-slate-800/60',
  raised: 'bg-slate-800 shadow-xl shadow-black/40',
  outlined: 'border border-lime-400/50 bg-transparent',
};

/** Tarjeta con encabezado clicable y contenido proyectado. */
@Component({
  selector: 'ui-card',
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

  /** Se emite al hacer click en el encabezado. */
  readonly headerClicked = output<void>();

  protected readonly classes = computed(
    () => `block overflow-hidden rounded-xl text-slate-100 ${ELEVATION_CLASSES[this.elevation()]}`,
  );
}
