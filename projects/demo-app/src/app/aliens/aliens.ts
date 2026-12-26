import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

/** Columnas de la imagen: hacia dónde miran, de izquierda a derecha. */
const COLUMNS = 13;

/** Filas de la imagen: qué están haciendo. */
const ROWS = { looking: 0, blinking: 1, watching: 2 };

/** Tiempo entre un cuadro y el siguiente. */
const FRAME_MS = 40;

/** Cada cuánto parpadean y, si nadie mueve el mouse, cada cuánto miran a otro lado. */
const BLINK_MS = 4200;
const WANDER_MS = 3000;

/**
 * Dos extraterrestres que se asoman por detrás de la tabla y siguen el mouse con la mirada.
 *
 * Funciona como un folioscopio: `aliens.avif` tiene todos los cuadros y aquí se elige cuál se ve.
 */
@Component({
  selector: 'app-aliens',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block bg-[length:1300%_300%]',
    style: 'background-image: url(aliens.avif)',
    '[style.background-position]': 'position()',
    'aria-hidden': 'true',
    '(document:pointermove)': 'follow($event)',
  },
})
export class Aliens {
  /** Miran la tabla con los ojos encendidos, por ejemplo durante una petición. */
  readonly watching = input(false);

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly column = signal(Math.floor(COLUMNS / 2));
  private readonly blinking = signal(false);

  /** Columna a la que quieren llegar; avanzan un cuadro a la vez para que el giro sea suave. */
  private target = this.column();
  private movedAt = 0;

  /** Parte de la imagen que se ve, en porcentaje. */
  protected readonly position = computed(() => {
    const row = this.watching() ? ROWS.watching : this.blinking() ? ROWS.blinking : ROWS.looking;
    return `${(this.column() / (COLUMNS - 1)) * 100}% ${row * 50}%`;
  });

  constructor() {
    // Las pruebas corren sin matchMedia, por eso el "?.".
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const timers = [
      setInterval(() => this.turn(), FRAME_MS),
      setInterval(() => this.blink(), BLINK_MS),
      setInterval(() => this.wander(), WANDER_MS),
    ];
    inject(DestroyRef).onDestroy(() => timers.forEach(clearInterval));
  }

  protected follow(event: PointerEvent): void {
    const { left, width } = this.element.getBoundingClientRect();
    const distance = (event.clientX - left - width / 2) / (window.innerWidth / 2);
    this.lookAt(distance);
    this.movedAt = Date.now();
  }

  /** Elige hacia dónde mirar: -1 es la izquierda, 0 el frente y 1 la derecha. */
  private lookAt(direction: number): void {
    const side = Math.min(Math.max(direction, -1), 1);
    this.target = Math.round(((side + 1) / 2) * (COLUMNS - 1));
  }

  private turn(): void {
    this.column.update((column) => column + Math.sign(this.target - column));
  }

  private blink(): void {
    this.blinking.set(true);
    setTimeout(() => this.blinking.set(false), 130);
  }

  private wander(): void {
    if (Date.now() - this.movedAt > WANDER_MS) {
      this.lookAt(Math.random() * 2 - 1);
    }
  }
}
