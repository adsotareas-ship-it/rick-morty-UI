import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { createPlanet, project } from './planet';
import { createPlanetSurface, PlanetView } from './planet-surface';

/** Lo que espera antes de estallar si nadie toca el planeta. */
const WAIT_MS = 4800;

/** Lo que dura el estallido. */
const BURST_MS = 1100;

/** Lo que tardan los puntos en juntarse al principio. */
const GATHER_MS = 1300;

/** Lo que tarda en verse sólido después de juntarse los puntos. */
const SOLID_MS = 600;

/** Si un cuadro tarda más que esto, el computador va lento. */
const SLOW_FRAME_MS = 40;

/**
 * Entrada en 3D: unos puntos de luz forman un planeta que gira con el mouse y estalla al tocarlo.
 *
 * Es solo decorativa: los datos se piden mientras tanto. Se salta con un click o una tecla.
 */
@Component({
  selector: 'app-intro',
  templateUrl: './intro.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'fixed inset-0 z-10 flex cursor-pointer touch-none select-none flex-col items-center justify-end pb-[9vh] transition-colors delay-300 duration-700 motion-reduce:hidden',
    '[class]': "bursting() ? 'pointer-events-none bg-transparent' : 'bg-space'",
    'aria-hidden': 'true',
    '(click)': 'burst()',
    '(document:keydown)': 'burst()',
    '(document:pointermove)': 'follow($event)',
  },
})
export class Intro {
  /** Se emite cuando termina el estallido. */
  readonly finished = output<void>();

  protected readonly bursting = signal(false);

  private readonly surface = viewChild.required<ElementRef<HTMLCanvasElement>>('surface');
  private readonly sparks = viewChild.required<ElementRef<HTMLCanvasElement>>('sparks');
  private paintSurface: ((view: PlanetView) => void) | null = null;
  private readonly dots = createPlanet();
  private readonly startedAt = performance.now();
  private burstAt = 0;

  /** Giro actual, que persigue poco a poco al giro que pide el mouse. */
  private turn = { x: -0.28, y: 0 };
  private target = { x: -0.28, y: 0 };

  private timer = setTimeout(() => this.burst(), WAIT_MS);
  private frame = 0;

  /** Píxeles del lienzo por cada píxel de la página. Baja si el computador va lento. */
  private quality = Math.min(window.devicePixelRatio, 1.5);
  private lastFrameAt = 0;

  constructor() {
    afterNextRender(() => {
      this.paintSurface = createPlanetSurface(this.surface().nativeElement);
      this.draw();
    });

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      cancelAnimationFrame(this.frame);
    });
  }

  protected follow(event: PointerEvent): void {
    this.target = {
      x: -0.28 - (event.clientY / window.innerHeight - 0.5) * 0.35,
      y: (event.clientX / window.innerWidth - 0.5) * 3,
    };
  }

  protected burst(): void {
    if (this.bursting()) {
      return;
    }

    this.bursting.set(true);
    this.burstAt = performance.now();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.finished.emit(), BURST_MS);
  }

  /** Dibuja un cuadro y pide el siguiente. */
  private draw(): void {
    const canvas = this.sparks().nativeElement;
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    const now = performance.now();
    const time = now - this.startedAt;
    if (this.lastFrameAt && now - this.lastFrameAt > SLOW_FRAME_MS) {
      this.quality = Math.max(this.quality * 0.85, 0.6);
    }
    this.lastFrameAt = now;

    const ratio = this.quality;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    for (const layer of [canvas, this.surface().nativeElement]) {
      if (layer.width !== width || layer.height !== height) {
        layer.width = width;
        layer.height = height;
      }
    }

    const scattered = (1 - Math.min(time / GATHER_MS, 1)) ** 3;
    const burst = this.bursting() ? Math.min((now - this.burstAt) / BURST_MS, 1) : 0;

    this.turn.x += (this.target.x - this.turn.x) * 0.08;
    this.turn.y += (this.target.y - this.turn.y) * 0.08;
    const view: PlanetView = {
      centerX: width / 2,
      centerY: height * 0.42,
      radius: Math.min(width * 0.25, height * 0.29),
      turn: { x: this.turn.x, y: this.turn.y + time * 0.0002 + scattered * 3 },
      seconds: time / 1000,
      opacity: clamp((time - GATHER_MS * 0.7) / SOLID_MS) * clamp(1 - burst * 5),
    };

    this.paintSurface?.(view);
    this.drawSparks(context, view, 1 + scattered * 5 + burst ** 2 * 5, ratio);

    this.frame = requestAnimationFrame(() => this.draw());
  }

  /** Dibuja los puntos. Se apagan mientras se ve el planeta sólido. */
  private drawSparks(
    context: CanvasRenderingContext2D,
    view: PlanetView,
    spread: number,
    ratio: number,
  ): void {
    const { width, height } = context.canvas;
    const brightness = this.paintSurface ? 1 - view.opacity : 1;
    context.clearRect(0, 0, width, height);

    for (const dot of this.dots) {
      const point = project(dot, view.turn, spread);
      if (!point || brightness === 0) {
        continue;
      }

      // Los de atrás se ven tenues: así se nota cuál es el frente.
      context.globalAlpha = brightness * (point.z > 0 || this.bursting() ? 1 : 0.22);
      context.fillStyle = dot.color;
      context.beginPath();
      context.arc(
        view.centerX + point.x * view.radius,
        view.centerY + point.y * view.radius,
        Math.min(1.8 * point.scale, 7) * ratio,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
  }
}

/** Deja un número entre 0 y 1. */
function clamp(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}
