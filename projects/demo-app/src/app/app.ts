import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  Button,
  ButtonSize,
  ButtonVariant,
  Card,
  CardElevation,
  Select,
  SelectOption,
  Table,
  TableAction,
  TableColumn,
} from 'ui-lib';

/** Datos de ejemplo, temporales hasta conectar la API. */
interface SampleRow {
  name: string;
  species: string;
  status: string;
}

type TableState = 'datos' | 'cargando' | 'vacía' | 'error';

@Component({
  selector: 'app-root',
  imports: [Button, Card, Select, Table],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly variants: readonly ButtonVariant[] = ['primary', 'secondary', 'danger'];
  protected readonly sizes: readonly ButtonSize[] = ['sm', 'md', 'lg'];
  protected readonly elevations: readonly CardElevation[] = ['flat', 'raised', 'outlined'];

  protected readonly loading = signal(false);
  protected readonly clicks = signal(0);
  protected readonly headerClicks = signal(0);

  protected readonly statusOptions: SelectOption[] = [
    { label: 'Vivo', value: 'alive' },
    { label: 'Muerto', value: 'dead' },
    { label: 'Desconocido', value: 'unknown' },
  ];
  protected readonly status = signal<string | null>(null);
  protected readonly lastSelection = signal<SelectOption | null>(null);

  protected readonly columns: TableColumn<SampleRow>[] = [
    { key: 'name', header: 'Nombre' },
    { key: 'species', header: 'Especie' },
    { key: 'status', header: 'Estado' },
  ];
  private readonly sampleRows: SampleRow[] = [
    { name: 'Rick Sanchez', species: 'Human', status: 'Alive' },
    { name: 'Birdperson', species: 'Bird-Person', status: 'Dead' },
  ];
  protected readonly tableStates: readonly TableState[] = ['datos', 'cargando', 'vacía', 'error'];
  protected readonly tableState = signal<TableState>('datos');
  protected readonly rows = computed(() => (this.tableState() === 'vacía' ? [] : this.sampleRows));
  protected readonly lastAction = signal<TableAction<SampleRow> | null>(null);

  protected toggleLoading(): void {
    this.loading.update((value) => !value);
  }

  protected countClick(): void {
    this.clicks.update((value) => value + 1);
  }

  protected countHeaderClick(): void {
    this.headerClicks.update((value) => value + 1);
  }
}
