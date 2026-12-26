import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Table, TableAction, TableColumn } from './table';

interface Fruit {
  name: string;
  stock: number;
}

@Component({
  imports: [Table],
  template: `
    <ui-table
      [columns]="columns"
      [rows]="rows()"
      [loading]="loading()"
      [errorMessage]="error()"
      emptyMessage="Sin frutas"
      (actionTriggered)="actions.push($event)"
    >
      <span tableEmpty>dibujo</span>
      <button tableError type="button">Reintentar</button>
    </ui-table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly columns: TableColumn<Fruit>[] = [
    { key: 'name', header: 'Nombre' },
    { key: 'stock', header: 'Cantidad' },
  ];
  readonly rows = signal<Fruit[]>([{ name: 'Mango', stock: 3 }]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly actions: TableAction<Fruit>[] = [];
}

describe('Table', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const cells = () =>
      [...element.querySelectorAll('tbody td')].map((td) => td.textContent?.trim());
    return { fixture, host: fixture.componentInstance, element, cells };
  }

  it('pinta encabezados y celdas según las columnas', async () => {
    const { element, cells } = await render();

    expect(element.querySelectorAll('th')).toHaveLength(3);
    expect(cells().slice(0, 2)).toEqual(['Mango', '3']);
  });

  it('emite view y delete con la fila completa', async () => {
    const { host, element } = await render();

    element.querySelectorAll('button').forEach((button) => button.click());

    expect(host.actions).toEqual([
      { action: 'view', row: { name: 'Mango', stock: 3 } },
      { action: 'delete', row: { name: 'Mango', stock: 3 } },
    ]);
  });

  it('muestra esqueleto en lugar de datos mientras carga', async () => {
    const { fixture, host, element } = await render();

    host.loading.set(true);
    await fixture.whenStable();

    expect(element.querySelectorAll('.skeleton-row')).toHaveLength(5);
    expect(element.textContent).not.toContain('Mango');
  });

  it('muestra el error en lugar de datos', async () => {
    const { fixture, host, element } = await render();

    host.error.set('No se pudo conectar');
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('No se pudo conectar');
    expect(element.textContent).not.toContain('Mango');
    expect(element.textContent).toContain('Reintentar');
    expect(element.textContent).not.toContain('dibujo');
  });

  it('muestra el mensaje vacío cuando no hay filas', async () => {
    const { fixture, host, element } = await render();

    host.rows.set([]);
    await fixture.whenStable();

    expect(element.textContent).toContain('Sin frutas');
    expect(element.textContent).toContain('dibujo');
    expect(element.textContent).not.toContain('Reintentar');
  });
});
