/**
 * Words made of honey. The letters are inflated into a rounded surface once, then a small
 * shader lights them every frame together with the drips, as one body of liquid.
 * All lengths are in units of a 1000-wide picture.
 */
export const HONEY = { width: 1000, height: 430, letters: 300, baseline: 212 };

const FONT = '"Swear-Display-Black-Italic"';
const FAR = 24;
const DRIPS = [
  { x: 84, stretch: 74, every: 8.2, at: 0.3 },
  { x: 300, stretch: 46, every: 10.4, at: 0.75 },
  { x: 462, stretch: 92, every: 9.1, at: 0.05 },
  { x: 640, stretch: 66, every: 7.4, at: 0.5 },
  { x: 790, stretch: 40, every: 11.3, at: 0.2 },
  { x: 928, stretch: 84, every: 8.8, at: 0.62 },
];

const VERTEX = `#version 300 es
in vec2 corner; out vec2 at;
void main() { at = vec2(corner.x * 0.5 + 0.5, 0.5 - corner.y * 0.5) * vec2(${HONEY.width}., ${HONEY.height}.); gl_Position = vec4(corner, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; out vec4 color;
uniform sampler2D map;      // r: distance to the letter's edge (negative inside), g: squared height
uniform vec4 hang[${DRIPS.length}];  // x, top, length, thread radius
uniform vec4 bead[${DRIPS.length}];  // bead radius, falling drop's y, its radius, root radius
uniform vec2 light; uniform float time, pixel;

float blend(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * 0.25; }

// x: distance to the honey's edge, y: height of its surface
vec2 honey(vec2 p) {
  vec2 cell = p.y < ${HONEY.letters}. ? texture(map, p / vec2(${HONEY.width}., ${HONEY.letters}.)).rg : vec2(${FAR}., 0.);
  float slow = sin(p.x * .045 + time * .5 + sin(p.y * .05 - time * .7) * 1.4) * sin(p.y * .06 - time * .9);
  float letters = cell.x, high = sqrt(max(cell.y, 0.)) * (1. + .05 * slow);
  float drips = ${FAR}.;
  if (p.y > 190.) for (int i = 0; i < ${DRIPS.length}; i++) {
    vec4 h = hang[i], b = bead[i];
    float dx = p.x - h.x;
    if (abs(dx) > 26.) continue;
    float down = p.y - h.y, end = h.z;
    float along = clamp(down, 0., end);
    float radius = h.w + (b.w - h.w) * exp(-along / 7.);
    float thread = length(vec2(dx, down - along)) - radius;
    vec2 q = vec2(dx, down - end);
    q.y *= q.y < 0. ? .72 : 1.;
    drips = min(drips, blend(thread, length(q) - b.x, 5.));
    vec2 f = vec2(dx, p.y - b.y);
    f.y *= f.y < 0. ? .62 : 1.;
    drips = min(drips, length(f) - b.z);
  }
  float edge = blend(letters, drips, 9.);
  float bulge = sqrt(max(-drips, 0.) * 9.);
  float skin = sqrt(max(-edge, 0.) * 5.);
  return vec2(edge, max(max(high, bulge), min(skin, 6.)));
}

void main() {
  vec2 here = honey(at);
  float cover = 1. - smoothstep(-pixel * .6, pixel * .6, here.x);
  if (cover <= 0.) { color = vec4(0.); return; }
  // Slope from three points around this one: two fewer looks than left, right, up and down
  float s = 1.25;
  float a = honey(at + vec2(s, 0.)).y, b = honey(at + vec2(-.5, .866) * s).y, d = honey(at + vec2(-.5, -.866) * s).y;
  vec2 slope = vec2(2. * a - b - d, 1.732 * (b - d)) / (3. * s);
  vec3 n = normalize(vec3(-slope, 1.25));
  vec3 l = normalize(vec3((light - at) / vec2(620., 420.), 1.));
  float thick = clamp(here.y / 30., 0., 1.);
  float low = clamp((at.y - 40.) / 210., 0., 1.);

  // Amber: pale where it is thin, deep where it is thick, glowing on the side away from the light
  vec3 body = mix(vec3(1., .80, .30), vec3(1., .60, .10), smoothstep(0., .9, thick));
  body = mix(body, vec3(.98, .46, .05), low * .45);
  float lit = dot(n, l);
  vec3 c = body * (.62 + .46 * max(lit, 0.));
  c += vec3(1., .52, .08) * .5 * pow(max(dot(n.xy, -normalize(l.xy + vec2(0., -.35))), 0.), 1.6);
  float rim = pow(1. - n.z, 2.5);
  c = mix(c, vec3(.60, .22, .02), rim * .5);

  // Wet highlights: the lamp, and a tall window reflected near the top of every curve
  float shine = pow(max(dot(n, normalize(l + vec3(0., 0., 1.))), 0.), 260.);
  vec3 r = reflect(vec3(0., 0., -1.), n);
  float window = smoothstep(.20, .12, abs(r.x + .42)) * smoothstep(.30, .18, abs(r.y + .62));
  float sky = smoothstep(.35, .95, -r.y) * .22;
  c += vec3(1., .95, .82) * (shine * .9 + window * .75) + vec3(1., .86, .55) * sky;
  color = vec4(min(c, 1.), 1.) * cover;
}`;

/** Exact distance along one line, after Felzenszwalb & Huttenlocher. */
const sweep = (
  grid: Float64Array,
  start: number,
  step: number,
  count: number,
  f: Float64Array,
  v: Uint16Array,
  z: Float64Array,
) => {
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 0; q < count; q++) f[q] = grid[start + q * step];
  for (let q = 1, k = 0, s = 0; q < count; q++) {
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  for (let q = 0, k = 0; q < count; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    grid[start + q * step] = f[r] + (q - r) * (q - r);
  }
};

const distances = (grid: Float64Array, width: number, height: number) => {
  const longest = Math.max(width, height);
  const f = new Float64Array(longest);
  const z = new Float64Array(longest + 1);
  const v = new Uint16Array(longest);
  for (let x = 0; x < width; x++) sweep(grid, x, width, height, f, v, z);
  for (let y = 0; y < height; y++) sweep(grid, y * width, 1, width, f, v, z);
};

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

/** Draws the words, then puffs them up like a soap film, a few steps per frame so scrolling stays smooth. */
const inflate = async (words: string, width: number) => {
  const scale = width / HONEY.width;
  const height = Math.round(HONEY.letters * scale);
  const page = document.createElement("canvas");
  page.width = width;
  page.height = height;
  const ink = page.getContext("2d", { willReadFrequently: true });
  if (!ink) return null;
  ink.font = `italic 900 100px ${FONT}`;
  const size = (100 * (HONEY.width - 70) * scale) / ink.measureText(words).width;
  ink.font = `italic 900 ${size}px ${FONT}`;
  ink.textAlign = "center";
  ink.fillText(words, width / 2, HONEY.baseline * scale);
  const pixels = ink.getImageData(0, 0, width, height).data;

  const total = width * height;
  const outside = new Float64Array(total);
  const inside = new Float64Array(total);
  for (let i = 0; i < total; i++) {
    const alpha = pixels[i * 4 + 3] / 255;
    const d = 0.5 - alpha;
    outside[i] = alpha === 1 ? 0 : alpha === 0 ? 1e20 : Math.max(0, d) ** 2;
    inside[i] = alpha === 0 ? 0 : alpha === 1 ? 1e20 : Math.max(0, -d) ** 2;
  }
  await nextFrame();
  distances(outside, width, height);
  await nextFrame();
  distances(inside, width, height);

  // Solving "curvature is the same everywhere" gives every stroke a round cross-section
  const film = new Float32Array(total);
  const cells: number[] = [];
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) if (pixels[(y * width + x) * 4 + 3] > 127) cells.push(y * width + x);
  const order = Uint32Array.from(cells);
  for (let round = 0; round < 12; round++) {
    await nextFrame();
    for (let pass = 0; pass < 14; pass++)
      for (let k = 0; k < order.length; k++) {
        const i = order[k];
        film[i] += 1.9 * ((film[i - 1] + film[i + 1] + film[i - width] + film[i + width] + 2) / 4 - film[i]);
      }
  }

  const map = new Float32Array(total * 2);
  for (let i = 0; i < total; i++) {
    const edge = (Math.sqrt(outside[i]) - Math.sqrt(inside[i])) / scale;
    map[i * 2] = Math.max(-FAR, Math.min(FAR, edge));
    map[i * 2 + 1] = film[i] / (scale * scale);
  }

  // Honey gathers at the lowest point of a stroke, so each drip slides there
  const inked = (x: number, row: number) => map[(row * width + Math.round(x * scale)) * 2] < 0;
  const roots = DRIPS.map(({ x }) => {
    let best = { x, y: 0 };
    for (let column = x - 26; column <= x + 26; column++) {
      let row = height - 1;
      while (row > 0 && !inked(column, row)) row--;
      if (row / scale > best.y + 0.4) best = { x: column, y: row / scale };
    }
    // The middle of the flat part, not its first pixel
    const row = Math.round((best.y - 1.5) * scale);
    let last = best.x;
    while (last < best.x + 40 && inked(last + 1, row)) last++;
    return { x: (best.x + last) / 2, y: best.y };
  });
  return { map, width, height, roots };
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

const ease = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

/** One drip: a bead swells, sinks on a thinning thread, lets go, and the thread draws back up. */
const dripAt = (seconds: number, { stretch, every, at }: (typeof DRIPS)[number]) => {
  const t = ((seconds / every + at) % 1) * every;
  const hold = every * 0.66;
  const steep = 3.4;
  if (t < hold) {
    const s = t / hold;
    const length = 3 + (stretch * (Math.exp(steep * s) - 1)) / (Math.exp(steep) - 1);
    return {
      length,
      thread: Math.max(0.85, 4.4 * Math.exp(-length / 24)),
      bead: 2.6 + 3.2 * ease(s * 1.6),
      drop: -99,
      dropSize: 0,
    };
  }
  const gone = t - hold;
  const speed = (stretch * steep) / hold;
  return {
    length: 3 + stretch * 0.86 * Math.exp(-gone * 4.5),
    thread: 0.85 + 3 * ease(gone * 0.9),
    bead: 1.2 + 1.4 * ease(gone * 1.2),
    drop: 3 + stretch + speed * gone + 330 * gone * gone,
    dropSize: 5.8,
  };
};

export interface Honey {
  /** `light` is where the lamp stands, in the picture's own units. */
  draw: (seconds: number, light: { x: number; y: number }) => void;
  destroy: () => void;
}

/** Resolves to null where the browser cannot draw it; the plain words stay in place then. */
export const pourHoney = async (canvas: HTMLCanvasElement, words: string): Promise<Honey | null> => {
  await document.fonts.load(`italic 900 100px ${FONT}`, words);
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const shape = await inflate(words, canvas.clientWidth > 700 ? 1200 : 900);
  if (!shape || gl.isContextLost()) return null;

  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Honey shader:", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, shape.width, shape.height, 0, gl.RG, gl.FLOAT, shape.map);
  for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
  for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
  const uniform = Object.fromEntries(
    ["hang", "bead", "light", "time", "pixel"].map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  const hang = new Float32Array(DRIPS.length * 4);
  const bead = new Float32Array(DRIPS.length * 4);
  // On a slow machine the picture gets a little coarser instead of the page getting jerky
  let detail = 1;
  let last = 0;
  let late = 0;

  return {
    draw: (seconds, light) => {
      const gap = seconds - last;
      last = seconds;
      late = gap > 0.021 && gap < 0.2 ? late + 1 : Math.max(0, late - 0.5);
      if (late > 25 && detail > 0.55) {
        detail *= 0.8;
        late = 0;
      }
      // Never coarser than the screen's own layout, nor than a small phone can easily draw
      const full = canvas.clientWidth * (window.devicePixelRatio || 1);
      const width = Math.round(Math.min(full, Math.max(1170, canvas.clientWidth, Math.min(full, 2200) * detail)));
      if (!width) return;
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round((width * HONEY.height) / HONEY.width);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      DRIPS.forEach((drip, i) => {
        const { x, y } = shape.roots[i];
        const now = dripAt(seconds, drip);
        hang.set([x, y - 4, now.length + 4, now.thread], i * 4);
        bead.set([now.bead, y + now.drop, now.dropSize, 5.2], i * 4);
      });
      gl.uniform4fv(uniform.hang, hang);
      gl.uniform4fv(uniform.bead, bead);
      gl.uniform2f(uniform.light, light.x, light.y);
      gl.uniform1f(uniform.time, seconds);
      gl.uniform1f(uniform.pixel, HONEY.width / canvas.width);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
};
