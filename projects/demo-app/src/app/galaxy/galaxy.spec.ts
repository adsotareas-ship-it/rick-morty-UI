import { TestBed } from '@angular/core/testing';
import { Galaxy } from './galaxy';

describe('Galaxy', () => {
  it('mueve las estrellas cuando se mueve el mouse', async () => {
    const fixture = TestBed.createComponent(Galaxy);
    await fixture.whenStable();
    const layers = () =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('div')].map(
        (layer) => layer.style.transform,
      );
    const before = layers();

    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 0, clientY: 0 }));
    await fixture.whenStable();

    expect(layers()).not.toEqual(before);
    // En la esquina superior izquierda, la capa más cercana recorre la mitad de sus 140 px.
    expect(layers()).toContain('translate(70px, 70px)');
  });
});
