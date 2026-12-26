import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Ufo } from '../ufo/ufo';

/** Posición de una estrella, en porcentaje del ancho y del alto. */
interface Star {
  x: number;
  y: number;
}

/**
 * Crea estrellas al azar alrededor de una franja diagonal, como la Vía Láctea.
 * Cuanto menor es `spread`, más juntas quedan.
 */
function createStars(count: number, spread: number): Star[] {
  return Array.from({ length: count }, () => {
    const x = Math.random() * 100;
    const distance = (Math.random() + Math.random() - 1) * spread;
    return { x, y: 100 - x + distance };
  });
}

/** Fondo de galaxia. Estrellas y ovnis se mueven con el mouse: lo cercano, más que lo lejano. */
@Component({
  selector: 'app-galaxy',
  imports: [Ufo],
  templateUrl: './galaxy.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pointer-events-none fixed inset-0 overflow-hidden',
    'aria-hidden': 'true',
    '(document:pointermove)': 'follow($event)',
  },
})
export class Galaxy {
  /** Posición del mouse: 0 es el centro de la pantalla y ±0.5 son los bordes. */
  protected readonly pointer = signal({ x: 0, y: 0 });

  /** Capas de la más lejana a la más cercana; `shift` son los píxeles que recorre cada una. */
  protected readonly layers = [
    { stars: createStars(320, 40), shift: 20, look: 'h-0.5 w-0.5 bg-coat/70' },
    { stars: createStars(90, 120), shift: 60, look: 'h-[3px] w-[3px] bg-rick' },
    { stars: createStars(24, 140), shift: 140, look: 'h-1 w-1 bg-coat' },
  ];

  /** Ovnis a los lados de la tabla y uno que cruza por detrás. Solo caben en pantallas anchas. */
  protected readonly ufos = [
    {
      place: 'left-[calc((100vw-60rem)/4)] top-[40%] w-[clamp(8rem,11vw,13rem)]',
      motion: 'motion-safe:animate-ufo-hover',
      delay: 0,
      beam: true,
      shift: 50,
    },
    {
      place: 'left-[calc(100vw-(100vw-60rem)/4)] top-[62%] w-[clamp(7rem,9vw,11rem)]',
      motion: 'motion-safe:animate-ufo-hover',
      delay: -2.5,
      beam: true,
      shift: 35,
    },
    {
      place: 'left-[calc((100vw-60rem)/4+1rem)] top-[80%] w-[clamp(5rem,6vw,7rem)]',
      motion: 'motion-safe:animate-ufo-hover',
      delay: -1.2,
      beam: true,
      shift: 25,
    },
    {
      place: 'left-[calc(100vw-(100vw-60rem)/4)] top-[32%] w-[clamp(4.5rem,5vw,6rem)]',
      motion: 'motion-safe:animate-ufo-hover',
      delay: -3.8,
      beam: false,
      shift: 15,
    },
    {
      place: 'left-0 top-3/4 w-24',
      motion: 'motion-safe:animate-ufo-fly motion-reduce:hidden',
      delay: 0,
      beam: false,
      shift: 20,
    },
  ];

  /** Meteoritos: `every` es cada cuántos segundos cae y `delay`, cuándo cae por primera vez. */
  protected readonly meteors = [
    { place: 'left-[96%] top-[4%]', every: 17, delay: 4 },
    { place: 'left-[58%] -top-[4%]', every: 23, delay: 11 },
    { place: 'left-[104%] top-[38%]', every: 31, delay: 18 },
  ];

  /** Desplaza un elemento al contrario del mouse, para dar sensación de profundidad. */
  protected drift(shift: number): string {
    const { x, y } = this.pointer();
    return `translate(${-x * shift}px, ${-y * shift}px)`;
  }

  protected follow(event: PointerEvent): void {
    this.pointer.set({
      x: event.clientX / window.innerWidth - 0.5,
      y: event.clientY / window.innerHeight - 0.5,
    });
  }
}
