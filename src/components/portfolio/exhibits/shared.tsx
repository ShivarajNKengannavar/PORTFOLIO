import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, Code2 } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

export interface ExhibitProps {
  /** True while this exhibit is the one on stage; animation loops only run then. */
  active: boolean;
}

export const HEX = "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)";

export const useMedia = (query: string) => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
};

/** Size of an element in CSS pixels, kept current. */
export const useSize = (ref: RefObject<HTMLElement>) => {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setSize({ width: element.offsetWidth, height: element.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
};

/**
 * Calls `draw` every frame while `running`. With reduced motion it settles after a moment,
 * then only moves when the visitor moves the pointer.
 */
export const useFrames = (draw: (time: number) => void, running: boolean) => {
  const latest = useRef(draw);
  latest.current = draw;
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let quietAt = performance.now() + 1500;
    const wake = () => (quietAt = performance.now() + 600);
    const loop = (time: number) => {
      if (!reduceMotion || time < quietAt) latest.current(time);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    window.addEventListener("pointermove", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", wake);
    };
  }, [running, reduceMotion]);
};

interface LinksProps {
  name: string;
  code?: string;
  demo?: string;
  /** Colours for the main and the quiet button. */
  main: string;
  quiet?: string;
}

const linkBase =
  "pointer-events-auto inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full px-5 text-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

export const Links = ({ name, code, demo, main, quiet = "" }: LinksProps) => (
  <div className="flex flex-wrap gap-3">
    {demo && (
      <a
        href={demo}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${name}, live`}
        className={`${linkBase} ${main}`}
      >
        Open it live <ArrowUpRight size={19} aria-hidden />
      </a>
    )}
    {code && (
      <a
        href={code}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View the code for ${name}`}
        className={`${linkBase} ${demo ? quiet : main}`}
      >
        <Code2 size={19} aria-hidden /> View code
      </a>
    )}
  </div>
);
