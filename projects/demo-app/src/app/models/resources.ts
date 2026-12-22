/** Recurso que se puede explorar; coincide con la ruta de la API. */
export type ResourceType = 'character' | 'episode' | 'location';

/** Referencia a otro recurso dentro de una respuesta. */
export interface NamedLink {
  name: string;
  url: string;
}

/** Personaje, tal como lo devuelve `/character`. */
export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: NamedLink;
  location: NamedLink;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

/** Episodio, tal como lo devuelve `/episode`. */
export interface Episode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  created: string;
}

/** Lugar, tal como lo devuelve `/location`. */
export interface Location {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
  url: string;
  created: string;
}

/** Cualquiera de los tres tipos de registro. */
export type ResourceItem = Character | Episode | Location;

/** Respuesta paginada de la API. */
export interface ApiResponse<T> {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: T[];
}
