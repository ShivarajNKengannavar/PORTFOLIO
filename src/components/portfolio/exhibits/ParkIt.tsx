import { useReducedMotion } from "framer-motion";
import { Play } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { BAY, CAR_BODY, CAR_GLASS, LETTERS, MARK } from "@/lib/parkit/mark";
import ParkItLaunch from "./ParkItLaunch";
import { Links, useFrames, useSize, type ExhibitProps } from "./shared";

/** Metres of street per screen pixel. */
const SCALE = 0.9;
/** ParkIt alerts you once you are this close, in metres. */
const NEARBY = 50;
const BLOCK = 170;
const GREEN = "#2be07f";
const TAU = Math.PI * 2;
/** Turn the short way round. */
const wrap = (a: number) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

/** The name as it is drawn in the app: the P is a map pin with a car parked in it. */
const Wordmark = ({ className }: { className: string }) => {
  let x = 90;
  return (
    <svg viewBox="0 -102 416 128" aria-hidden className={className}>
      <g transform="translate(-13 -104) scale(1.09)">
        <defs>
          <linearGradient id="parkit-mark" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="60" y2="120">
            <stop offset="0" stopColor="#8dffc4" />
            <stop offset="0.4" stopColor={GREEN} />
            <stop offset="1" stopColor="#0fa257" />
          </linearGradient>
        </defs>
        <path d={MARK} fill="url(#parkit-mark)" stroke="url(#parkit-mark)" strokeWidth="4" strokeLinejoin="round" />
        <circle cx={BAY.x} cy={BAY.y} r={BAY.r} fill="#0d1411" />
        <g transform={`translate(${BAY.x} ${BAY.y})`}>
          <path d={CAR_BODY} fill="#fff" />
          <path d={CAR_GLASS} fill="#0d1411" />
        </g>
      </g>
      {LETTERS.map((letter) => {
        const at = x;
        x += letter.w;
        return <path key={letter.ch} d={letter.d} transform={`translate(${at} 0)`} fill="#fff" />;
      })}
    </svg>
  );
};

const ParkIt = ({ active }: ExhibitProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<SVGGElement>(null);
  const lineRef = useRef<SVGPolylineElement>(null);
  const haloRef = useRef<SVGPolylineElement>(null);
  const lightRef = useRef<SVGRadialGradientElement>(null);
  const { width, height } = useSize(stageRef);
  const reduceMotion = useReducedMotion();
  const wide = width >= 768;
  const [film, setFilm] = useState(!reduceMotion);
  const [distance, setDistance] = useState(0);
  const [parked, setParked] = useState<{ x: number; y: number } | null>(null);

  const short = !wide && height < 700;
  const you = { x: width * 0.5, y: height * (wide ? 0.42 : short ? 0.29 : 0.34) };
  const drive = useRef({ x: 0, y: 0, heading: 0, arrow: 0, goal: null as null | { x: number; y: number }, last: 0, line: "" });

  // Drive in from the edge and park up the street
  useEffect(() => {
    if (!width || film) return;
    const d = drive.current;
    d.goal = { x: width * 0.8, y: height * (wide ? 0.24 : 0.2) };
    d.heading = 0;
    [d.x, d.y] = reduceMotion ? [d.goal.x, d.goal.y] : [d.goal.x - 40, height * 0.75];
    d.line = "";
    setParked(null);
  }, [width, height, wide, film, reduceMotion]);

  useFrames((time) => {
    const d = drive.current;
    const passed = Math.min(0.04, Math.max(0, (time - d.last) / 1000));
    d.last = time;
    if (d.goal) {
      const dx = d.goal.x - d.x, dy = d.goal.y - d.y, left = Math.hypot(dx, dy);
      if (left < 5 || reduceMotion) {
        d.x = d.goal.x;
        d.y = d.goal.y;
        setParked(d.goal);
        d.goal = null;
      } else {
        // Steer like a car: turn as you roll, and slow down for the corner and the bay
        const turn = wrap(Math.atan2(dx, -dy) - d.heading);
        d.heading += Math.max(-4.6 * passed, Math.min(4.6 * passed, turn));
        const speed = Math.min(460, 40 + left * 1.9) * Math.max(0.3, Math.cos(turn));
        d.x += Math.sin(d.heading) * speed * passed;
        d.y -= Math.cos(d.heading) * speed * passed;
        d.line += `${d.x.toFixed(1)},${d.y.toFixed(1)} `;
      }
    }
    carRef.current?.setAttribute("transform", `translate(${d.x} ${d.y}) rotate(${(d.heading * 180) / Math.PI}) scale(1.5)`);
    lineRef.current?.setAttribute("points", d.line);
    haloRef.current?.setAttribute("points", d.line);
    // The light travels with the car, a little ahead of it while it moves
    const ahead = d.goal ? 70 : 0;
    lightRef.current?.setAttribute("gradientTransform", `translate(${d.x + Math.sin(d.heading) * ahead} ${d.y - Math.cos(d.heading) * ahead})`);
    d.arrow += wrap(Math.atan2(d.x - you.x, you.y - d.y) - d.arrow) * Math.min(1, passed * 10 + (reduceMotion ? 1 : 0));
    if (arrowRef.current) arrowRef.current.style.transform = `rotate(${d.arrow}rad)`;
    setDistance(Math.round(Math.hypot(d.x - you.x, d.y - you.y) * SCALE));
  }, active && !film && width > 0);

  const park = (e: MouseEvent<HTMLDivElement>) => {
    if (film || (e.target as HTMLElement).closest("a, button")) return;
    const box = e.currentTarget.getBoundingClientRect();
    const d = drive.current;
    d.goal = { x: e.clientX - box.left, y: e.clientY - box.top };
    d.line = "";
    setParked(null);
  };

  const near = distance <= NEARBY;
  const arrow = Math.min(width * (wide ? 0.27 : 0.56), height * (wide ? 0.52 : short ? 0.2 : 0.28));

  return (
    <div ref={stageRef} onClick={park} className="relative h-full w-full overflow-hidden bg-[#0d1411] text-white">
      {/* The streets, seen from above */}
      <svg aria-hidden className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id="parkit-blocks" width={BLOCK} height={BLOCK} patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
            <rect width={BLOCK} height={BLOCK} fill="#343e3a" />
            <rect x="17" y="17" width={BLOCK - 34} height={BLOCK - 34} rx="6" fill="#1b2320" stroke="#56635d" strokeWidth="2" />
            <rect x="29" y="29" width="50" height={BLOCK - 58} rx="3" fill="#242d29" />
            <rect x="91" y="29" width={BLOCK - 120} height="42" rx="3" fill="#242d29" />
            <rect x="91" y="83" width={BLOCK - 120} height={BLOCK - 112} rx="3" fill="#20402f" />
            {/* Windows with the lights still on */}
            <path d="M38 44h7M58 72h7M38 104h7M102 42h7M124 56h7" stroke="#ffd98a" strokeWidth="5" opacity="0.75" />
            <path d={`M0 0H${BLOCK}M0 0V${BLOCK}`} stroke="#f4f7f0" strokeWidth="3" strokeDasharray="13 11" opacity="0.6" />
          </pattern>
          <radialGradient ref={lightRef} id="parkit-light" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={Math.max(260, width * 0.36)}>
            <stop offset="0" stopColor="#070c0a" stopOpacity="0" />
            <stop offset="0.3" stopColor="#070c0a" stopOpacity="0.15" />
            <stop offset="1" stopColor="#070c0a" stopOpacity="0.76" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#parkit-blocks)" />
        <rect width="100%" height="100%" fill="url(#parkit-light)" />
      </svg>

      {/* The arrow always points at the car */}
      <div
        ref={arrowRef}
        aria-hidden
        className="pointer-events-none absolute"
        style={{ width: arrow, height: arrow, left: you.x - arrow / 2, top: you.y - arrow / 2 }}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <defs>
            <linearGradient id="parkit-arrow-a" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#25cf75" />
              <stop offset="1" stopColor="#07703a" />
            </linearGradient>
            <linearGradient id="parkit-arrow-b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a4ffd0" />
              <stop offset="0.6" stopColor={GREEN} />
              <stop offset="1" stopColor="#1cbf69" />
            </linearGradient>
          </defs>
          <path d="M50 3 L92 94 L50 75 Z" fill="url(#parkit-arrow-a)" />
          <path d="M50 3 L8 94 L50 75 Z" fill="url(#parkit-arrow-b)" />
        </svg>
      </div>

      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
        {parked && (
          <g transform={`translate(${parked.x} ${parked.y})`}>
            {/* The 50 metre ring that sets off the alert */}
            <circle r={NEARBY / SCALE} fill={GREEN} fillOpacity={near ? 0.4 : 0.18} stroke={GREEN} strokeWidth="2.5" />
            {!reduceMotion && <circle key={`${parked.x}-${parked.y}`} r={NEARBY / SCALE} fill="none" stroke={GREEN} strokeWidth="3" className="parkit-ping" />}
          </g>
        )}
        {/* It paints the road as it drives, like in the opening */}
        <polyline ref={haloRef} fill="none" stroke="#fff6d6" strokeWidth="16" strokeLinejoin="round" opacity="0.12" />
        <polyline ref={lineRef} fill="none" stroke="#f4f7f0" strokeWidth="5" strokeLinejoin="round" />
        <g ref={carRef}>
          {!parked && <path d="M-8.5 -15L-20 -66H-1.5L-2.5 -15ZM8.5 -15L20 -66H1.5L2.5 -15Z" fill="#fff6d6" opacity="0.28" />}
          <path d={CAR_BODY} fill="#fff" />
          <path d={CAR_GLASS} fill="#0d1411" />
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-4 bg-gradient-to-t from-[#0d1411] via-[#0d1411]/90 to-transparent px-6 pb-[72px] pt-24 md:flex-row md:items-end md:justify-between md:px-[4vw]">
        <div>
          <h3 className="sr-only">ParkIt</h3>
          <Wordmark className="w-[min(62vw,430px)]" />
          <p className="mt-3 max-w-[25em] text-lg leading-snug md:text-2xl">
            Never lose your car again, even with no signal. Tap anywhere on the map to park.
          </p>
          <p className="mt-1 text-base text-[#a9ecc6] md:text-lg">React, TypeScript, Capacitor, Leaflet</p>
        </div>
        <div className="flex flex-wrap items-end gap-3 md:max-w-[640px] md:justify-end">
          <p className="flex-1 md:basis-full md:pb-1 md:text-right">
            <span className="block text-[clamp(2.6rem,7vw,7rem)] leading-[0.85] text-[#2be07f]">{distance} m</span>
            <span className="mt-2 block whitespace-nowrap text-base md:text-xl">{near ? "You're nearly there" : "back to your car"}</span>
          </p>
          {!reduceMotion && (
            <button
              type="button"
              onClick={() => setFilm(true)}
              aria-label="Play the opening"
              className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center gap-2 rounded-full border border-white/50 text-lg transition-colors hover:bg-white/10 md:w-auto md:px-5"
            >
              <Play aria-hidden className="h-4 w-4 fill-current" />
              <span className="hidden md:inline">Play the opening</span>
            </button>
          )}
          <div className="w-full md:w-auto">
            <Links
              name="ParkIt"
              code="https://github.com/ShivarajNKengannavar/ParkIt"
              demo="https://shivarajnkengannavar.github.io/ParkIt/?demo"
              main="bg-[#2be07f] text-[#0b1f17] hover:bg-[#5df0a0]"
              quiet="border border-white/50 text-white hover:bg-white/10"
            />
          </div>
        </div>
      </div>

      {film && <ParkItLaunch active={active} onDone={() => setFilm(false)} />}
    </div>
  );
};

export default ParkIt;
