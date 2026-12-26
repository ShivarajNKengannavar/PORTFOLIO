import { useMemo, useRef, type PointerEvent } from "react";
import { Links, useFrames, useSize, type ExhibitProps } from "./shared";

/** Screen pixels per fire cell. */
const CELL = 5;
/** Heat at which a cell counts as fire, 0 to 255. */
const THRESHOLD = 112;
const FRAME_MS = 1000 / 36;

/** Black, ember, orange, amber, near-white. */
const palette = (() => {
  const stops = [
    [0, 7, 5, 6], [45, 48, 8, 6], [100, 168, 30, 6], [150, 240, 96, 10], [200, 255, 178, 48], [255, 255, 246, 212],
  ];
  const table = new Uint8ClampedArray(256 * 3);
  for (let heat = 0; heat < 256; heat++) {
    const k = Math.max(1, stops.findIndex((stop) => stop[0] >= heat));
    const [a, b] = [stops[k - 1], stops[k]];
    const t = (heat - a[0]) / (b[0] - a[0]);
    for (let c = 0; c < 3; c++) table[heat * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * t;
  }
  return table;
})();

const PyroGuard = ({ active }: ExhibitProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const fireRef = useRef<HTMLCanvasElement>(null);
  const traceRef = useRef<HTMLCanvasElement>(null);
  const shareRef = useRef<HTMLSpanElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const last = useRef(0);
  const { width, height } = useSize(stageRef);

  const sim = useMemo(() => {
    const w = Math.max(2, Math.ceil(width / CELL));
    const h = Math.max(2, Math.ceil(height / CELL));
    return { w, h, heat: new Float32Array(w * h), image: new ImageData(w, h) };
  }, [width, height]);

  useFrames((time) => {
    const fire = fireRef.current?.getContext("2d");
    const pen = traceRef.current?.getContext("2d");
    if (!width || !fire || !pen || time - last.current < FRAME_MS) return;
    last.current = time;
    const { w, h, heat, image } = sim;

    // Fuel along the ground in a few drifting beds, plus a torch under the pointer
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const bed = Math.sin(u * 9 + time / 2100) + Math.sin(u * 17 - time / 1500) * 0.6 + u * 1.1 - 0.35;
      heat[(h - 1) * w + x] = bed > 0.25 ? 190 + Math.random() * 65 : Math.max(0, bed * 100);
    }
    if (pointer.current) {
      const cx = Math.round(pointer.current.x / CELL);
      const cy = Math.round(pointer.current.y / CELL);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x >= 0 && x < w && y >= 0 && y < h && (dx * dx) / 36 + (dy * dy) / 16 <= 1) {
            heat[y * w + x] = 215 + Math.random() * 40;
          }
        }
      }
    }

    // Heat rises, wanders sideways and cools
    // Cold draughts wind up through the flames and split them into tongues
    const cooling = 330 / h;
    for (let y = 0; y < h - 1; y++) {
      const sway = Math.sin(y * 0.06 + time / 520) * 2.4 + time / 1900;
      for (let x = 0; x < w; x++) {
        const draught = 1 + 0.75 * Math.sin(x * 0.17 + sway) + 0.55 * Math.sin(x * 0.41 - sway * 1.7);
        const drift = ((Math.random() * 3) | 0) - 1;
        const from = Math.min(w - 1, Math.max(0, x + drift));
        const below = (y + 1) * w;
        const mix = (heat[below + from] * 2 + heat[below + x] + heat[Math.min(h - 1, y + 2) * w + x]) / 4;
        heat[y * w + x] = Math.max(0, mix - Math.random() * cooling * 2 * Math.max(0.3, draught));
      }
    }

    // Find the fire in the frame: threshold, outline, bounding box
    pen.clearRect(0, 0, w * CELL, h * CELL);
    pen.fillStyle = "#7df9ff";
    let hot = 0;
    let [left, top, right] = [w, h, 0];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const value = heat[i] | 0;
        image.data[i * 4] = palette[value * 3];
        image.data[i * 4 + 1] = palette[value * 3 + 1];
        image.data[i * 4 + 2] = palette[value * 3 + 2];
        image.data[i * 4 + 3] = 255;
        if (value < THRESHOLD) continue;
        hot++;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > 0 && heat[i - w] < THRESHOLD) pen.fillRect(x * CELL, y * CELL - 1, CELL, 2);
        if (x > 0 && heat[i - 1] < THRESHOLD) pen.fillRect(x * CELL - 1, y * CELL, 2, CELL);
        if (x < w - 1 && heat[i + 1] < THRESHOLD) pen.fillRect((x + 1) * CELL - 1, y * CELL, 2, CELL);
      }
    }
    fire.putImageData(image, 0, 0);

    if (hot) {
      const arm = 34;
      const y = top * CELL;
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = 4;
      pen.beginPath();
      for (const [x, inward] of [[left * CELL + 3, 1], [(right + 1) * CELL - 3, -1]]) {
        pen.moveTo(x, y + arm);
        pen.lineTo(x, y);
        pen.lineTo(x + arm * inward, y);
      }
      pen.stroke();
    }
    if (shareRef.current) shareRef.current.textContent = `${Math.round((hot / (w * h)) * 100)}%`;
  }, active);

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full overflow-hidden bg-[#070506] text-white"
      onPointerMove={track}
      onPointerDown={track}
      onPointerLeave={() => (pointer.current = null)}
    >
      <canvas ref={fireRef} aria-hidden width={sim.w} height={sim.h} className="absolute inset-0 h-full w-full" />
      <canvas
        ref={traceRef}
        aria-hidden
        width={sim.w * CELL}
        height={sim.h * CELL}
        className="absolute inset-0 h-full w-full"
      />

      {/* Keeps the words readable when flames climb behind them */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-[#070506]/90 via-[#070506]/65 to-transparent md:h-[62%]"
      />

      <div className="pointer-events-none relative flex flex-col gap-5 px-6 pt-[92px] [text-shadow:0_1px_14px_#070506] md:flex-row md:items-start md:justify-between md:px-[4vw] md:pt-[108px]">
        <div>
          <h3 className="text-[clamp(3.1rem,8.6vw,9rem)] leading-[0.85] tracking-tight">PyroGuard AI</h3>
          <p className="mt-4 max-w-[25em] text-lg leading-snug md:text-2xl">
            Deep learning that picks fire out of live video. This fire is simulated: move across it, and watch the
            outline keep up.
          </p>
          <p className="mt-2 text-base text-white/85 md:text-lg">PyTorch, OpenCV, Flask, Next.js</p>
          <div className="mt-5 [text-shadow:none]">
            <Links
              name="PyroGuard AI"
              code="https://github.com/ShivarajNKengannavar/REAL-TIME-FIRE-DETECTION-AND-SEGMENTATION"
              main="bg-white text-black hover:bg-white/85"
            />
          </div>
        </div>
        <p className="flex items-baseline gap-3 md:block md:text-right">
          <span ref={shareRef} className="block text-[clamp(3rem,8.6vw,9rem)] leading-[0.85] text-[#7df9ff]">
            0%
          </span>
          <span className="block text-lg md:mt-3 md:text-2xl">of this frame is on fire</span>
        </p>
      </div>
    </div>
  );
};

export default PyroGuard;
