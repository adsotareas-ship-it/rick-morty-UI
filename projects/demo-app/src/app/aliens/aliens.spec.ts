import { TestBed } from '@angular/core/testing';
import { Aliens } from './aliens';

describe('Aliens', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function createAliens() {
    const fixture = TestBed.createComponent(Aliens);
    const element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    return { fixture, frame: () => element.style.backgroundPosition };
  }

  it('giran hacia el mouse, un cuadro a la vez', () => {
    const { fixture, frame } = createAliens();
    expect(frame()).toBe('50% 0%');

    document.dispatchEvent(new MouseEvent('pointermove', { clientX: window.innerWidth }));
    vi.advanceTimersByTime(40);
    fixture.detectChanges();
    expect(frame()).not.toBe('50% 0%');
    expect(frame()).not.toBe('100% 0%');

    vi.advanceTimersByTime(400);
    fixture.detectChanges();
    expect(frame()).toBe('100% 0%');
  });

  it('miran la tabla mientras hay una petición', () => {
    const { fixture, frame } = createAliens();

    fixture.componentRef.setInput('watching', true);
    fixture.detectChanges();

    expect(frame()).toBe('50% 100%');
  });
});
