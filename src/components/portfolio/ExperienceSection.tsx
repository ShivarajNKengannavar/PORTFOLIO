import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";

interface Experience {
  title: string;
  org: string;
  period: string;
  desc: string;
  /** Headline fact shown inside the honeycomb cell. */
  fact: string;
  factLabel: string;
  tags?: string;
}

const experiences: Experience[] = [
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
    desc: "Engineered 4 high-scale SaaS applications. Successfully deployed one with active real-world users; remaining 3 scheduled for imminent launch.",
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

const HEX = "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)";

interface Stream {
  width: number;
  height: number;
  d: string;
  /** Vertical position of each cell, as a share of the list height. */
  stops: number[];
  /** Share of the stream's length reached at each cell. */
  lengths: number[];
}

const emptyStream: Stream = { width: 0, height: 0, d: "", stops: [0, 1], lengths: [0, 1] };

/** Honey enters from the top and curves through the centre of every cell. */
const buildStream = (list: HTMLElement): Stream => {
  // offset* ignores transforms, so entrance animations can't skew the measurement
  const points = Array.from(list.querySelectorAll<HTMLElement>("[data-cell]")).map((cell) => {
    let x = cell.offsetWidth / 2;
    let y = cell.offsetHeight / 2;
    let node: HTMLElement | null = cell;
    while (node && node !== list) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    return { x, y };
  });
  const height = list.offsetHeight;
  const ruler = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let d = `M ${points[0].x} 0`;
  const lengths = points.map((point, i) => {
    if (i === 0) {
      d += ` L ${point.x} ${point.y}`;
    } else {
      const previous = points[i - 1];
      const middle = (previous.y + point.y) / 2;
      d += ` C ${previous.x} ${middle}, ${point.x} ${middle}, ${point.x} ${point.y}`;
    }
    ruler.setAttribute("d", d);
    return ruler.getTotalLength();
  });
  const total = lengths[lengths.length - 1];
  return {
    width: list.offsetWidth,
    height,
    d,
    stops: [0, ...points.map((point) => point.y / height)],
    lengths: [0, ...lengths.map((length) => length / total)],
  };
};

interface CellProps {
  experience: Experience;
  progress: MotionValue<number>;
  /** Scroll progress at which the honey reaches this cell. */
  arrives: number;
}

const HoneyCell = ({ experience, progress, arrives }: CellProps) => {
  const fill = useTransform(progress, [arrives - 0.03, arrives + 0.07], [0, 1]);
  const level = useTransform(fill, [0, 1], ["100%", "-22%"]);
  const color = useTransform(fill, [0.45, 0.6], ["#ffffff", "#1a0d02"]);

  return (
    <div
      data-cell
      className="relative w-[92px] shrink-0 bg-[#5b3614] md:w-[clamp(230px,24vw,320px)]"
      style={{ clipPath: HEX, aspectRatio: "0.866" }}
    >
      <div className="absolute inset-[2px] overflow-hidden bg-[#140d08] md:inset-[3px]" style={{ clipPath: HEX }}>
        <motion.div className="absolute inset-0" style={{ y: level }}>
          {/* A slowly turning rounded block gives the honey its moving surface */}
          <motion.div
            className="absolute left-1/2 top-0 aspect-square w-[260%] rounded-[43%] bg-gradient-to-br from-[#ffc24d] via-[#ff9a1f] to-[#f97316]"
            style={{ x: "-50%" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
        <motion.div
          className="relative flex h-full flex-col items-center justify-center text-center"
          style={{ color }}
        >
          <span className="text-3xl leading-none md:text-[clamp(4.5rem,7.5vw,6.5rem)]">{experience.fact}</span>
          <span className="mt-3 hidden max-w-[9em] text-xl leading-tight md:block">{experience.factLabel}</span>
        </motion.div>
      </div>
    </div>
  );
};

export default function ExperienceSection() {
  const listRef = useRef<HTMLOListElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dropRef = useRef<SVGCircleElement>(null);
  const [stream, setStream] = useState<Stream>(emptyStream);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => setStream(buildStream(list));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 62%", "end 62%"] });
  const poured = useTransform(scrollYProgress, stream.stops, stream.lengths);

  // Keep the drop on the tip of the stream
  const placeDrop = (share: number) => {
    const path = pathRef.current;
    if (!path || !dropRef.current || !stream.d) return;
    const tip = path.getPointAtLength(path.getTotalLength() * share);
    dropRef.current.setAttribute("cx", String(tip.x));
    dropRef.current.setAttribute("cy", String(tip.y));
  };
  useMotionValueEvent(poured, "change", placeDrop);
  useLayoutEffect(() => placeDrop(poured.get()));

  const thickness = stream.width < 700 ? 8 : 16;

  return (
    <section id="experience" className="relative bg-black px-6 pt-24 text-white md:pt-36">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight">
          My <span className="aurora-text">Journey</span>
        </h2>

        <div className="relative">
          <svg
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 overflow-visible"
            width={stream.width}
            height={stream.height}
            fill="none"
            strokeLinecap="round"
          >
            <defs>
              <linearGradient id="honey" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={stream.height || 1}>
                <stop offset="0" stopColor="#ffc24d" />
                <stop offset="1" stopColor="#f97316" />
              </linearGradient>
            </defs>
            <path d={stream.d} stroke="#21160d" strokeWidth={thickness} />
            <motion.path
              ref={pathRef}
              d={stream.d}
              stroke="url(#honey)"
              strokeWidth={thickness}
              style={{ pathLength: poured }}
            />
            {/* Gloss */}
            <g transform={`translate(${-thickness / 5} 0)`}>
              <motion.path
                d={stream.d}
                stroke="#fff3d6"
                strokeOpacity={0.55}
                strokeWidth={thickness / 6}
                style={{ pathLength: poured }}
              />
            </g>
            <circle ref={dropRef} r={thickness} fill="#ffa62b" />
          </svg>

          <ol ref={listRef} className="relative space-y-14 pb-10 pt-16 md:space-y-28 md:pt-28">
            {experiences.map((exp, i) => (
              <li
                key={exp.title}
                className={`flex items-start gap-5 md:items-center md:gap-[7%] md:px-[6%] ${
                  i % 2 ? "md:flex-row-reverse" : ""
                }`}
              >
                <HoneyCell experience={exp} progress={scrollYProgress} arrives={stream.stops[i + 1] ?? 1} />

                <motion.div
                  className="min-w-0 flex-1"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-15% 0px" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="text-lg text-orange-300 md:text-2xl">{exp.period}</p>
                  <h3 className="mt-1 text-[2rem] leading-none tracking-tight md:mt-2 md:text-[clamp(3rem,5.4vw,4.75rem)]">
                    {exp.title}
                  </h3>
                  <p className="mt-2 text-lg leading-snug text-white md:mt-4 md:text-2xl">{exp.org}</p>
                  <p className="mt-3 max-w-xl text-lg leading-snug text-white/80 md:text-xl md:leading-normal">
                    {exp.desc}
                  </p>
                  <p className="mt-3 text-base text-orange-200 md:hidden">
                    {exp.fact === "OCI" ? "" : `${exp.fact} `}
                    {exp.factLabel}
                  </p>
                  {exp.tags && <p className="mt-2 text-base text-white/80 md:mt-4 md:text-lg">{exp.tags}</p>}
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
