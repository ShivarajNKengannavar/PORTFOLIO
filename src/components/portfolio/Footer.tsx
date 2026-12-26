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
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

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

const sections = [
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
  { name: "Contact", href: "#contact" },
];

const link =
  "inline-flex min-h-11 items-center text-lg text-white/85 transition-colors hover:text-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400";

const readTime = () =>
  new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).replace(/\s/g, "\u00a0");

/** The time where I am, whatever the visitor's own clock says. */
const useBengaluruTime = () => {
  const [time, setTime] = useState(readTime);
  useEffect(() => {
    const timer = setInterval(() => setTime(readTime()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const textRef = useRef<SVGTextElement>(null);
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
  const level = useSpring(useTransform(scrollYProgress, [0.25, 1], [HEIGHT, 56]), { stiffness: 60, damping: 16 });
  const tilt = useSpring(useTransform(useVelocity(scrollY), [-2500, 2500], [-7, 7]), { stiffness: 70, damping: 7 });

  const words = {
    x: WIDTH / 2,
    y: BASELINE,
    textAnchor: "middle" as const,
    style: { fontSize, letterSpacing: "-0.02em" },
  };

  return (
    <footer ref={footerRef} className="relative overflow-hidden bg-black px-6 pb-8 pt-16 text-white md:pt-20">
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
            className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-white/30 px-6 text-lg transition-colors hover:border-white/70 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
          >
            <ArrowUp size={19} aria-hidden /> Back to top
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Thank you"
        className="mx-auto mt-6 block w-full max-w-[1500px] overflow-visible"
      >
        <defs>
          <clipPath id="thank-you">
            <text {...words}>Thank you</text>
          </clipPath>
          <linearGradient id="footer-honey" x1="0" y1="0" x2="0" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffc861" />
            <stop offset="0.35" stopColor="#ff9d2e" />
            <stop offset="1" stopColor="#e2500c" />
          </linearGradient>
        </defs>
        <text ref={textRef} {...words} fill="#1a0c04" stroke="#8a420e" strokeWidth="1.5">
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
            </motion.g>
          </motion.g>
        </g>
      </svg>

      <div className="mx-auto mt-4 flex max-w-6xl flex-col gap-3 border-t border-white/15 pt-5 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          {sections.map(({ name, href }) => (
            <a key={name} href={href} className={link}>
              {name}
            </a>
          ))}
          <a href={asset("/Shivaraj_N_Kengannavar_Resume.pdf")} download className={link}>
            Resume
          </a>
        </nav>
        <p className="text-base text-white/75">© {new Date().getFullYear()} Shivaraj N Kengannavar</p>
      </div>
    </footer>
  );
};

export default Footer;
