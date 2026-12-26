import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Links, useFrames, useSize, type ExhibitProps } from "./shared";

const FONT = '"Swear-Display-Black-Italic", serif';
const HIDDEN = [212, 255, 120];

/** A violet mountain night, painted pixel by pixel so every value is known exactly. */
const paintScene = (width: number, height: number) => {
  const image = new ImageData(width, height);
  const moonX = width * 0.74;
  const moonY = height * 0.3;
  const moonR = Math.min(width, height) * 0.12;
  const ridges = [0, 1, 2, 3, 4].map((layer) => {
    const heights = new Float32Array(width);
    for (let x = 0; x < width; x++) {
      const u = (x / Math.max(width, 900)) * (3 + layer * 1.6) + layer * 11.3;
      const wave =
        Math.sin(u) * 0.5 + Math.sin(u * 2.3 + 1.7) * 0.27 + Math.sin(u * 5.1 + layer) * 0.12 + Math.sin(u * 13) * 0.03;
      heights[x] = height * (0.5 + layer * 0.105 - wave * 0.085);
    }
    return heights;
  });
  const colours = [[132, 74, 160], [98, 48, 138], [68, 32, 110], [42, 20, 78], [20, 10, 44]];
  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      let r = 26 + 216 * Math.pow(v * 1.5, 1.7);
      let g = 12 + 104 * Math.pow(v * 1.4, 2.2);
      let b = 72 + 92 * Math.min(1, v * 1.7);
      const distance = Math.hypot(x - moonX, y - moonY);
      const glow = Math.exp(-Math.max(0, distance - moonR) / (moonR * 1.3)) * 0.55;
      r += (255 - r) * glow;
      g += (214 - g) * glow;
      b += (205 - b) * glow;
      if (distance < moonR) [r, g, b] = [255, 236, 214];
      const star = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      if (v < 0.42 && distance > moonR * 1.6 && star - Math.floor(star) > 0.9988) [r, g, b] = [240, 226, 255];
      for (let layer = 0; layer < ridges.length; layer++) {
        const depth = y - ridges[layer][x];
        if (depth > 0) {
          const haze = Math.max(0, 1 - depth / (height * 0.16)) * (24 - layer * 4);
          [r, g, b] = [colours[layer][0] + haze, colours[layer][1] + haze * 0.5, colours[layer][2] + haze];
        }
      }
      const i = (y * width + x) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = b;
      image.data[i + 3] = 255;
    }
  }
  return image;
};

/** Draws the message across the frame, as large as it fits, and returns its pixels. */
const rasterise = (message: string, width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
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
    const size = Math.min(((width * 0.88) / widest) * 100, (height * 0.46) / lines.length);
    if (size > best.size) best = { size, lines };
  }
  context.font = `${best.size}px ${FONT}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  best.lines.forEach((line, i) =>
    context.fillText(line, width / 2, height * 0.38 + (i - (best.lines.length - 1) / 2) * best.size * 0.95),
  );
  return context.getImageData(0, 0, width, height).data;
};

/** Hexagon in stage pixels, as a clip-path. */
const hexagonAt = (x: number, y: number, radius: number) =>
  `polygon(${[-90, -30, 30, 90, 150, 210]
    .map((degrees) => {
      const a = (degrees * Math.PI) / 180;
      return `${(x + Math.cos(a) * radius).toFixed(1)}px ${(y + Math.sin(a) * radius).toFixed(1)}px`;
    })
    .join(",")})`;

const StegoShield = ({ active }: ExhibitProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const pictureRef = useRef<HTMLCanvasElement>(null);
  const secretRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ImageData | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const position = useRef<{ x: number; y: number } | null>(null);
  const { width, height } = useSize(stageRef);
  const [message, setMessage] = useState("Hire me");
  const [fontReady, setFontReady] = useState(false);

  useEffect(() => {
    document.fonts.load(`100px ${FONT}`).finally(() => setFontReady(true));
  }, []);

  // Hide the message in the lowest bit of every red value, then read it back out of the finished picture
  useEffect(() => {
    const picture = pictureRef.current;
    const secret = secretRef.current;
    if (!width || !height || !fontReady || !picture || !secret) return;
    const shrink = Math.min(1, 1400 / width);
    const w = Math.round(width * shrink);
    const h = Math.round(height * shrink);
    if (sceneRef.current?.width !== w || sceneRef.current?.height !== h) sceneRef.current = paintScene(w, h);
    const image = new ImageData(new Uint8ClampedArray(sceneRef.current.data), w, h);
    const letters = rasterise(message || " ", w, h);
    for (let i = 0; i < image.data.length; i += 4) {
      image.data[i] = (image.data[i] & 254) | (letters[i + 3] > 127 ? 1 : 0);
    }
    const found = new ImageData(w, h);
    for (let i = 0; i < image.data.length; i += 4) {
      const bit = image.data[i] & 1;
      found.data[i] = bit ? HIDDEN[0] : 16;
      found.data[i + 1] = bit ? HIDDEN[1] : 8;
      found.data[i + 2] = bit ? HIDDEN[2] : 36;
      found.data[i + 3] = 255;
    }
    for (const [canvas, data] of [[picture, image], [secret, found]] as const) {
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")!.putImageData(data, 0, 0);
    }
  }, [width, height, message, fontReady]);

  // The lens follows the pointer, and wanders across the message on its own until then
  useFrames((time) => {
    if (!width || !lensRef.current || !rimRef.current) return;
    const goal = pointer.current ?? {
      x: width * (0.5 + 0.34 * Math.sin(time / 1500)),
      y: height * (0.38 + 0.06 * Math.sin(time / 900)),
    };
    const from = position.current ?? goal;
    const next = { x: from.x + (goal.x - from.x) * 0.16, y: from.y + (goal.y - from.y) * 0.16 };
    position.current = next;
    const radius = Math.max(Math.min(width, height) * 0.25, 105);
    lensRef.current.style.clipPath = hexagonAt(next.x, next.y, radius);
    rimRef.current.style.clipPath = hexagonAt(next.x, next.y, radius + 5);
  }, active);

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full overflow-hidden bg-[#1a0c48] text-white"
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={() => (pointer.current = null)}
    >
      <canvas ref={pictureRef} aria-hidden className="absolute inset-0 h-full w-full" />
      <div ref={rimRef} aria-hidden className="absolute inset-0 bg-white" style={{ clipPath: "circle(0)" }} />
      <div ref={lensRef} aria-hidden className="absolute inset-0" style={{ clipPath: "circle(0)" }}>
        <canvas ref={secretRef} className="h-full w-full" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-5 bg-gradient-to-t from-[#0d0622] via-[#0d0622]/80 to-transparent px-6 pb-[72px] pt-28 md:flex-row md:items-end md:justify-between md:px-[4vw]">
        <div>
          <h3 className="text-[clamp(3rem,7.6vw,8rem)] leading-[0.85] tracking-tight">StegoShield</h3>
          <p className="mt-3 max-w-[31em] text-lg leading-snug text-[#e6dbff] md:text-xl">
            This picture is hiding words in its pixels right now. The full app does it in images, audio, video and
            text, locked with AES-256.
          </p>
          <p className="mt-1 text-base text-[#cdb9f7] md:text-lg">Python, Flask, React</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <label className="pointer-events-auto block w-full md:w-[340px]">
            <span className="mb-1.5 block text-lg">Hide your own words</span>
            <input
              value={message}
              maxLength={40}
              onChange={(e) => setMessage(e.target.value)}
              className="h-[52px] w-full rounded-xl border-2 border-white/40 bg-[#160a35] px-4 text-xl text-[#d4ff78] outline-none focus:border-[#d4ff78]"
            />
          </label>
          <Links
            name="StegoShield"
            code="https://github.com/ShivarajNKengannavar/StegoShield"
            main="bg-[#d4ff78] text-[#160a35] hover:bg-[#c1ee60]"
          />
        </div>
      </div>
    </div>
  );
};

export default StegoShield;
