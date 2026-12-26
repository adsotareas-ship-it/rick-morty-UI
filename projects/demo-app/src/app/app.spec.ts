import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

const API = 'https://rickandmortyapi.com/api';

const EPISODE = {
  id: 1,
  name: 'Pilot',
  air_date: 'December 2, 2013',
  episode: 'S01E01',
  characters: [`${API}/character/1`, `${API}/character/2`],
  url: `${API}/episode/1`,
  created: '2017-11-10T12:56:33.798Z',
};

function response(item: object) {
  return { info: { count: 1, pages: 1, next: null, prev: null }, results: [item] };
}

describe('App', () => {
  beforeEach(() => {
    // El navegador simulado de las pruebas no sabe abrir ni cerrar un <dialog>.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  function render() {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    const element = fixture.nativeElement as HTMLElement;
    const press = async (label: string, root: ParentNode | null = element) => {
      [...(root?.querySelectorAll('button') ?? [])]
        .find((button) => button.textContent?.trim() === label)
        ?.click();
      await fixture.whenStable();
    };
    return { fixture, http, element, press, dialog: () => element.querySelector('dialog') };
  }

  it('cambia de recurso, reinicia el filtro y actualiza la tabla', async () => {
    const { fixture, http, element } = render();
    const choose = (index: number, value: string) => {
      const select = element.querySelectorAll('select')[index];
      select.value = value;
      select.dispatchEvent(new Event('change'));
      TestBed.tick();
    };

    TestBed.tick();
    http.expectOne(`${API}/character`).flush(response({ id: 1, name: 'Rick Sanchez' }));
    await fixture.whenStable();
    expect(element.querySelector('tbody')?.textContent).toContain('Rick Sanchez');

    choose(1, 'dead');
    http.expectOne(`${API}/character?status=dead`).flush(response({ id: 8, name: 'Birdperson' }));
    await fixture.whenStable();

    choose(0, 'episode');
    http.expectOne(`${API}/episode`).flush(response(EPISODE));
    await fixture.whenStable();

    const status = element.querySelectorAll('select')[1];
    expect(status.value).toBe('');
    expect(status.disabled).toBe(true);
    expect(element.querySelector('tbody')?.textContent).toContain('Pilot');
    http.verify();
  });

  it('«Ver detalle» abre todos los campos y se puede cerrar', async () => {
    const { fixture, http, press, dialog } = render();
    TestBed.tick();
    http.expectOne(`${API}/character`).flush(response(EPISODE));
    await fixture.whenStable();

    await press('Ver detalle');

    expect(dialog()?.open).toBe(true);
    for (const text of ['Pilot', 'S01E01', 'December 2, 2013', '2 (n.º 1, 2)', EPISODE.url]) {
      expect(dialog()?.textContent).toContain(text);
    }

    await press('Cerrar', dialog());
    expect(dialog()).toBeNull();
  });

  it('«Eliminar» pide confirmación antes de quitar la fila', async () => {
    const { fixture, http, element, press, dialog } = render();
    TestBed.tick();
    http.expectOne(`${API}/character`).flush(response(EPISODE));
    await fixture.whenStable();
    const table = () => element.querySelector('tbody')?.textContent;

    await press('Eliminar');
    await press('Cancelar', dialog());
    expect(dialog()).toBeNull();
    expect(table()).toContain('Pilot');

    await press('Eliminar');
    await press('Eliminar', dialog());
    expect(dialog()).toBeNull();
    expect(table()).not.toContain('Pilot');
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Eliminaste «Pilot»');
  });
});
