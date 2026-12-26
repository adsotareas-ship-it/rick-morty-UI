import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../button/button';

/** Claves de texto de `T`. Si `T` es una unión, acepta las claves de cualquiera de sus tipos. */
export type ColumnKey<T> = T extends unknown ? keyof T & string : never;

/** Definición de una columna. */
export interface TableColumn<T> {
  /** Propiedad de la fila que se muestra. */
  key: ColumnKey<T>;
  /** Texto del encabezado. */
  header: string;
}

/** Acción pedida sobre una fila. */
export interface TableAction<T> {
  action: 'view' | 'delete';
  row: T;
}

/**
 * Tabla genérica: pinta columnas y emite acciones, sin conocer el dominio de los datos.
 *
 * Admite contenido propio: `tableEmpty` (ilustración sin resultados) y `tableError`
 * (por ejemplo, un botón para reintentar). En móvil cada fila se muestra como una ficha.
 */
@Component({
  selector: 'ui-table',
  imports: [Button],
  templateUrl: './table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Table<T extends object> {
  /** Columnas a mostrar. */
  readonly columns = input.required<readonly TableColumn<T>[]>();

  /** Datos a renderizar. */
  readonly rows = input.required<readonly T[]>();

  /** Muestra filas de esqueleto en lugar de datos. */
  readonly loading = input(false);

  /** Mensaje cuando no hay filas. */
  readonly emptyMessage = input('No hay resultados.');

  /** Mensaje de error; si tiene texto, reemplaza a los datos. */
  readonly errorMessage = input<string | null>(null);

  /** Se emite al pulsar una acción de una fila. */
  readonly actionTriggered = output<TableAction<T>>();

  protected readonly skeletonRows = [1, 2, 3, 4, 5];

  /** Texto de una celda. Los valores que no son texto ni número se muestran como "—". */
  protected cellText(row: T, key: string): string {
    const value: unknown = (row as Record<string, unknown>)[key];
    return typeof value === 'string' || typeof value === 'number' ? String(value) : '—';
  }

  protected trigger(action: TableAction<T>['action'], row: T): void {
    this.actionTriggered.emit({ action, row });
  }
}
