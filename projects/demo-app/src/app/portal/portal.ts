import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Portal decorativo; gira mientras `spinning` sea `true`. */
@Component({
  selector: 'app-portal',
  templateUrl: './portal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class Portal {
  /** Hace girar el portal, por ejemplo durante una petición. */
  readonly spinning = input(false);
}
