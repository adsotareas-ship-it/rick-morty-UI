import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ResourceItem } from '../models/resources';

/** Muestra todos los campos de un personaje, un episodio o un lugar. */
@Component({
  selector: 'app-resource-detail',
  imports: [DatePipe],
  templateUrl: './resource-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourceDetail {
  /** Registro que se muestra. */
  readonly item = input.required<ResourceItem>();

  // Cada tipo tiene un campo que los otros no: con "in", TypeScript sabe cuál es.
  protected readonly character = computed(() => {
    const item = this.item();
    return 'species' in item ? item : null;
  });

  protected readonly episode = computed(() => {
    const item = this.item();
    return 'air_date' in item ? item : null;
  });

  protected readonly location = computed(() => {
    const item = this.item();
    return 'dimension' in item ? item : null;
  });

  /** Convierte `['.../episode/1', '.../episode/2']` en `'2 (n.º 1, 2)'`. */
  protected summarize(urls: string[]): string {
    const ids = urls.map((url) => url.split('/').pop());
    return ids.length > 0 ? `${ids.length} (n.º ${ids.join(', ')})` : 'Ninguno';
  }
}
