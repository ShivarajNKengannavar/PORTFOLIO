import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Links, useSize, type ExhibitProps } from "./shared";

const FONT = '"Swear-Display-Black-Italic", serif';
const W = 800;
const H = 500;
/** The layers between the whole picture and the last bit, heaviest first. */
const BITS = [7, 6, 5, 4, 3, 2, 1];
const LAYERS = BITS.length + 2;

const hash = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

/** Smooth noise along one axis, with finer and finer detail on top. */
const ridge = (x: number, seed: number) => {
  let sum = 0;
  let size = 0.5;
  for (let octave = 0; octave < 6; octave++) {
    const at = x * 2 ** octave;
    const cell = Math.floor(at);
    const t = at - cell;
    const ease = t * t * (3 - 2 * t);
    sum += size * (hash(cell, seed + octave) * (1 - ease) + hash(cell + 1, seed + octave) * ease);
    size /= 2;
  }
  return sum;
};

/** Northern lights over a mountain lake, painted pixel by pixel so every value is known exactly. */
const paintScene = () => {
  const { data } = new ImageData(W, H);
  const set = (x: number, y: number, r: number, g: number, b: number) => {
    const i = (y * W + x) * 4;
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  };
  const shore = Math.round(H * 0.73);
  const layers = [
    { base: 0.47, tall: 0.34, zoom: 2.6, seed: 3, colour: [74, 62, 138], snow: 70 },
    { base: 0.58, tall: 0.3, zoom: 3.4, seed: 17, colour: [44, 34, 100], snow: 46 },
    { base: 0.7, tall: 0.2, zoom: 5, seed: 41, colour: [22, 16, 62], snow: 12 },
  ].map((layer) => {
    const top = new Float32Array(W + 1);
    for (let x = 0; x <= W; x++) {
      top[x] = H * (layer.base + layer.tall * (0.5 - ridge((x / W) * layer.zoom, layer.seed)));
    }
    return { ...layer, top };
  });

  for (let x = 0; x < W; x++) {
    const u = x / W;
    // Two curtains of light, each with its own height and folds
    const curtains = [0, 1].map((i) => ({
      foot: H * (0.4 - i * 0.13 + 0.07 * Math.sin(u * 5.2 + i * 2.1) + 0.035 * Math.sin(u * 13 + i)),
      power:
        (0.35 + 0.65 * ridge(u * 9, 60 + i)) *
        (0.75 + 0.25 * Math.sin(u * 90 + 5 * Math.sin(u * 11))) *
        (1 - i * 0.35),
    }));
    for (let y = 0; y < shore; y++) {
      const v = y / H;
      let r = 10 + 125 * v * v;
      let g = 8 + 30 * v;
      let b = 42 + 96 * v;
      if (hash(x, y) > 0.9984) r = g = b = 110 + 145 * hash(y, x);
      for (const { foot, power } of curtains) {
        const above = (foot - y) / H;
        const light = power * (above > 0 ? Math.exp(-above * 5.2) : Math.exp(above * 34));
        const high = Math.min(1, Math.max(0, above * 3.4));
        r += light * (96 + 104 * high);
        g += light * (236 - 150 * high);
        b += light * (118 + 92 * high);
      }
      for (const { top, colour, snow } of layers) {
        const depth = y - top[x];
        if (depth <= 0) continue;
        const slope = top[x + 1] - top[x];
        const lit = Math.max(0, 0.5 - slope * 0.45) * Math.exp(-depth / (H * 0.07)) * snow;
        const mist = Math.min(1, depth / (H * 0.3)) * 26;
        r = colour[0] + lit * 1.1 + mist;
        g = colour[1] + lit * 1.5 + mist * 1.1;
        b = colour[2] + lit * 1.3 + mist * 1.5;
      }
      const grain = (hash(x + 0.5, y) - 0.5) * 5;
      set(x, y, r + grain, g + grain, b + grain);
    }
  }
  // The lake: everything above, upside down, darker and rippled
  for (let y = shore; y < H; y++) {
    const deep = (y - shore) / (H - shore);
    const from = Math.max(0, Math.round(shore - 2 - (y - shore) * 1.75));
    const dim = 0.78 - deep * 0.34;
    for (let x = 0; x < W; x++) {
      const shift = Math.sin(y * 1.3 + Math.sin(x * 0.021) * 2) * (1 + deep * 7);
      const i = (from * W + Math.min(W - 1, Math.max(0, Math.round(x + shift)))) * 4;
      set(x, y, data[i] * dim + 5, data[i + 1] * dim + 7, data[i + 2] * dim + 20);
    }
  }
  return data;
};

/** Draws the message across the frame, as large as it fits, and returns its pixels. */
const rasterise = (message: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const words = message.trim().split(/\s+/);
  let best = { size: 0, lines: [message] };
  for (let count = 1; count <= Math.min(4, words.length); count++) {
    const perLine = Math.ceil(words.length / count);
    const lines = Array.from({ length: count }, (_, i) =>
      words.slice(i * perLine, (i + 1) * perLine).join(" "),
    ).filter(Boolean);
    context.font = `100px ${FONT}`;
    const widest = Math.max(...lines.map((line) => context.measureText(line).width), 1);
    const size = Math.min(((W * 0.84) / widest) * 100, (H * 0.74) / lines.length);
    if (size > best.size) best = { size, lines };
  }
  context.font = `${best.size}px ${FONT}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  best.lines.forEach((line, i) =>
    context.fillText(line, W / 2, H / 2 + (i - (best.lines.length - 1) / 2) * best.size * 0.92),
  );
  return context.getImageData(0, 0, W, H).data;
};

const put = (canvas: HTMLCanvasElement | null, image: ImageData) =>
  canvas?.getContext("2d")?.putImageData(image, 0, 0);

const StegoShield = ({ active }: ExhibitProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const sceneRef = useRef<Uint8ClampedArray | null>(null);
  const greeted = useRef(false);
  const reduceMotion = useReducedMotion();
  const { width, height } = useSize(stageRef);
  const [message, setMessage] = useState("Hire me");
  const [fontReady, setFontReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState(0);

  useEffect(() => {
    document.fonts.load(`100px ${FONT}`).finally(() => setFontReady(true));
  }, []);

  // The picture opens by itself the first time someone sees it
  useEffect(() => {
    if (!active || greeted.current) return;
    const timer = setTimeout(() => {
      if (!greeted.current) setOpen(true);
      greeted.current = true;
    }, 1100);
    return () => clearTimeout(timer);
  }, [active]);

  // The upper layers of the picture do not depend on the message
  useEffect(() => {
    const scene = (sceneRef.current ??= paintScene());
    BITS.forEach((bit, layer) => {
      const image = new ImageData(W, H);
      const lime = layer / BITS.length;
      for (let i = 0; i < scene.length; i += 4) {
        const on = (scene[i] >> bit) & 1;
        image.data[i] = on ? scene[i] * 0.55 + 96 : 26;
        image.data[i + 1] = on ? scene[i + 1] * 0.6 + 40 + 70 * lime : 14;
        image.data[i + 2] = on ? scene[i + 2] * 0.55 + 112 - 40 * lime : 66;
        image.data[i + 3] = on ? 225 : 110;
      }
      put(canvases.current[layer + 1], image);
    });
  }, []);

  // Hide the message in the lowest bit of every red value, then read it back out of the finished picture
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !fontReady) return;
    const letters = rasterise(message || " ");
    const picture = new ImageData(new Uint8ClampedArray(scene), W, H);
    const found = new ImageData(W, H);
    let touched = 0;
    for (let i = 0; i < scene.length; i += 4) {
      picture.data[i] = (scene[i] & 254) | (letters[i + 3] > 127 ? 1 : 0);
      if (picture.data[i] !== scene[i]) touched++;
      const bit = picture.data[i] & 1;
      found.data[i] = bit ? 212 : 16;
      found.data[i + 1] = bit ? 255 : 9;
      found.data[i + 2] = bit ? 120 : 40;
      found.data[i + 3] = bit ? 255 : 205;
    }
    put(canvases.current[0], picture);
    put(canvases.current[LAYERS - 1], found);
    setChanged(touched);
  }, [message, fontReady]);

  // The stack turns with the mouse
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 90, damping: 16 };
  const turnY = useSpring(useTransform(x, [-1, 1], [-9, 9]), spring);
  const turnX = useSpring(useTransform(y, [-1, 1], [7, -7]), spring);
  const track = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduceMotion) return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - box.left) / box.width) * 2 - 1);
    y.set(((event.clientY - box.top) / box.height) * 2 - 1);
  };

  const wide = width >= 768;
  const card = wide ? Math.min(width * 0.335, height * 0.6) : width * 0.66;
  const gap = card * (wide ? 0.13 : 0.09);

  return (
    <div
      ref={stageRef}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#08041a] pb-[72px] pt-[88px] text-white md:pt-[92px]"
      onPointerMove={track}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 46% at 56% 50%, #6a35ff 0%, #3b16a8 34%, #180a4d 66%, transparent 100%), radial-gradient(40% 30% at 30% 62%, rgba(120,255,170,0.22), transparent)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[40%]"
        style={{ background: "linear-gradient(to top, #08041a 32%, rgba(8,4,26,0.72) 64%, transparent)" }}
      />

      <h3 className="relative px-6 text-center text-[clamp(3.9rem,14vw,16.5rem)] leading-[0.8] tracking-tight">
        StegoShield
      </h3>

      {/* The picture and its layers, in front of the name */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[34%] md:top-[49%]"
        style={{ perspective: card * 3.2 }}
      >
        <motion.div style={{ rotateX: turnX, rotateY: turnY, transformStyle: "preserve-3d" }}>
          <div
            style={{
              transformStyle: "preserve-3d",
              transition: reduceMotion ? undefined : "transform 1.1s cubic-bezier(0.16,1,0.3,1)",
              transform: open ? "rotateX(-9deg) rotateY(36deg)" : "rotateX(0deg) rotateY(-10deg)",
            }}
          >
            {Array.from({ length: LAYERS }, (_, layer) => {
              // Closed, the whole picture lies on top; open, it steps to the back
              const depth = open ? (layer - (LAYERS - 1) / 2) * gap : layer === 0 ? 3 : -layer;
              const wait = (open ? layer : LAYERS - layer) * 35;
              return (
                <canvas
                  key={layer}
                  ref={(element) => (canvases.current[layer] = element)}
                  width={W}
                  height={H}
                  className="absolute max-w-none rounded-xl"
                  style={{
                    width: card,
                    height: (card * H) / W,
                    left: -card / 2,
                    top: (-card * H) / W / 2,
                    transform: `translateZ(${depth}px)`,
                    opacity: open || layer === 0 ? 1 : 0,
                    transition: reduceMotion
                      ? undefined
                      : `transform 1.1s cubic-bezier(0.16,1,0.3,1) ${wait}ms, opacity 0.4s ${open ? 0 : 500}ms`,
                    boxShadow:
                      layer === LAYERS - 1
                        ? "0 0 0 2px #d4ff78, 0 0 60px rgba(180,255,110,0.45)"
                        : layer === 0
                          ? "0 0 0 1px rgba(255,255,255,0.5), 0 40px 80px rgba(0,0,0,0.55)"
                          : "0 0 0 1px rgba(214,196,255,0.55)",
                  }}
                />
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="relative flex flex-col gap-4 px-6 md:flex-row md:items-end md:justify-between md:px-[4vw]">
        <div className="max-w-[25em]">
          <p className="text-xl leading-snug md:text-2xl" aria-live="polite">
            {open ? "Eight layers of bits. Your words are in the last one." : "Just a picture. Or is it?"}
          </p>
          <p className="mt-2 text-base leading-snug text-[#d8caff] md:text-lg">
            {changed.toLocaleString("en-US")} pixels changed, each by 1 out of 255. The full app does it in images,
            audio, video and text, locked with AES-256.
          </p>
          <p className="mt-1 text-base text-[#d4ff78] md:text-lg">Python, Flask, React</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <label className="block w-full md:w-[340px]">
            <span className="mb-1.5 block text-lg">Hide your own words</span>
            <input
              value={message}
              maxLength={40}
              onChange={(event) => {
                greeted.current = true;
                setMessage(event.target.value);
                setOpen(true);
              }}
              className="h-[52px] w-full rounded-xl border-2 border-white/40 bg-[#100729] px-4 text-xl text-[#d4ff78] outline-none focus:border-[#d4ff78]"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                greeted.current = true;
                setOpen(!open);
              }}
              className="h-12 whitespace-nowrap rounded-full bg-[#d4ff78] px-6 text-lg text-[#160a35] transition-colors hover:bg-[#e4ffa6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {open ? "Close it" : "Open it up"}
            </button>
            <Links
              name="StegoShield"
              code="https://github.com/ShivarajNKengannavar/StegoShield"
              main="border border-white/40 text-white hover:border-white hover:bg-white/10"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StegoShield;
