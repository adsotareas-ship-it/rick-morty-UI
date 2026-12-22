import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Estilo visual del botón. */
export type ButtonVariant = 'primary' | 'secondary' | 'danger';

/** Tamaño del botón. */
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50';

// Las clases se escriben completas para que Tailwind pueda encontrarlas.
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-lime-400 text-slate-900 enabled:hover:bg-lime-300 focus-visible:ring-lime-300',
  secondary:
    'border border-cyan-400 text-cyan-300 enabled:hover:bg-cyan-400/10 focus-visible:ring-cyan-300',
  danger: 'bg-red-600 text-white enabled:hover:bg-red-500 focus-visible:ring-red-400',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

/** Botón con variantes, tamaños y estado de carga. */
@Component({
  selector: 'ui-button',
  templateUrl: './button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Sin esto la etiqueta es inline e ignora los márgenes verticales de quien la usa.
  host: { class: 'inline-block' },
})
export class Button {
  /** Texto visible del botón. */
  readonly label = input.required<string>();

  /** Estilo visual. */
  readonly variant = input<ButtonVariant>('primary');

  /** Tamaño. */
  readonly size = input<ButtonSize>('md');

  /** Bloquea la interacción. */
  readonly disabled = input(false);

  /** Muestra un spinner y bloquea el click. */
  readonly loading = input(false);

  /** Se emite al hacer click, solo si no está deshabilitado ni cargando. */
  readonly clicked = output<void>();

  protected readonly isBlocked = computed(() => this.disabled() || this.loading());

  protected readonly classes = computed(
    () => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]} ${SIZE_CLASSES[this.size()]}`,
  );

  protected handleClick(): void {
    if (this.isBlocked()) {
      return;
    }
    this.clicked.emit();
  }
}
