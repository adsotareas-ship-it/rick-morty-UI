import { TestBed } from '@angular/core/testing';
import { Intro } from './intro';
import { project } from './planet';

describe('Intro', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // jsdom no dibuja en canvas.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function createIntro() {
    const fixture = TestBed.createComponent(Intro);
    const finished = vi.fn();
    fixture.componentInstance.finished.subscribe(finished);
    fixture.detectChanges();
    return { element: fixture.nativeElement as HTMLElement, finished };
  }

  it('estalla con un click y avisa una sola vez', () => {
    const { element, finished } = createIntro();

    element.click();
    element.click();
    expect(finished).not.toHaveBeenCalled();

    vi.advanceTimersByTime(10_000);
    expect(finished).toHaveBeenCalledTimes(1);
  });

  it('termina sola si nadie la toca', () => {
    const { finished } = createIntro();

    vi.advanceTimersByTime(10_000);
    expect(finished).toHaveBeenCalledTimes(1);
  });

  it('dibuja más grande lo que está más cerca', () => {
    const still = { x: 0, y: 0 };
    const near = project({ x: 0, y: 0, z: 1, color: '' }, still, 1);
    const far = project({ x: 0, y: 0, z: -1, color: '' }, still, 1);

    expect(near!.scale).toBeGreaterThan(far!.scale);
  });
});
