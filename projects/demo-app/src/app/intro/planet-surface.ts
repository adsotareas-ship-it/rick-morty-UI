/** Lo que necesita la tarjeta gráfica para pintar un cuadro. Las medidas van en píxeles del lienzo. */
export interface PlanetView {
  centerX: number;
  centerY: number;
  radius: number;
  turn: { x: number; y: number };
  seconds: number;
  opacity: number;
}

/** Dos triángulos que cubren todo el lienzo. */
const SCREEN = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);

const VERTEX_SHADER = `
  attribute vec2 corner;
  void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`;

/**
 * Programa que corre en la tarjeta gráfica, una vez por píxel. Lanza un rayo desde la cámara
 * y pregunta qué toca: el planeta, el anillo o el espacio.
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 center;
  uniform float radius;
  uniform float canvasHeight;
  uniform vec2 turn;
  uniform float seconds;
  uniform float opacity;

  const vec3 SUN = vec3(-0.62, -0.42, 0.66);
  const float RING_START = 1.4;
  const float RING_END = 1.85;

  // Ruido: números al azar que cambian con suavidad. Con él se dibujan continentes y nubes.
  float random(vec3 p) { return fract(sin(dot(p, vec3(41.7, 289.1, 113.5))) * 23758.3); }

  float noise(vec3 p) {
    vec3 cell = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    vec2 o = vec2(0.0, 1.0);
    vec4 back = vec4(random(cell), random(cell + o.yxx), random(cell + o.xyx), random(cell + o.yyx));
    vec4 front = vec4(random(cell + o.xxy), random(cell + o.yxy), random(cell + o.xyy), random(cell + o.yyy));
    vec4 depth = mix(back, front, f.z);
    vec2 row = mix(depth.xz, depth.yw, f.x);
    return mix(row.x, row.y, f.y);
  }

  // Suma ruido grande y pequeño, para que haya costas con detalle.
  float detail(vec3 p) {
    float total = 0.0;
    float size = 0.5;
    for (int i = 0; i < 7; i++) {
      total += noise(p) * size;
      p = p.yzx * 2.03 + 7.1;
      size *= 0.5;
    }
    return total;
  }

  // Altura del terreno: continentes grandes y, sobre la tierra, cordilleras.
  float terrain(vec3 p) {
    float base = detail(p * 1.7 + 0.9 * noise(p * 2.3 + 4.0) + 3.7);
    float ridges = 1.0 - abs(2.0 * noise(p * 7.0) - 1.0) + 0.5 * (1.0 - abs(2.0 * noise(p * 17.0) - 1.0));
    return base + 0.075 * ridges * ridges * smoothstep(0.5, 0.6, base);
  }

  // Cuánta nube hay en un punto, de 0 a 1.
  float cloudCover(vec3 p) {
    vec3 q = p * 2.1 + vec3(seconds * 0.02, 0.0, seconds * 0.012);
    q += 1.2 * vec3(noise(q + 1.0), noise(q + 9.0), noise(q + 17.0));
    return smoothstep(0.49, 0.74, detail(q * 1.5));
  }

  // Pasa de la pantalla al planeta sin girar, para que el dibujo gire con él.
  vec3 toPlanet(vec3 p) {
    float y = p.y * cos(turn.x) + p.z * sin(turn.x);
    float depth = p.z * cos(turn.x) - p.y * sin(turn.x);
    return vec3(p.x * cos(turn.y) - depth * sin(turn.y), y, depth * cos(turn.y) + p.x * sin(turn.y));
  }

  float ringDensity(float distance) {
    float edge = smoothstep(RING_START, RING_START + 0.03, distance)
      * (1.0 - smoothstep(RING_END - 0.04, RING_END, distance));
    float gap = 1.0 - 0.85 * smoothstep(0.02, 0.008, abs(distance - 1.68));
    float bands = 0.45 + 0.55 * noise(vec3(distance * 46.0, 0.0, 0.0));
    return edge * gap * bands;
  }

  vec3 paintSurface(vec3 point, vec3 view, vec3 sun, vec3 ringAxis) {
    vec3 place = toPlanet(point);
    vec3 toSun = toPlanet(sun);
    float light = dot(point, sun);
    float height = terrain(place);
    float land = smoothstep(0.5, 0.508, height);

    // Relieve: mide la altura a los lados para saber hacia dónde se inclina el suelo.
    vec3 east = normalize(cross(place, vec3(0.0, 1.0, 0.05)));
    vec3 north = cross(place, east);
    float step = 0.007;
    vec3 slope = east * (terrain(place + east * step) - height) + north * (terrain(place + north * step) - height);
    vec3 ground = normalize(place - slope / step * 0.13 * land);
    float day = max(dot(ground, toSun), 0.0) * smoothstep(-0.05, 0.15, light);

    // Colores: agua clara en la costa, bosque, desierto cerca del ecuador, roca y nieve.
    float latitude = abs(place.y);
    float dry = smoothstep(0.35, 0.62, noise(place * 3.3 + 20.0) + 0.25 * (0.4 - latitude));
    vec3 deep = vec3(0.006, 0.035, 0.12);
    vec3 shallow = vec3(0.02, 0.22, 0.30);
    vec3 forest = vec3(0.055, 0.13, 0.04);
    vec3 desert = vec3(0.42, 0.30, 0.15);
    vec3 ocean = mix(deep, shallow, smoothstep(0.42, 0.505, height));
    vec3 soil = mix(forest, desert, dry);
    soil = mix(soil, vec3(0.24, 0.20, 0.16), smoothstep(0.60, 0.70, height));
    soil = mix(soil, vec3(0.80, 0.82, 0.86), smoothstep(0.72, 0.80, height + 0.12 * latitude));
    float ice = smoothstep(0.88, 0.93, latitude + 0.5 * (height - 0.5));
    vec3 color = mix(mix(ocean, soil, land), vec3(0.72, 0.80, 0.88), ice);

    // Nubes: "ahead" es la nube que está entre este punto y el sol, y por eso le hace sombra.
    float clouds = cloudCover(place);
    float ahead = cloudCover(normalize(place + toSun * 0.03));
    color *= day * (1.0 - 0.7 * ahead);

    // Reflejo del sol en el agua, roto por las olas.
    float waves = 0.75 + 0.5 * noise(place * 60.0);
    float mirror = max(dot(reflect(-sun, point), view), 0.0);
    float shine = (0.55 * pow(mirror, 120.0) + 0.12 * pow(mirror, 14.0)) * waves;
    color += vec3(1.0, 0.88, 0.70) * shine * (1.0 - land) * (1.0 - ice) * (1.0 - ahead);

    float cloudLight = smoothstep(-0.08, 0.75, light) * (1.0 - 0.45 * ahead * (1.0 - 0.6 * clouds));
    color = mix(color, vec3(0.86, 0.88, 0.92) * cloudLight, clouds * 0.92);

    // Sombra del anillo sobre el planeta.
    float toRing = -dot(point, ringAxis) / dot(sun, ringAxis);
    float shadow = toRing > 0.0 ? ringDensity(length(point + sun * toRing)) : 0.0;
    color *= 1.0 - 0.6 * shadow;

    // Atardecer: tono naranja en la franja entre el día y la noche.
    float dusk = smoothstep(-0.12, 0.06, light) * (1.0 - smoothstep(0.06, 0.4, light));
    color *= mix(vec3(1.0), vec3(1.25, 0.72, 0.45), dusk * 0.75);

    // Luces de ciudades en el lado de noche.
    float cities = smoothstep(0.72, 0.88, noise(place * 48.0)) * smoothstep(0.45, 0.65, noise(place * 6.0));
    color += vec3(1.0, 0.62, 0.25) * cities * land * (1.0 - ice) * (1.0 - clouds) * smoothstep(0.02, -0.15, light);

    // Atmósfera: una bruma azul que se hace más densa hacia el borde.
    float edge = 1.0 - max(dot(point, view), 0.0);
    float haze = 0.05 + 0.30 * pow(edge, 1.8) + 0.85 * pow(edge, 5.0);
    color += vec3(0.20, 0.45, 1.0) * haze * smoothstep(-0.2, 0.6, light);

    // Ajuste de exposición, como en una cámara: evita que lo blanco se queme.
    return 1.0 - exp(-color * 1.9);
  }

  // Estrellas de distinto brillo, repartidas al azar.
  vec3 paintStars(vec2 pixel) {
    vec2 cell = floor(pixel / 22.0);
    float chance = random(vec3(cell, 1.0));
    vec2 star = (cell + 0.2 + 0.6 * vec2(random(vec3(cell, 2.0)), random(vec3(cell, 3.0)))) * 22.0;
    float power = pow(max(chance - 0.6, 0.0) / 0.4, 5.0);
    vec3 tint = mix(vec3(1.0, 0.85, 0.7), vec3(0.75, 0.86, 1.0), random(vec3(cell, 4.0)));
    return tint * power * smoothstep(0.7 + 1.3 * power, 0.2, length(pixel - star));
  }

  void main() {
    vec2 pixel = vec2(gl_FragCoord.x, canvasHeight - gl_FragCoord.y);
    vec2 p = (pixel - center) / radius;
    vec3 sun = normalize(SUN);
    vec3 axis = vec3(0.0, cos(turn.x), sin(turn.x));
    vec3 camera = vec3(0.0, 0.0, 4.0);
    vec3 ray = normalize(vec3(p, -4.0));

    vec3 color = vec3(0.008, 0.008, 0.026) + paintStars(pixel);

    // Halo de la atmósfera alrededor del planeta.
    float along = dot(camera, ray);
    float nearest = sqrt(dot(camera, camera) - along * along);
    vec3 side = normalize(camera - ray * along);
    float sunny = smoothstep(-0.35, 0.7, dot(side, sun));
    float outside = max(nearest - 1.0, 0.0);
    float halo = sunny * (0.65 * exp(-outside * 45.0) + 0.16 * exp(-outside * 9.0));
    color += vec3(0.22, 0.48, 1.0) * halo;

    float hit = 1000.0;
    if (nearest < 1.0) {
      hit = -along - sqrt(1.0 - nearest * nearest);
      vec3 surface = paintSurface(camera + ray * hit, -ray, sun, axis);
      // El borde se mezcla con el fondo para que no se vea dentado.
      float cover = clamp((1.0 - nearest) * radius / 1.5, 0.0, 1.0);
      color = mix(color, surface, cover);
    }

    float toPlane = -dot(camera, axis) / dot(ray, axis);
    if (toPlane > 0.0 && toPlane < hit) {
      vec3 point = camera + ray * toPlane;
      float distance = length(point);
      float density = ringDensity(distance) * (0.8 + 0.2 * noise(vec3(distance * 170.0, 3.0, 0.0)));
      float toSun = dot(point, sun);
      // Sombra del planeta sobre el anillo.
      float shaded = toSun < 0.0 ? smoothstep(1.03, 0.97, sqrt(dot(point, point) - toSun * toSun)) : 0.0;
      vec3 dust = mix(vec3(0.50, 0.40, 0.30), vec3(0.90, 0.82, 0.68), noise(vec3(distance * 30.0, 5.0, 0.0)));
      color = mix(color, dust * (1.0 - 0.96 * shaded), density * 0.92);
    }

    gl_FragColor = vec4(color, 1.0) * opacity;
  }
`;

/**
 * Prepara la tarjeta gráfica y devuelve la función que pinta cada cuadro.
 * Devuelve `null` si el navegador no tiene WebGL: en ese caso se ven solo los puntos.
 */
export function createPlanetSurface(
  canvas: HTMLCanvasElement,
): ((view: PlanetView) => void) | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true });
  const program = gl?.createProgram();
  if (!gl || !program) {
    return null;
  }

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }

  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, SCREEN, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'corner'));
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'corner'), 2, gl.FLOAT, false, 0, 0);

  const place = (name: string) => gl.getUniformLocation(program, name);
  const center = place('center');
  const radius = place('radius');
  const canvasHeight = place('canvasHeight');
  const turn = place('turn');
  const seconds = place('seconds');
  const opacity = place('opacity');

  return (view) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(center, view.centerX, view.centerY);
    gl.uniform1f(radius, view.radius);
    gl.uniform1f(canvasHeight, canvas.height);
    gl.uniform2f(turn, view.turn.x, view.turn.y);
    gl.uniform1f(seconds, view.seconds);
    gl.uniform1f(opacity, view.opacity);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
