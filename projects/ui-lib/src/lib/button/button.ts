import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Estilo visual del botón. */
export type ButtonVariant = 'primary' | 'secondary' | 'danger';

/** Tamaño del botón. */
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 font-medium ' +
  'transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-morty ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-space ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

// Las clases se escriben completas para que Tailwind pueda encontrarlas.
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border-portal bg-portal text-space enabled:hover:border-portal-light enabled:hover:bg-portal-light',
  secondary:
    'border-rick bg-rick text-space enabled:hover:border-rick-light enabled:hover:bg-rick-light',
  danger: 'border-alarm bg-coat text-alarm enabled:hover:bg-alarm enabled:hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1 text-sm',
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
