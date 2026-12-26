import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Group,
  LatheGeometry,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  type Texture,
} from "three";

/** One pair of plates per check-in, from the collar outwards. */
const PLATES = [
  { radius: 1, color: "#17110e", ink: "#ff8a1f" },
  { radius: 1, color: "#e2500c", ink: "#fff3dc" },
  { radius: 0.84, color: "#17110e", ink: "#ffb347" },
  { radius: 0.7, color: "#efe0c4", ink: "#170a04" },
  { radius: 0.57, color: "#e2500c", ink: "#fff3dc" },
  { radius: 0.45, color: "#17110e", ink: "#ff8a1f" },
];

const THICKNESS = 0.15;
const COLLAR = 1.15;
const SLIDE_SECONDS = 0.34;
const DUST = 70;

export interface Barbell {
  /** Settles once the graphics card has everything it needs for the first frame. */
  ready: Promise<unknown>;
  setDays: (days: number) => void;
  /** Pointer position over the stage, from -1 to 1 on both axes. */
  lean: (x: number, y: number) => void;
  resize: () => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
}

/**
 * What the steel reflects: a dark room with a few softboxes, painted flat as a panorama.
 * Smaller copies of it stand in for blurrier reflections.
 */
const studio = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#2b1509";
    ctx.fillRect(0, 0, 512, 256);
    ctx.filter = "blur(7px)";
    for (const [color, x, y, width, height] of [
      ["#fff1dd", 300, 22, 170, 20],
      ["#ff7a1f", -46, 70, 92, 92],
      ["#ff7a1f", 466, 70, 92, 92],
      ["#ffe0b8", 288, 68, 20, 88],
      ["#c8500f", 330, 156, 96, 18],
    ] as const) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.minFilter = LinearMipmapLinearFilter;
  return texture;
};

interface Surface {
  color: string;
  metal: number;
  rough: number;
  /** Strength of the glossy film over a painted surface. */
  coat?: number;
  /** 1 draws the diamond grip pattern. */
  knurl?: number;
  print?: Texture;
}

const vertexShader = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vPositionW;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormalW = mat3(modelMatrix) * normal;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPositionW = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// The built-in materials can do this too, but preparing their reflections froze the page for seconds
const fragmentShader = /* glsl */ `
  uniform sampler2D room;
  uniform sampler2D print;
  uniform vec3 color;
  uniform float metal;
  uniform float rough;
  uniform float coat;
  uniform float knurl;
  uniform float printed;
  varying vec3 vNormalW;
  varying vec3 vPositionW;
  varying vec2 vUv;

  vec3 look(vec3 d, float blur) {
    vec2 at = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.1415927 + 0.5);
    vec3 c = textureLod(room, at, blur).rgb;
    return c * (0.7 + 3.4 * c.r * c.r);
  }

  vec3 lamp(vec3 light, vec3 direction, vec3 n, vec3 v, vec3 base, vec3 f0) {
    float facing = max(dot(n, direction), 0.0);
    float shine = pow(max(dot(n, normalize(direction + v)), 0.0), mix(220.0, 14.0, rough));
    return light * facing * (base * (1.0 - metal) * 0.46 + f0 * shine * mix(4.0, 0.8, rough));
  }

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 v = normalize(cameraPosition - vPositionW);
    vec3 base = color;
    float alpha = 1.0;
    if (printed > 0.5) {
      vec4 ink = texture2D(print, vUv);
      base = ink.rgb;
      alpha = ink.a;
    }
    if (knurl > 0.5) {
      vec2 cell = abs(fract(vec2(vUv.x * 12.0 + vUv.y * 60.0, vUv.x * 12.0 - vUv.y * 60.0)) - 0.5);
      base *= mix(0.2, 1.0, smoothstep(0.05, 0.3, min(cell.x, cell.y)));
    }
    float edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    vec3 bounce = reflect(-v, n);
    vec3 f0 = mix(vec3(0.04), base, metal);
    vec3 lit = look(n, 6.0) * (base * 1.2 + 0.03) * (1.0 - metal) * 1.7;
    lit += look(bounce, 1.2 + rough * 6.0) * (f0 + (1.0 - f0) * edge * (1.0 - rough));
    lit += look(bounce, 4.0) * (0.05 + 0.95 * edge) * coat;
    lit += lamp(vec3(2.2, 2.0, 1.8), normalize(vec3(4.0, 5.0, 6.0)), n, v, base, f0);
    lit += lamp(vec3(3.0, 0.45, 0.02), normalize(vec3(-6.0, 2.0, -4.0)), n, v, base, f0);
    gl_FragColor = vec4(lit, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** The lettering that runs around the face of a plate. */
const lettering = (ink: string) => {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.translate(size / 2, size / 2);
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.468, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '74px "Swear-Display-Black-Italic", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ["Bajrang", "Fitness"].forEach((word, half) => {
      const widths = [...word].map((letter) => ctx.measureText(letter).width + 5);
      const total = widths.reduce((sum, width) => sum + width, 0);
      const radius = size * 0.365;
      let along = -total / 2;
      [...word].forEach((letter, i) => {
        ctx.save();
        ctx.rotate((along + widths[i] / 2) / radius + half * Math.PI);
        ctx.fillText(letter, 0, -radius);
        ctx.restore();
        along += widths[i];
      });
    });
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

/** Cross-section of a plate: hub, sunken face, raised rim with soft edges. */
const plateShape = (radius: number) => {
  const half = THICKNESS / 2;
  const side = [
    [0.085, half],
    [0.17, half],
    [0.19, half - 0.03],
    [radius * 0.93, half - 0.03],
    [radius * 0.95, half],
    [radius - 0.02, half],
    [radius, half - 0.02],
  ];
  // From the bottom up, so the surface faces outwards
  const profile = [...side.map(([r, y]) => [r, -y]), ...[...side].reverse()];
  return new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 96);
};

export const createBarbell = (canvas: HTMLCanvasElement, days: number, still: boolean): Barbell => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  // Asking for errors makes the page wait for every shader; leave the compiler to work alongside it
  renderer.debug.checkShaderErrors = import.meta.env.DEV;

  const scene = new Scene();
  const room = studio();
  const surface = ({ color, metal, rough, coat = 0, knurl = 0, print }: Surface) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: Boolean(print),
      uniforms: {
        room: { value: room },
        print: { value: print ?? null },
        printed: { value: print ? 1 : 0 },
        color: { value: new Color(color) },
        metal: { value: metal },
        rough: { value: rough },
        coat: { value: coat },
        knurl: { value: knurl },
      },
    });

  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const barbell = new Group();
  scene.add(barbell);

  // The bar itself
  const steel = surface({ color: "#d9d2ca", metal: 1, rough: 0.2 });
  const grip = surface({ color: "#c9c1b8", metal: 1, rough: 0.35, knurl: 1 });
  const along = (radius: number, length: number, x: number, material: ShaderMaterial) => {
    const mesh = new Mesh(new CylinderGeometry(radius, radius, length, 48), material);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.x = x;
    barbell.add(mesh);
  };
  along(0.05, COLLAR * 2, 0, grip);
  for (const side of [-1, 1]) {
    along(0.13, 0.1, side * (COLLAR - 0.05), steel);
    along(0.08, 1.12, side * (COLLAR + 0.56), steel);
    along(0.088, 0.03, side * (COLLAR + 1.13), steel);
  }

  // The plates, both sides of each pair moving as one
  const pairs = PLATES.map(({ radius, color, ink }, i) => {
    const rubber = surface({ color, metal: 0, rough: 0.45, coat: 0.55 });
    const print = surface({ color: ink, metal: 0, rough: 0.5, print: lettering(ink) });
    const shape = plateShape(radius);
    const face = new RingGeometry(0.2, radius * 0.93, 96);
    const rest = COLLAR + THICKNESS / 2 + 0.01 + i * (THICKNESS + 0.012);
    const plates = [-1, 1].map((side) => {
      const plate = new Group();
      const body = new Mesh(shape, rubber);
      body.rotation.z = Math.PI / 2;
      const hub = new Mesh(new CylinderGeometry(0.15, 0.15, THICKNESS + 0.008, 40), steel);
      hub.rotation.z = Math.PI / 2;
      const front = new Mesh(face, print);
      front.position.x = side * (THICKNESS / 2 - 0.027);
      front.rotation.y = (side * Math.PI) / 2;
      plate.add(body, hub, front);
      // Every plate sits at its own angle, as it would after being loaded by hand
      plate.rotation.x = i * 0.5 - 0.35;
      barbell.add(plate);
      return { plate, side };
    });
    return { plates, rest, at: i < days ? 1 : 0, wanted: i < days };
  });

  // Chalk that jumps off when iron meets iron
  const dustAt = new Float32Array(DUST * 3);
  const dustSpeed = new Float32Array(DUST * 3);
  const dustShape = new BufferGeometry();
  dustShape.setAttribute("position", new BufferAttribute(dustAt, 3));
  const dustLook = new PointsMaterial({ color: "#ffd9a8", size: 0.022, transparent: true, opacity: 0, depthWrite: false });
  const dust = new Points(dustShape, dustLook);
  dust.frustumCulled = false;
  barbell.add(dust);

  const slam = (x: number, radius: number) => {
    for (let i = 0; i < DUST; i++) {
      const side = i % 2 ? 1 : -1;
      const angle = Math.random() * Math.PI * 2;
      const r = radius * (0.5 + Math.random() * 0.5);
      dustAt.set([side * x, Math.sin(angle) * r, Math.cos(angle) * r], i * 3);
      dustSpeed.set(
        [side * (0.3 + Math.random() * 1.1), Math.sin(angle) * 0.9 + 0.5, Math.cos(angle) * 0.9],
        i * 3,
      );
    }
    dustLook.opacity = 0.9;
  };

  let targetX = 0;
  let targetY = 0;
  let leanX = 0;
  let leanY = 0;
  let bounce = 0;
  let bounceSpeed = 0;
  let baseTurn = -0.72;
  let frame = 0;
  let last = 0;
  let running = false;
  let compiled = false;
  let disposed = false;

  const draw = (now: number) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;

    pairs.forEach((pair, i) => {
      const goal = pair.wanted ? 1 : 0;
      if (pair.at !== goal) {
        pair.at = still ? goal : Math.min(1, Math.max(0, pair.at + ((goal ? 1 : -1) * dt) / SLIDE_SECONDS));
        if (goal && pair.at === 1 && !still) {
          slam(pair.rest, PLATES[i].radius);
          bounceSpeed -= 1.5;
        }
      }
      const away = (1 - pair.at * pair.at) * 3.4;
      pair.plates.forEach(({ plate, side }) => {
        plate.visible = pair.at > 0;
        plate.position.x = side * (pair.rest + away);
      });
    });

    bounceSpeed += (-bounce * 190 - bounceSpeed * 11) * dt;
    bounce += bounceSpeed * dt;
    const ease = still ? 1 : 1 - Math.exp(-dt * 5);
    leanX += (targetX - leanX) * ease;
    leanY += (targetY - leanY) * ease;
    const sway = still ? 0 : Math.sin(now / 2600) * 0.05;
    barbell.rotation.set(leanY * 0.12 + 0.05, baseTurn + leanX * 0.32 + sway, bounce * 0.35);
    barbell.position.y = bounce;

    if (dustLook.opacity > 0) {
      for (let i = 0; i < DUST * 3; i++) {
        dustAt[i] += dustSpeed[i] * dt;
        dustSpeed[i] *= 1 - 2.2 * dt;
        if (i % 3 === 1) dustSpeed[i] -= 1.1 * dt;
      }
      dustShape.attributes.position.needsUpdate = true;
      dustLook.opacity = Math.max(0, dustLook.opacity - dt * 0.8);
    }

    renderer.render(scene, camera);
    // With reduced motion there is nothing to animate, so one frame per change is enough
    frame = running && !still ? requestAnimationFrame(draw) : 0;
  };

  const wake = () => {
    if (!frame && compiled && !disposed) {
      last = 0;
      frame = requestAnimationFrame(draw);
    }
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Narrow screens come in close on one end of the bar; wide ones see all of it
    const wide = camera.aspect > 1.15;
    baseTurn = wide ? -0.72 : -0.95;
    camera.position.set(wide ? 0.12 : 0.85, 0.55, wide ? 6 : 6.2);
    camera.lookAt(wide ? 0.12 : 0.85, 0, 0);
    camera.updateProjectionMatrix();
    wake();
  };

  resize();
  const ready = renderer.compileAsync(scene, camera).then(() => {
    compiled = true;
    wake();
  });

  return {
    ready,
    setDays: (count) => {
      pairs.forEach((pair, i) => (pair.wanted = i < count));
      wake();
    },
    lean: (x, y) => {
      targetX = x;
      targetY = y;
      if (running) wake();
    },
    resize,
    setRunning: (next) => {
      running = next;
      if (next) wake();
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      scene.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Points)) return;
        object.geometry.dispose();
        const { material } = object;
        if (material instanceof ShaderMaterial) material.uniforms.print.value?.dispose();
        material.dispose();
      });
      room.dispose();
      renderer.dispose();
    },
  };
};
