import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useMemo, useRef } from "react";
import { HEX, useMedia, useSize } from "./exhibits/shared";

interface Milestone {
  title: string;
  org: string;
  period: string;
  desc: string;
  /** Headline fact, shown largest. */
  fact: string;
  factLabel: string;
  tags?: string;
}

const milestones: Milestone[] = [
  {
    title: "Intern at Exotel",
    org: "Bengaluru",
    period: "Aug 2026 – Present",
    desc: "Tracing API and integration failures through the logs to their root cause.",
    fact: "Now",
    factLabel: "finding out why things break",
  },
  {
    title: "Freelance Mentor",
    org: "Independent",
    period: "2024 – Present",
    desc: "Guiding the next generation of developers through personalized mentorship.",
    fact: "30+",
    factLabel: "students mentored",
  },
  {
    title: "Full Stack Intern",
    org: "SHLR TECHNOSOFT Priv Ltd",
    period: "Feb – May 2026",
    desc: "One is live with real users. The other three are scheduled for launch.",
    fact: "4",
    factLabel: "SaaS apps engineered",
    tags: "Node.js, Angular, Redis, Brevo",
  },
  {
    title: "Java Intern",
    org: "Besant Technologies",
    period: "2025",
    desc: "Built backend systems and worked on real-world Java applications.",
    fact: "5+",
    factLabel: "projects",
    tags: "Java, MySQL",
  },
  {
    title: "OCI Certified",
    org: "Oracle Cloud",
    period: "2025",
    desc: "Certified in Oracle Cloud Infrastructure, Generative AI foundations.",
    fact: "OCI",
    factLabel: "Gen AI certified",
  },
];

const LAST = milestones.length - 1;
/** Share of each leg the camera rests on a cell before moving on. */
const REST = 0.4;
/** Steps after the last cell: rest, pull back, hold the full view. */
const FINALE = 1.5;
const STEPS = LAST + FINALE;
const STEP_VH = 95;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);

/** How far along the stream the camera is, in cells: rests at whole numbers. */
const travelled = (step: number) => {
  const leg = Math.floor(step);
  return leg >= LAST ? LAST : leg + ease(clamp((step - leg - REST) / (1 - REST)));
};
const pulledBack = (step: number) => ease(clamp((step - LAST - 0.35) / 0.75));

interface Point {
  x: number;
  y: number;
}

/** Places the cells and the stream for a stage of this size, in pixels at zoom 1. */
const buildWorld = (width: number, height: number) => {
  const wide = width >= 768;
  const header = 76;
  const cellW = Math.min(width * (wide ? 0.5 : 0.94), (height - header - 40) * 0.866);
  const cellH = cellW / 0.866;
  const layout = wide
    ? [[0, 0], [1.55, 0.62], [3.1, -0.05], [4.65, 0.55], [6.2, -0.05]]
    : [[0, 0], [0.75, 1.35], [-0.1, 2.7], [0.65, 4.05], [-0.1, 5.4]];
  const cells: Point[] = layout.map(([x, y]) => ({ x: x * cellW, y: y * cellH }));

  // One cubic curve per leg; the same control points drive the camera
  const legs = cells.slice(1).map((to, i) => {
    const from = cells[i];
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    return wide
      ? { from, a: { x: middle.x, y: from.y }, b: { x: middle.x, y: to.y }, to }
      : { from, a: { x: from.x, y: middle.y }, b: { x: to.x, y: middle.y }, to };
  });
  const along = (distance: number): Point => {
    const leg = Math.min(legs.length - 1, Math.floor(distance));
    const t = distance - leg;
    const u = 1 - t;
    const { from, a, b, to } = legs[leg];
    const at = (k: "x" | "y") =>
      u * u * u * from[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t * t * t * to[k];
    return { x: at("x"), y: at("y") };
  };

  const xs = cells.map((c) => c.x);
  const ys = cells.map((c) => c.y);
  const [minX, maxX] = [Math.min(...xs) - cellW / 2, Math.max(...xs) + cellW / 2];
  const [minY, maxY] = [Math.min(...ys) - cellH / 2, Math.max(...ys) + cellH / 2];
  return {
    wide,
    cellW,
    cellH,
    cells,
    legs,
    along,
    centre: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
    fit: Math.min((width * 0.92) / (maxX - minX), ((height - header) * 0.9) / (maxY - minY)),
    /** Middle of the space below the site header. */
    eye: { x: width / 2, y: header + (height - header) / 2 },
  };
};

type World = ReturnType<typeof buildWorld>;

const pathOf = ({ from, a, b, to }: World["legs"][number]) =>
  `M ${from.x} ${from.y} C ${a.x} ${a.y}, ${b.x} ${b.y}, ${to.x} ${to.y}`;

interface PartProps {
  world: World;
  index: number;
  step: MotionValue<number>;
}

const StreamLeg = ({ world, index, step }: PartProps) => {
  const d = pathOf(world.legs[index]);
  const thickness = world.cellW * 0.075;
  // The honey runs a little ahead of the camera
  const poured = useTransform(step, (s) => clamp((travelled(s) - index) * 1.12));
  const opacity = useTransform(poured, (p) => (p > 0.002 ? 1 : 0));
  return (
    <>
      <path d={d} stroke="#23170c" strokeWidth={thickness} />
      <motion.path d={d} stroke="#ff9d22" strokeWidth={thickness} style={{ pathLength: poured, opacity }} />
      <g transform={`translate(${-thickness * 0.16} ${-thickness * 0.2})`}>
        <motion.path
          d={d}
          stroke="#ffe2a6"
          strokeWidth={thickness * 0.14}
          style={{ pathLength: poured, opacity }}
        />
      </g>
    </>
  );
};

const HoneyCell = ({ world, index, step }: PartProps) => {
  const milestone = milestones[index];
  const { cellW, cellH, cells, wide } = world;
  const fill = useTransform(step, [index - 0.12, index + 0.2], [0, 1]);
  const level = useTransform(fill, [0, 1], ["100%", "-24%"]);
  const color = useTransform(fill, [0.45, 0.62], ["#ffffff", "#1a0d02"]);

  return (
    <li
      className="absolute"
      style={{
        width: cellW,
        height: cellH,
        left: cells[index].x - cellW / 2,
        top: cells[index].y - cellH / 2,
      }}
    >
      <div aria-hidden className="absolute inset-0 bg-[#7a4a18]" style={{ clipPath: HEX }}>
        <div className="absolute inset-[4px] overflow-hidden bg-[#150d07]" style={{ clipPath: HEX }}>
          <motion.div className="absolute inset-0" style={{ y: level }}>
            {/* A slowly turning rounded block gives the honey its moving surface */}
            <motion.div
              className="absolute left-1/2 top-0 aspect-square w-[260%] rounded-[43%] bg-gradient-to-br from-[#ffc24d] via-[#ff9d22] to-[#f97316]"
              style={{ x: "-50%" }}
              animate={{ rotate: 360 }}
              transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
      </div>
      <motion.div
        className="relative flex h-full flex-col items-center justify-center text-center"
        style={{ color, fontSize: cellW * (wide ? 0.036 : 0.046), padding: `0 ${cellW * 0.1}px` }}
      >
        <p className="text-[1.1em] leading-tight">{milestone.period}</p>
        <p className="text-[6.6em] leading-[0.95] max-md:text-[4.6em]">{milestone.fact}</p>
        <p className="text-[1.3em] leading-tight">{milestone.factLabel}</p>
        <h3 className="mt-[0.45em] whitespace-nowrap text-[2.5em] leading-none tracking-tight max-md:text-[1.95em]">
          {milestone.title}
        </h3>
        <p className="mt-[0.35em] text-[1.15em] leading-tight">{milestone.org}</p>
        <p className="mt-[0.6em] max-w-[23em] text-[1em] leading-snug">{milestone.desc}</p>
        {milestone.tags && <p className="mt-[0.5em] text-[0.95em] leading-tight">{milestone.tags}</p>}
      </motion.div>
    </li>
  );
};

/** The camera rides the honey from cell to cell, then pulls back to show the whole path. */
const JourneyFilm = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { width, height } = useSize(stageRef);
  const world = useMemo(() => buildWorld(width || 1280, height || 760), [width, height]);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const step = useTransform(scrollYProgress, [0, 1], [0, STEPS]);

  // Zoom eases out mid-leg so you see where the honey is heading, then right back for the finale
  const camera = (s: number) => {
    const distance = travelled(s);
    const midLeg = Math.sin((distance % 1) * Math.PI);
    const back = pulledBack(s);
    const zoom = (1 - 0.38 * midLeg) * (1 - back) + world.fit * back;
    const spot = distance >= LAST ? world.cells[LAST] : world.along(distance);
    const x = spot.x + (world.centre.x - spot.x) * back;
    const y = spot.y + (world.centre.y - spot.y) * back;
    return { zoom, x: world.eye.x - x * zoom, y: world.eye.y - y * zoom };
  };
  const x = useTransform(step, (s) => camera(s).x);
  const y = useTransform(step, (s) => camera(s).y);
  const scale = useTransform(step, (s) => camera(s).zoom);

  const { cellW, cellH, cells, legs } = world;
  const comb = cellW * 0.5;
  const combH = comb / 0.866;

  return (
    <div ref={trackRef} className="relative" style={{ height: `calc(100vh + ${STEPS * STEP_VH}vh)` }}>
      <div ref={stageRef} data-stage className="sticky top-0 h-screen overflow-hidden">
        <motion.div
          className="absolute left-0 top-0 h-0 w-0 will-change-transform"
          style={{ x, y, scale, transformOrigin: "0 0" }}
        >
          <svg
            aria-hidden
            width="1"
            height="1"
            className="absolute left-0 top-0 max-w-none overflow-visible"
            fill="none"
            strokeLinecap="round"
          >
            <defs>
              {/* Empty comb behind everything, so the camera's movement can be felt */}
              <pattern id="journey-comb" width={comb} height={combH * 1.5} patternUnits="userSpaceOnUse">
                <path
                  d={`M0 ${combH * 0.25} L${comb / 2} 0 L${comb} ${combH * 0.25} V${combH * 0.75} L${comb / 2} ${combH} L0 ${combH * 0.75} Z M${comb / 2} ${combH} V${combH * 1.5}`}
                  stroke="#2a1b0e"
                  strokeWidth="3"
                />
              </pattern>
            </defs>
            <rect
              x={-cellW * 2}
              y={-cellH * 2}
              width={cellW * 11}
              height={cellH * 10}
              fill="url(#journey-comb)"
            />
            <path
              d={`M ${cells[0].x} ${cells[0].y - cellH * 2} V ${cells[0].y}`}
              stroke="#ff9d22"
              strokeWidth={cellW * 0.075}
            />
            {legs.map((_, i) => (
              <StreamLeg key={i} world={world} index={i} step={step} />
            ))}
          </svg>
          <ol>
            {milestones.map((milestone, i) => (
              <HoneyCell key={milestone.title} world={world} index={i} step={step} />
            ))}
          </ol>
        </motion.div>
      </div>
    </div>
  );
};

/** Same story without camera moves, for reduced motion and very short screens. */
const JourneyList = () => (
  <ol className="mx-auto max-w-6xl space-y-14 px-6 pb-16">
    {milestones.map((milestone) => (
      <li key={milestone.title} className="grid gap-4 md:grid-cols-[16rem_1fr] md:gap-10">
        <p className="text-orange-300">
          <span className="block text-7xl leading-none">{milestone.fact}</span>
          <span className="mt-2 block text-xl">{milestone.factLabel}</span>
        </p>
        <div>
          <h3 className="text-4xl leading-none md:text-5xl">{milestone.title}</h3>
          <p className="mt-3 text-xl">
            {milestone.org}, {milestone.period}
          </p>
          <p className="mt-2 max-w-xl text-lg text-white/85">{milestone.desc}</p>
          {milestone.tags && <p className="mt-2 text-lg text-white/85">{milestone.tags}</p>}
        </div>
      </li>
    ))}
  </ol>
);

export default function ExperienceSection() {
  const reduceMotion = useReducedMotion();
  const tallEnough = useMedia("(min-height: 560px)");

  return (
    <section id="experience" className="relative bg-black text-white">
      <div className="px-6">
        <h2 className="mx-auto max-w-6xl pb-12 pt-24 text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight md:pt-36">
          My <span className="aurora-text">Journey</span>
        </h2>
      </div>
      {reduceMotion || !tallEnough ? <JourneyList /> : <JourneyFilm />}
    </section>
  );
}
