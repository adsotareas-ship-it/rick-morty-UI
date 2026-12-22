import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

/** Opción de un `ui-select`. */
export interface SelectOption {
  label: string;
  value: string;
}

let nextId = 0;

/** Lista desplegable con etiqueta, estado de carga y valor enlazable en dos sentidos. */
@Component({
  selector: 'ui-select',
  templateUrl: './select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Select {
  /** Opciones disponibles. */
  readonly options = input.required<readonly SelectOption[]>();

  /** Etiqueta visible sobre el select. */
  readonly label = input.required<string>();

  /** Texto que se muestra cuando no hay selección. */
  readonly placeholder = input('Selecciona una opción');

  /** Muestra un spinner y bloquea el select. */
  readonly loading = input(false);

  /** Bloquea la interacción. */
  readonly disabled = input(false);

  /** Valor seleccionado. Admite `[(value)]`; `null` significa sin selección. */
  readonly value = model<string | null>(null);

  /** Emite la opción completa cuando el usuario cambia la selección. */
  readonly selectionChange = output<SelectOption>();

  /** Identificador único que une el `<label>` con su `<select>`. */
  protected readonly id = `ui-select-${nextId++}`;

  protected readonly isBlocked = computed(() => this.disabled() || this.loading());

  protected handleChange(selected: string): void {
    const option = this.options().find((item) => item.value === selected);
    if (!option) {
      return;
    }
    this.value.set(option.value);
    this.selectionChange.emit(option);
  }
}
