import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Button, Select, SelectOption, Table, TableAction, TableColumn } from 'ui-lib';
import { Modal } from './modal/modal';
import { ResourceItem, ResourceType } from './models/resources';
import { Portal } from './portal/portal';
import { ResourceDetail } from './resource-detail/resource-detail';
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
  imports: [Button, Modal, Portal, ResourceDetail, Select, Table],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly store = inject(ResourceStore);

  protected readonly resourceOptions = RESOURCE_OPTIONS;
  protected readonly statusOptions = STATUS_OPTIONS;
  protected readonly columns = computed(() => COLUMNS[this.store.resource()]);

  /** Acción en curso; mientras no sea `null` hay una ventana abierta. */
  protected readonly activeAction = signal<TableAction<ResourceItem> | null>(null);

  /** Aviso tras eliminar un registro. */
  protected readonly notice = signal('');

  protected changeResource(option: SelectOption): void {
    const match = RESOURCE_OPTIONS.find((item) => item.value === option.value);
    if (match) {
      this.notice.set('');
      this.store.selectResource(match.value);
    }
  }

  protected confirmDelete(item: ResourceItem): void {
    this.store.remove(item);
    this.notice.set(`Eliminaste «${item.name}».`);
    this.activeAction.set(null);
  }
}
