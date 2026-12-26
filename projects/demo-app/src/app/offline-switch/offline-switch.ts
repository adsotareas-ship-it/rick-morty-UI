import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, Service, signal } from '@angular/core';
import { switchMap, throwError, timer } from 'rxjs';
import { Button } from 'ui-lib';
import { ResourceStore } from '../resource-store';

/** Lo que tarda en fallar una petición, para que se alcance a ver el estado de carga. */
const FAILURE_MS = 600;

/** Recuerda si se está simulando una caída del internet. */
@Service()
export class OfflineMode {
  private readonly simulated = signal(false);

  /** `true` mientras se simula que no hay conexión. */
  readonly active = this.simulated.asReadonly();

  /** Corta la conexión simulada o la recupera. */
  toggle(): void {
    this.simulated.update((active) => !active);
  }
}

/** Con la simulación activa, las peticiones fallan como cuando no hay conexión: con estado 0. */
export const offlineInterceptor: HttpInterceptorFn = (request, next) => {
  if (!inject(OfflineMode).active()) {
    return next(request);
  }
  const error = new HttpErrorResponse({ status: 0, url: request.url });
  return timer(FAILURE_MS).pipe(switchMap(() => throwError(() => error)));
};

/** Botón para ver el estado de error de la tabla sin desconectar el equipo. */
@Component({
  selector: 'app-offline-switch',
  imports: [Button],
  template: `
    <ui-button
      size="sm"
      [label]="mode.active() ? 'Volver a conectar' : 'Simular sin internet'"
      [variant]="mode.active() ? 'primary' : 'secondary'"
      (clicked)="toggle()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfflineSwitch {
  private readonly store = inject(ResourceStore);
  protected readonly mode = inject(OfflineMode);

  /** Al cortar, repite la petición para que falle. Al volver, el usuario pulsa «Reintentar». */
  protected toggle(): void {
    this.mode.toggle();
    if (this.mode.active()) {
      this.store.reload();
    }
  }
}
