import { motion, useMotionValueEvent, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Links, useSize, type ExhibitProps } from "./shared";

/** Metres of street per screen pixel. */
const SCALE = 0.9;
/** ParkIt alerts you once you are this close, in metres. */
const NEARBY = 50;
const BLOCK = 150;

const ParkIt = ({ active }: ExhibitProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const { width, height } = useSize(stageRef);
  const wide = width >= 768;
  const [distance, setDistance] = useState(0);

  // Where you stand, and where the car is as an offset from you
  const youX = width * 0.5;
  const youY = height * (wide ? 0.45 : 0.36);
  const spring = { stiffness: 60, damping: 13 };
  const carX = useSpring(0, spring);
  const carY = useSpring(0, spring);
  // Turn the short way round instead of spinning past north
  const heading = useRef(0);
  const angle = useTransform([carX, carY], ([x, y]: number[]) => {
    const target = (Math.atan2(x, -y) * 180) / Math.PI;
    heading.current += ((((target - heading.current) % 360) + 540) % 360) - 180;
    return heading.current;
  });
  const markX = useTransform(carX, (x) => youX + x);
  const markY = useTransform(carY, (y) => youY + y);

  const measure = () => setDistance(Math.round(Math.hypot(carX.get(), carY.get()) * SCALE));
  useMotionValueEvent(carX, "change", measure);
  useMotionValueEvent(carY, "change", measure);

  // Drive off to a corner of the map when the exhibit opens
  useEffect(() => {
    if (!active || !width) return;
    carX.set(width * (wide ? 0.31 : 0.34));
    carY.set(-height * (wide ? 0.22 : 0.17));
  }, [active, width, height, wide, carX, carY]);

  const park = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const box = e.currentTarget.getBoundingClientRect();
    carX.set(e.clientX - box.left - youX);
    carY.set(e.clientY - box.top - youY);
  };

  const near = distance <= NEARBY;
  const arrow = Math.min(width * (wide ? 0.3 : 0.62), height * (wide ? 0.58 : 0.34));

  return (
    <div ref={stageRef} onClick={park} className="relative h-full w-full overflow-hidden bg-[#06231c] text-white">
      {/* Night street plan */}
      <svg aria-hidden className="absolute inset-0 h-full w-full">
        <defs>
          <pattern
            id="parkit-blocks"
            width={BLOCK}
            height={BLOCK}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            <rect width={BLOCK} height={BLOCK} fill="#11503e" />
            <rect x="9" y="9" width={BLOCK * 0.55} height={BLOCK - 18} rx="5" fill="#08291f" />
            <rect x={BLOCK * 0.55 + 21} y="9" width={BLOCK * 0.45 - 30} height={BLOCK * 0.42} rx="5" fill="#0a3024" />
            <rect
              x={BLOCK * 0.55 + 21}
              y={BLOCK * 0.42 + 21}
              width={BLOCK * 0.45 - 30}
              height={BLOCK * 0.58 - 30}
              rx="5"
              fill="#08291f"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#parkit-blocks)" />
        <motion.line
          x1={youX}
          y1={youY}
          x2={markX}
          y2={markY}
          stroke="#3dffa8"
          strokeWidth="5"
          strokeDasharray="2 15"
          strokeLinecap="round"
        />
        {/* The 50 metre ring that triggers the alert */}
        <motion.circle
          cx={markX}
          cy={markY}
          r={NEARBY / SCALE}
          fill="#3dffa8"
          fillOpacity={near ? 0.45 : 0.16}
          stroke="#3dffa8"
          strokeWidth="2"
        />
      </svg>

      {/* The arrow always points at the car */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute"
        style={{ width: arrow, height: arrow, left: youX - arrow / 2, top: youY - arrow / 2, rotate: angle }}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <path d="M50 4 L86 92 L50 74 Z" fill="#17c97c" />
          <path d="M50 4 L14 92 L50 74 Z" fill="#7dffc6" />
        </svg>
      </motion.div>

      {/* The car */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 -ml-6 -mt-6 grid h-12 w-12 place-items-center rounded-xl bg-white text-3xl leading-none text-[#06231c] shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
        style={{ x: markX, y: markY }}
      >
        P
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-4 bg-gradient-to-t from-[#041812] via-[#041812]/85 to-transparent px-6 pb-[72px] pt-24 md:flex-row md:items-end md:justify-between md:px-[4vw]">
        <div>
          <h3 className="text-[clamp(3.6rem,10vw,10.5rem)] leading-[0.82] tracking-tight">ParkIt</h3>
          <p className="mt-3 max-w-[25em] text-lg leading-snug md:text-2xl">
            Never lose your car again, even with no signal. Tap anywhere on the map to park.
          </p>
          <p className="mt-1 text-base text-[#b5f5d8] md:text-lg">React, TypeScript, Capacitor, Leaflet</p>
        </div>
        <div className="flex flex-row-reverse items-end justify-between gap-4 md:flex-col md:items-end">
          <p className="text-right">
            <span className="block text-[clamp(2.6rem,7vw,7rem)] leading-[0.85] text-[#7dffc6]">{distance} m</span>
            <span className="mt-2 block text-lg md:text-xl">{near ? "You're nearly there" : "back to your car"}</span>
          </p>
          <Links
            name="ParkIt"
            code="https://gitlab.com/shivarajnkengannavar/parkit"
            main="bg-[#7dffc6] text-[#06231c] hover:bg-[#5df0b0]"
          />
        </div>
      </div>
    </div>
  );
};

export default ParkIt;
