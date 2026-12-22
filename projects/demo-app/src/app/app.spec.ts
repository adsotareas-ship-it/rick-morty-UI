import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

const API = 'https://rickandmortyapi.com/api';

function response(name: string) {
  return { info: { count: 1, pages: 1, next: null, prev: null }, results: [{ id: 1, name }] };
}

describe('App', () => {
  it('cambia de recurso, reinicia el filtro y actualiza la tabla', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    const element = fixture.nativeElement as HTMLElement;
    const choose = (index: number, value: string) => {
      const select = element.querySelectorAll('select')[index];
      select.value = value;
      select.dispatchEvent(new Event('change'));
      TestBed.tick();
    };

    TestBed.tick();
    http.expectOne(`${API}/character`).flush(response('Rick Sanchez'));
    await fixture.whenStable();
    expect(element.querySelector('tbody')?.textContent).toContain('Rick Sanchez');

    choose(1, 'dead');
    http.expectOne(`${API}/character?status=dead`).flush(response('Birdperson'));
    await fixture.whenStable();

    choose(0, 'episode');
    http.expectOne(`${API}/episode`).flush(response('Pilot'));
    await fixture.whenStable();

    const status = element.querySelectorAll('select')[1];
    expect(status.value).toBe('');
    expect(status.disabled).toBe(true);
    expect(element.querySelector('tbody')?.textContent).toContain('Pilot');
    http.verify();
  });
});
