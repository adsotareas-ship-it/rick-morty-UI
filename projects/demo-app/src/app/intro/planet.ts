/** Punto de luz en el espacio. El planeta tiene radio 1 y su centro es (0, 0, 0). */
export interface Dot {
  x: number;
  y: number;
  z: number;
  color: string;
}

/** Agua, tierra y anillo, parecidos a los del planeta sólido. */
const SEA = '#3f86c9';
const LAND = '#8fbf7a';
const RING = '#ead9b5';

const GLOBE_DOTS = 1800;
const RING_DOTS = 900;

/** Girar siempre este ángulo reparte los puntos sin que se amontonen, como en un girasol. */
const GOLDEN_ANGLE = 2.39996;

/** Distancia entre la cámara y el centro del planeta. */
const CAMERA = 4;

/** Crea los puntos de la esfera y los del anillo. */
export function createPlanet(): Dot[] {
  const globe = Array.from({ length: GLOBE_DOTS }, (_, i) => {
    const y = 1 - (2 * i + 1) / GLOBE_DOTS;
    const radius = Math.sqrt(1 - y * y);
    const angle = i * GOLDEN_ANGLE;
    const isLand = Math.sin(2 * angle + 4 * y) + Math.cos(3 * angle - 5 * y) > 0.4;

    return {
      x: radius * Math.cos(angle),
      y,
      z: radius * Math.sin(angle),
      color: isLand ? LAND : SEA,
    };
  });

  const ring = Array.from({ length: RING_DOTS }, (_, i) => {
    const radius = 1.4 + 0.45 * ((i * 0.7549) % 1);
    const angle = i * GOLDEN_ANGLE;

    return { x: radius * Math.cos(angle), y: 0, z: radius * Math.sin(angle), color: RING };
  });

  return [...globe, ...ring];
}

/**
 * Pasa un punto de 3D a 2D: lo gira y luego lo agranda si está cerca de la cámara.
 * Devuelve `null` si el punto ya pasó por detrás de la cámara.
 */
export function project(dot: Dot, turn: { x: number; y: number }, spread: number) {
  const x = dot.x * Math.cos(turn.y) + dot.z * Math.sin(turn.y);
  const depth = dot.z * Math.cos(turn.y) - dot.x * Math.sin(turn.y);
  const y = dot.y * Math.cos(turn.x) - depth * Math.sin(turn.x);
  const z = (depth * Math.cos(turn.x) + dot.y * Math.sin(turn.x)) * spread;

  if (z >= CAMERA - 0.2) {
    return null;
  }

  const scale = CAMERA / (CAMERA - z);
  return { x: x * spread * scale, y: y * spread * scale, z, scale };
}
