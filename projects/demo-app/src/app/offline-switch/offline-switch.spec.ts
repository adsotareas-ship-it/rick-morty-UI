import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ResourceStore } from '../resource-store';
import { offlineInterceptor, OfflineSwitch } from './offline-switch';

const URL = 'https://rickandmortyapi.com/api/character';
const RESPONSE = { info: {}, results: [{ id: 1, name: 'Rick Sanchez' }] };

describe('OfflineSwitch', () => {
  it('simula la caída del internet y permite recuperarse', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([offlineInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const fixture = TestBed.createComponent(OfflineSwitch);
    const store = TestBed.inject(ResourceStore);
    const http = TestBed.inject(HttpTestingController);
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    TestBed.tick();
    http.expectOne(URL).flush(RESPONSE);
    await fixture.whenStable();

    button?.click();
    await fixture.whenStable();

    http.expectNone(URL);
    expect(store.error()).toContain('No se pudo conectar');
    expect(button?.textContent).toContain('Volver a conectar');

    button?.click();
    store.reload();
    TestBed.tick();
    http.expectOne(URL).flush(RESPONSE);
    await fixture.whenStable();

    expect(store.error()).toBeNull();
    expect(store.rows()).toHaveLength(1);
  });
});
