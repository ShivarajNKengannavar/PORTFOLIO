import beeFrames from "@/assets/bee.webp";
import { asset } from "@/lib/asset";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUp, Film } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { useFrames } from "./exhibits/shared";
import HoneyWords from "./HoneyWords";

/** One wave is this long; the strip slides by exactly one, so the loop has no seam. */
const WAVE = 500;

const wave = (height: number) =>
  `M ${-WAVE} 0 q ${WAVE / 4} ${-height} ${WAVE / 2} 0 ${`t ${WAVE / 2} 0 `.repeat(7)}V 600 H ${-WAVE} Z`;

const COMB =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='97' viewBox='0 0 56 97'%3E%3Cpath d='M28 1 55 16.500v31L28 63 1 47.500v-31zM28 63v34' fill='none' stroke='%23ff9d2e' stroke-width='1.500'/%3E%3C/svg%3E\")";

const sections = [
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
  { name: "Contact", href: "#contact" },
];

const link =
  "inline-flex min-h-11 items-center text-lg underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1c0a02] md:text-xl";

const readTime = () =>
  new Date()
    .toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true })
    .replace(/\s/g, "\u00a0");

/** The time where I am, whatever the visitor's own clock says. */
const useBengaluruTime = () => {
  const [time, setTime] = useState(readTime);
  useEffect(() => {
    const timer = setInterval(() => setTime(readTime()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

/** The bee picture: a turn from side-on to face-on across, three wing positions down */
const TURNS = 8;
const WING_BEAT = [0, 1, 2, 1];

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const combRef = useRef<HTMLDivElement>(null);
  const beeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bees = useRef([0, 1, 2].map((i) => ({ x: 200 + i * 300, y: 120, vx: 0, vy: 0, left: false, turn: 1 })));
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const onScreen = useInView(footerRef);
  const time = useBengaluruTime();
  const flowing = onScreen && !reduceMotion;

  // Three bees wander over the words, and come to look at the mouse
  useFrames((now) => {
    const box = footerRef.current;
    if (!box) return;
    const { offsetWidth: width, offsetHeight: height } = box;
    const t = now / 1000;
    bees.current.forEach((bee, i) => {
      const element = beeRefs.current[i];
      if (!element) return;
      const goal = pointer.current
        ? {
            x: pointer.current.x + Math.cos(t * 1.5 + i * 2.1) * (70 + i * 26),
            y: pointer.current.y + Math.sin(t * 1.9 + i * 2.1) * (48 + i * 14),
          }
        : {
            x: width * (0.5 + 0.42 * Math.sin(t * (0.23 + i * 0.05) + i * 2.2)),
            y: height * (0.42 + 0.22 * Math.sin(t * (0.41 + i * 0.07) + i * 1.4)),
          };
      bee.vx = (bee.vx + (goal.x - bee.x) * 0.0035) * 0.93;
      bee.vy = (bee.vy + (goal.y - bee.y) * 0.0035) * 0.93;
      bee.x += bee.vx;
      bee.y += bee.vy;
      if (Math.abs(bee.vx) > 0.8) bee.left = bee.vx < 0;
      const bob = Math.sin(t * 7 + i) * 3;
      const lean = Math.max(-20, Math.min(20, bee.vy * 5));
      // Turns by showing the next side of the bee, by way of facing you; left is the mirror of right
      const swing = (bee.left ? -1 : 1) - bee.turn;
      bee.turn += Math.max(-0.045, Math.min(0.045, swing * 0.12));
      const side = Math.round((1 - Math.min(1, Math.abs(bee.turn))) * (TURNS - 1));
      const beat = WING_BEAT[(Math.floor(now / 28) + i) % WING_BEAT.length];
      element.style.backgroundPosition = `${(side / (TURNS - 1)) * 100}% ${beat * 50}%`;
      element.style.transform = `translate(${bee.x.toFixed(1)}px, ${(bee.y + bob).toFixed(1)}px) translate(-50%, -50%) scaleX(${bee.turn < 0 ? -1 : 1}) rotate(${(lean * Math.abs(bee.turn)).toFixed(1)}deg)`;
    });
  }, onScreen);

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const at = { x: event.clientX - box.left, y: event.clientY - box.top };
    pointer.current = at;
    combRef.current?.style.setProperty("--x", `${at.x}px`);
    combRef.current?.style.setProperty("--y", `${at.y}px`);
  };

  return (
    <footer
      ref={footerRef}
      onPointerMove={follow}
      onPointerLeave={() => (pointer.current = null)}
      className="relative flex flex-col justify-between overflow-hidden bg-black pt-20 text-white md:min-h-screen md:pt-28"
    >
      {/* The hive behind it all; the mouse is the lamp */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "radial-gradient(60% 55% at 50% 62%, rgba(150,60,8,0.3), rgba(70,24,4,0.16) 55%, transparent)" }}
      />
      <div
        ref={combRef}
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: COMB,
          opacity: 0.4,
          maskImage: "radial-gradient(340px circle at var(--x, 50%) var(--y, 45%), black, rgba(0,0,0,0.16) 75%)",
          WebkitMaskImage: "radial-gradient(340px circle at var(--x, 50%) var(--y, 45%), black, rgba(0,0,0,0.16) 75%)",
        }}
      />

      <div className="relative z-10 px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[17em] text-2xl leading-snug md:text-3xl">
            You made it to the end. <span className="text-orange-300">It is {time} here in Bengaluru.</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/credits"
              className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-orange-500 px-6 text-lg text-black transition-colors hover:bg-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
            >
              <Film size={19} aria-hidden /> View credits
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
              className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-white/40 bg-black/40 px-6 text-lg transition-colors hover:border-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
            >
              <ArrowUp size={19} aria-hidden /> Back to top
            </button>
          </div>
        </div>
      </div>

      <div className="relative px-4 md:px-6">
        <HoneyWords />
      </div>

      {/* The pool everything drips into */}
      <div className="relative mt-10 text-[#1c0a02] md:mt-0">
        <svg aria-hidden viewBox="0 0 1000 60" preserveAspectRatio="none" className="block h-12 w-full md:h-16">
          <linearGradient id="pool" x1="0" y1="-12" x2="0" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffd45c" />
            <stop offset="0.35" stopColor="#ffb02a" />
            <stop offset="1" stopColor="#ff9f1c" />
          </linearGradient>
          {[
            { fill: "#b5650a", shine: 0.35, height: 30, seconds: 9, x: [0, -WAVE] },
            { fill: "url(#pool)", shine: 0.9, height: 24, seconds: 6, x: [-WAVE, 0] },
          ].map(({ fill, shine, height, seconds, x }) => (
            <motion.path
              key={fill}
              d={wave(height)}
              fill={fill}
              stroke="#ffe9a8"
              strokeOpacity={shine}
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              initial={{ x: x[0], y: 32 }}
              animate={{ x: flowing ? x : x[0], y: 32 }}
              transition={flowing ? { x: { duration: seconds, ease: "linear", repeat: Infinity } } : { duration: 0 }}
            />
          ))}
        </svg>
        <div className="-mt-px bg-gradient-to-b from-[#ff9f1c] to-[#ef7d0c] px-6 pb-6 pt-1">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
              {sections.map(({ name, href }) => (
                <a key={name} href={href} className={link}>
                  {name}
                </a>
              ))}
              <a href={asset("/Shivaraj_N_Kengannavar_Resume.pdf")} download className={link}>
                Resume
              </a>
            </nav>
            <p className="text-base md:text-lg">© {new Date().getFullYear()} Shivaraj N Kengannavar</p>
          </div>
        </div>
      </div>

      {!reduceMotion &&
        [128, 100, 76].map((size, i) => (
          <div
            key={size}
            ref={(element) => (beeRefs.current[i] = element)}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-[5]"
            style={{
              width: `min(${size}px, ${size * 0.16}vw)`,
              aspectRatio: "1",
              backgroundImage: `url(${beeFrames})`,
              backgroundSize: `${TURNS * 100}% 300%`,
              transform: "translate(-200px, -200px)",
            }}
          />
        ))}
    </footer>
  );
};

export default Footer;
