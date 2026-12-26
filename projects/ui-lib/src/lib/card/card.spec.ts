import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Card } from './card';

@Component({
  imports: [Card],
  template: `
    <ui-card
      title="Rick"
      [subtitle]="subtitle()"
      [interactive]="interactive()"
      (headerClicked)="clicks = clicks + 1"
    >
      <p>Contenido proyectado</p>
    </ui-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly subtitle = signal<string | null>(null);
  readonly interactive = signal(true);
  clicks = 0;
}

describe('Card', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('proyecta el contenido y emite headerClicked', async () => {
    const { fixture, element } = await render();

    element.querySelector('button')?.click();

    expect(element.querySelector('p')?.textContent).toBe('Contenido proyectado');
    expect(fixture.componentInstance.clicks).toBe(1);
  });

  it('no deja el atributo title en la etiqueta (evita el tooltip nativo)', async () => {
    const { element } = await render();

    expect(element.querySelector('ui-card')?.getAttribute('title')).toBeNull();
  });

  it('muestra el subtítulo solo cuando existe', async () => {
    const { fixture, element } = await render();
    expect(element.querySelectorAll('header span')).toHaveLength(1);

    fixture.componentInstance.subtitle.set('Humano');
    await fixture.whenStable();

    expect(element.querySelectorAll('header span')).toHaveLength(2);
  });

  it('sin interactive el encabezado es texto, no un botón', async () => {
    const { fixture, element } = await render();

    fixture.componentInstance.interactive.set(false);
    await fixture.whenStable();

    expect(element.querySelector('header button')).toBeNull();
    expect(element.querySelector('header')?.textContent).toContain('Rick');
  });
});
