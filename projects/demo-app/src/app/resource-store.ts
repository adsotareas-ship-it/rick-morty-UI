import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { computed, Service, signal } from '@angular/core';
import { ApiResponse, ResourceItem, ResourceType } from './models/resources';

const API_URL = 'https://rickandmortyapi.com/api';

/** Estado del explorador: recurso activo, filtro, registros, carga y error. */
@Service()
export class ResourceStore {
  private readonly activeResource = signal<ResourceType>('character');
  private readonly statusFilter = signal<string | null>(null);
  private readonly removedUrls = signal<readonly string[]>([]);

  /** Recurso activo. */
  readonly resource = this.activeResource.asReadonly();

  /** Filtro de status aplicado; `null` significa sin filtro. */
  readonly status = this.statusFilter.asReadonly();

  /** La API solo permite filtrar por status los personajes. */
  readonly supportsStatus = computed(() => this.resource() === 'character');

  // Se vuelve a pedir solo cuando cambia un signal leído aquí; la petición anterior se cancela.
  private readonly request = httpResource<ApiResponse<ResourceItem>>(() => {
    const params: Record<string, string> = {};
    const status = this.status();
    if (status) {
      params['status'] = status;
    }
    return { url: `${API_URL}/${this.resource()}`, params };
  });

  /** Registros del recurso activo, sin los eliminados. */
  readonly rows = computed<readonly ResourceItem[]>(() => {
    const items = this.request.hasValue() ? this.request.value().results : [];
    return items.filter((item) => !this.removedUrls().includes(item.url));
  });

  /** `true` mientras hay una petición en curso. */
  readonly loading = this.request.isLoading;

  /** Mensaje de error, o `null`. Un 404 significa "sin resultados", no un fallo. */
  readonly error = computed(() => {
    const error = this.request.error();
    if (!error || (error instanceof HttpErrorResponse && error.status === 404)) {
      return null;
    }
    return 'No se pudo conectar con la API. Revisa tu conexión e inténtalo de nuevo.';
  });

  /** Cambia de recurso y reinicia el filtro. */
  selectResource(resource: ResourceType): void {
    this.statusFilter.set(null);
    this.activeResource.set(resource);
  }

  /** Aplica o quita el filtro de status. Se ignora si el recurso no lo admite. */
  setStatus(status: string | null): void {
    if (this.supportsStatus()) {
      this.statusFilter.set(status);
    }
  }

  /** Quita un registro de la lista. La API es de solo lectura: vuelve al recargar la página. */
  remove(item: ResourceItem): void {
    this.removedUrls.update((urls) => [...urls, item.url]);
  }

  /** Repite la última petición. */
  reload(): void {
    this.request.reload();
  }
}
