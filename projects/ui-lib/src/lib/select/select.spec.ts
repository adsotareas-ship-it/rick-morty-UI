import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Select, SelectOption } from './select';

@Component({
  imports: [Select],
  template: `
    <ui-select
      label="Estado"
      [options]="options"
      [loading]="loading()"
      [(value)]="value"
      (selectionChange)="lastSelection = $event"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly options: SelectOption[] = [
    { label: 'Vivo', value: 'alive' },
    { label: 'Muerto', value: 'dead' },
  ];
  readonly loading = signal(false);
  readonly value = signal<string | null>(null);
  lastSelection: SelectOption | null = null;
}

describe('Select', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const select = element.querySelector('select') as HTMLSelectElement;
    return { fixture, host: fixture.componentInstance, element, select };
  }

  function choose(select: HTMLSelectElement, value: string): void {
    select.value = value;
    select.dispatchEvent(new Event('change'));
  }

  it('une la etiqueta con el select y muestra el placeholder sin selección', async () => {
    const { element, select } = await render();

    expect(element.querySelector('label')?.htmlFor).toBe(select.id);
    expect(select.selectedOptions[0].textContent?.trim()).toBe('Selecciona una opción');
  });

  it('actualiza el valor del padre y emite la opción completa', async () => {
    const { host, select } = await render();

    choose(select, 'dead');

    expect(host.value()).toBe('dead');
    expect(host.lastSelection).toEqual({ label: 'Muerto', value: 'dead' });
  });

  it('vuelve al placeholder cuando el padre reinicia el valor', async () => {
    const { fixture, host, select } = await render();
    choose(select, 'alive');
    await fixture.whenStable();

    host.value.set(null);
    await fixture.whenStable();

    expect(select.value).toBe('');
  });

  it('se bloquea mientras carga', async () => {
    const { fixture, host, element, select } = await render();

    host.loading.set(true);
    await fixture.whenStable();

    expect(select.disabled).toBe(true);
    expect(element.querySelector('.animate-spin')).not.toBeNull();
  });
});
