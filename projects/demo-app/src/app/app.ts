import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Button, Select, SelectOption, Table, TableAction, TableColumn } from 'ui-lib';
import { ResourceItem, ResourceType } from './models/resources';
import { ResourceStore } from './resource-store';

/** Opción del select de recurso, limitada a recursos que existen. */
type ResourceOption = SelectOption & { value: ResourceType };

const RESOURCE_OPTIONS: ResourceOption[] = [
  { label: 'Characters', value: 'character' },
  { label: 'Episodes', value: 'episode' },
  { label: 'Locations', value: 'location' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { label: 'Alive', value: 'alive' },
  { label: 'Dead', value: 'dead' },
  { label: 'Unknown', value: 'unknown' },
];

const COLUMNS: Record<ResourceType, TableColumn<ResourceItem>[]> = {
  character: [
    { key: 'name', header: 'Nombre' },
    { key: 'status', header: 'Status' },
    { key: 'species', header: 'Especie' },
    { key: 'gender', header: 'Género' },
  ],
  episode: [
    { key: 'name', header: 'Nombre' },
    { key: 'episode', header: 'Código' },
    { key: 'air_date', header: 'Emisión' },
  ],
  location: [
    { key: 'name', header: 'Nombre' },
    { key: 'type', header: 'Tipo' },
    { key: 'dimension', header: 'Dimensión' },
  ],
};

/** Explorador: conecta el servicio de estado con los componentes de la librería. */
@Component({
  selector: 'app-root',
  imports: [Button, Select, Table],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly store = inject(ResourceStore);

  protected readonly resourceOptions = RESOURCE_OPTIONS;
  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly columns = computed(() => COLUMNS[this.store.resource()]);

  /** Última acción pedida por la tabla; el detalle y la confirmación llegan en la Fase 5. */
  protected readonly lastAction = signal<TableAction<ResourceItem> | null>(null);

  protected changeResource(option: SelectOption): void {
    const match = RESOURCE_OPTIONS.find((item) => item.value === option.value);
    if (match) {
      this.lastAction.set(null);
      this.store.selectResource(match.value);
    }
  }
}
