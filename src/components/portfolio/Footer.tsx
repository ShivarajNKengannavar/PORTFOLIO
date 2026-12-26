import beeFrames from "@/assets/bee.webp";
import { asset } from "@/lib/asset";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowUp, Film } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { useFrames } from "./exhibits/shared";

const WIDTH = 1000;
const HEIGHT = 300;
const BASELINE = 212;
/** One wave is this long; the strip slides by exactly one, so the loop has no seam. */
const WAVE = 500;

const wave = (height: number) =>
  `M ${-WAVE} 0 q ${WAVE / 4} ${-height} ${WAVE / 2} 0 ${`t ${WAVE / 2} 0 `.repeat(7)}V ${HEIGHT * 2} H ${-WAVE} Z`;

const waves = [
  { height: 34, seconds: 7, fill: "#b8420c", x: [0, -WAVE] },
  { height: 26, seconds: 4.6, fill: "url(#footer-honey)", x: [-WAVE, 0] },
];

/** Where honey leaves the letters: under the T, the n and the u, and off the tail of the y. */
const drips = [
  { x: 84, y: BASELINE - 3, delay: 0.4, every: 4.2 },
  { x: 462, y: BASELINE - 3, delay: 2.1, every: 5.1 },
  { x: 650, y: BASELINE + 32, delay: 1.2, every: 3.6 },
  { x: 928, y: BASELINE - 3, delay: 3, every: 4.7 },
];

const bubbles = [90, 215, 330, 405, 540, 690, 790, 905].map((x, i) => ({
  x,
  radius: 3 + ((i * 7) % 5),
  seconds: 3.4 + ((i * 5) % 4) * 0.7,
  delay: (i * 1.3) % 4,
}));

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

/** Three wing positions, side by side in one picture, played up and down */
const WING_BEAT = [0, 1, 2, 1];

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const combRef = useRef<HTMLDivElement>(null);
  const beeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bees = useRef([0, 1, 2].map((i) => ({ x: 200 + i * 300, y: 120, vx: 0, vy: 0, left: false, turn: 1 })));
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [fontSize, setFontSize] = useState(205);
  const reduceMotion = useReducedMotion();
  const onScreen = useInView(footerRef);
  const time = useBengaluruTime();
  const flowing = onScreen && !reduceMotion;

  // Sized so the words run from edge to edge, whatever the font measures
  useEffect(() => {
    let gone = false;
    document.fonts.ready.then(() => {
      const text = textRef.current;
      if (gone || !text) return;
      const size = parseFloat(getComputedStyle(text).fontSize);
      const width = text.getComputedTextLength();
      if (width > 0) setFontSize((size * (WIDTH - 70)) / width);
    });
    return () => {
      gone = true;
    };
  }, []);

  // Honey rises inside the letters as the page runs out, and sloshes with the scroll
  const { scrollY, scrollYProgress } = useScroll({ target: footerRef, offset: ["start end", "end end"] });
  const level = useSpring(useTransform(scrollYProgress, [0.3, 1], [HEIGHT, 56]), { stiffness: 60, damping: 16 });
  const tilt = useSpring(useTransform(useVelocity(scrollY), [-2500, 2500], [-7, 7]), { stiffness: 70, damping: 7 });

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
      if (Math.abs(bee.vx) > 0.35) bee.left = bee.vx < 0;
      const bob = Math.sin(t * 7 + i) * 3;
      const lean = Math.max(-20, Math.min(20, bee.vy * 5));
      // Swings round through its own width instead of flipping like a sticker
      bee.turn += ((bee.left ? -1 : 1) - bee.turn) * 0.16;
      const beat = WING_BEAT[(Math.floor(now / 28) + i) % WING_BEAT.length];
      element.style.backgroundPositionX = `${beat * 50}%`;
      element.style.transform = `translate(${bee.x.toFixed(1)}px, ${(bee.y + bob).toFixed(1)}px) translate(-50%, -50%) scaleX(${bee.turn.toFixed(2)}) rotate(${lean.toFixed(1)}deg)`;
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

  const words = {
    x: WIDTH / 2,
    y: BASELINE,
    textAnchor: "middle" as const,
    style: { fontSize, letterSpacing: "-0.02em" },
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
        style={{ background: "radial-gradient(60% 55% at 50% 62%, rgba(226,96,12,0.42), rgba(110,36,4,0.2) 55%, transparent)" }}
      />
      <div
        ref={combRef}
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage: COMB,
          opacity: 0.55,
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
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Thank you"
          className="mx-auto mt-10 block w-full max-w-[1500px] overflow-visible md:mt-4"
        >
          <defs>
            <clipPath id="thank-you">
              <text {...words}>Thank you</text>
            </clipPath>
            <linearGradient id="footer-honey" x1="0" y1="0" x2="0" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffd071" />
              <stop offset="0.35" stopColor="#ff9d2e" />
              <stop offset="1" stopColor="#d9480a" />
            </linearGradient>
            <linearGradient id="footer-drip" x1="0" y1="-5" x2="0" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#e8640f" />
              <stop offset="1" stopColor="#ffb24a" />
            </linearGradient>
            <linearGradient id="footer-gloss" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#ffe2a8" stopOpacity="0.35" />
              <stop offset="1" stopColor="#7a2406" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* The drips hang behind the letters, so they seem to grow out of them */}
          {drips.map(({ x, y, delay, every }) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              {/* Stretches down from the letter's edge, so it can never show above it */}
              <motion.g
                style={{ originX: 0.5, originY: 0 }}
                initial={{ scaleY: reduceMotion ? 0.8 : 0 }}
                animate={flowing ? { scaleY: [0, 1, 0.3, 0] } : {}}
                transition={{ duration: every, delay, times: [0, 0.6, 0.7, 1], repeat: Infinity, ease: "easeInOut" }}
              >
                <path
                  d="M-15 -5 C-8 -2 -4 6 -4 20 C-4.500 26 -7 30 -7 35 A7 7 0 0 0 7 35 C7 30 4.500 26 4 20 C4 6 8 -2 15 -5 Z"
                  fill="url(#footer-drip)"
                />
                <path
                  d="M-1.500 8 C-1.500 18 -3.500 28 -3.500 34"
                  fill="none"
                  stroke="#fff3dc"
                  strokeOpacity="0.7"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </motion.g>
              {flowing && (
                <motion.path
                  d="M0 -11 C3 -3 6 0 6 5 A6 6 0 0 1 -6 5 C-6 0 -3 -3 0 -11 Z"
                  fill="#ffa63a"
                  initial={{ y: 38, opacity: 0 }}
                  animate={{ y: [38, 38, 330], opacity: [0, 0, 1, 1] }}
                  transition={{
                    y: { duration: every, delay, times: [0, 0.6, 0.86], repeat: Infinity, ease: "easeIn" },
                    opacity: { duration: every, delay, times: [0, 0.599, 0.6, 1], repeat: Infinity, ease: "linear" },
                  }}
                />
              )}
            </g>
          ))}

          <text ref={textRef} {...words} fill="#1a0c04">
            Thank you
          </text>
          <g clipPath="url(#thank-you)">
            <motion.g style={{ y: level }}>
              <motion.g style={{ rotate: tilt, transformBox: "view-box", transformOrigin: `${WIDTH / 2}px 0px` }}>
                {waves.map(({ height, seconds, fill, x }) => (
                  <motion.path
                    key={height}
                    d={wave(height)}
                    fill={fill}
                    initial={{ x: x[0] }}
                    animate={{ x: flowing ? x : x[0] }}
                    transition={flowing ? { duration: seconds, ease: "linear", repeat: Infinity } : { duration: 0 }}
                  />
                ))}
                {flowing &&
                  bubbles.map(({ x, radius, seconds, delay }) => (
                    <motion.circle
                      key={x}
                      cx={x}
                      r={radius}
                      fill="#fff3dc"
                      fillOpacity="0.5"
                      initial={{ cy: 200 }}
                      animate={{ cy: [200, 16], opacity: [0, 1, 1, 0] }}
                      transition={{ duration: seconds, delay, repeat: Infinity, ease: "easeIn" }}
                    />
                  ))}
              </motion.g>
            </motion.g>
          </g>
          {/* A wet edge of light around every letter */}
          <text {...words} fill="none" stroke="url(#footer-gloss)" strokeWidth="2.4">
            Thank you
          </text>
        </svg>
      </div>

      {/* The pool everything drips into */}
      <div className="relative mt-10 text-[#1c0a02] md:mt-0">
        <svg aria-hidden viewBox="0 0 1000 60" preserveAspectRatio="none" className="block h-12 w-full md:h-16">
          {[
            { fill: "#b8420c", height: 30, seconds: 9, x: [0, -WAVE] },
            { fill: "#ff9d2e", height: 24, seconds: 6, x: [-WAVE, 0] },
          ].map(({ fill, height, seconds, x }) => (
            <motion.path
              key={fill}
              d={wave(height)}
              fill={fill}
              initial={{ x: x[0], y: 32 }}
              animate={{ x: flowing ? x : x[0], y: 32 }}
              transition={flowing ? { x: { duration: seconds, ease: "linear", repeat: Infinity } } : { duration: 0 }}
            />
          ))}
        </svg>
        <div className="-mt-px bg-gradient-to-b from-[#ff9d2e] to-[#f2710f] px-6 pb-6 pt-1">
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
        [104, 82, 62].map((size, i) => (
          <div
            key={size}
            ref={(element) => (beeRefs.current[i] = element)}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-[5]"
            style={{
              width: `min(${size}px, ${size * 0.16}vw)`,
              aspectRatio: "260 / 254",
              backgroundImage: `url(${beeFrames})`,
              backgroundSize: "300% 100%",
              transform: "translate(-200px, -200px)",
            }}
          />
        ))}
    </footer>
  );
};

export default Footer;
