import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ResourceStore } from './resource-store';

const API = 'https://rickandmortyapi.com/api';

const RESPONSE = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [{ id: 1, name: 'Rick Sanchez' }],
};

describe('ResourceStore', () => {
  let store: ResourceStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(ResourceStore);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });

  afterEach(() => http.verify({ ignoreCancelled: true }));

  function settle(): Promise<void> {
    return TestBed.inject(ApplicationRef).whenStable();
  }

  it('al empezar pide los personajes', async () => {
    expect(store.loading()).toBe(true);

    http.expectOne(`${API}/character`).flush(RESPONSE);
    await settle();

    expect(store.loading()).toBe(false);
    expect(store.rows()).toHaveLength(1);
  });

  it('pide de nuevo con el status y cancela la petición anterior', async () => {
    const first = http.expectOne(`${API}/character`);

    store.setStatus('dead');
    TestBed.tick();

    expect(first.cancelled).toBe(true);
    http.expectOne(`${API}/character?status=dead`).flush(RESPONSE);
    await settle();
  });

  it('al cambiar de recurso reinicia el filtro', async () => {
    http.expectOne(`${API}/character`);
    store.setStatus('dead');
    TestBed.tick();
    http.expectOne(`${API}/character?status=dead`);

    store.selectResource('episode');
    TestBed.tick();

    expect(store.status()).toBeNull();
    expect(store.supportsStatus()).toBe(false);
    http.expectOne(`${API}/episode`).flush(RESPONSE);
    await settle();
  });

  it('quita un registro y lo recuerda al volver al recurso', async () => {
    const results = [
      { id: 1, url: `${API}/character/1` },
      { id: 2, url: `${API}/character/2` },
    ];
    http.expectOne(`${API}/character`).flush({ ...RESPONSE, results });
    await settle();

    store.remove(store.rows()[0]);
    expect(store.rows().map((item) => item.id)).toEqual([2]);

    store.selectResource('episode');
    TestBed.tick();
    http.expectOne(`${API}/episode`).flush(RESPONSE);
    await settle();
    store.selectResource('character');
    TestBed.tick();
    http.expectOne(`${API}/character`).flush({ ...RESPONSE, results });
    await settle();

    expect(store.rows().map((item) => item.id)).toEqual([2]);
  });

  it('muestra un mensaje si la petición falla', async () => {
    http.expectOne(`${API}/character`).flush(null, { status: 500, statusText: 'Server Error' });
    await settle();

    expect(store.error()).toContain('No se pudo conectar');
    expect(store.rows()).toHaveLength(0);
  });

  it('trata el 404 como lista vacía, no como error', async () => {
    http.expectOne(`${API}/character`).flush(null, { status: 404, statusText: 'Not Found' });
    await settle();

    expect(store.error()).toBeNull();
    expect(store.rows()).toHaveLength(0);
  });
});
