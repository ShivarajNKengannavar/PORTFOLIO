import { useCallback, useEffect, useRef } from "react";
import { createFilm, FILM, type Film } from "@/lib/parkit/film";

/** A little quicker than in the app: here you are on your way past. */
const SPEED = 1.2;
const EXIT = 0.6;

/** ParkIt's own opening film. When it ends, the exhibit opens out of the hole in the P. */
const ParkItLaunch = ({ active, onDone }: { active: boolean; onDone: () => void }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const film = useRef<Film | null>(null);
  const clock = useRef(0);
  const exit = useRef(-1);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (!svgRef.current) return;
    const made = createFilm(svgRef.current);
    film.current = made;
    made.seek(clock.current);
    const observer = new ResizeObserver(() => {
      made.resize();
      made.seek(clock.current);
    });
    observer.observe(svgRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const passed = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const box = boxRef.current;
      if (clock.current === 0 && film.current && !film.current.warm()) {
        frame = requestAnimationFrame(step);
        return;
      }
      if (exit.current < 0) {
        clock.current += passed * SPEED;
        film.current?.seek(clock.current);
        if (clock.current >= FILM.end) exit.current = 0;
      } else if (box && film.current) {
        exit.current = Math.min(1, exit.current + passed / EXIT);
        const { x, y } = film.current.bay();
        const r = exit.current ** 3 * Math.hypot(box.offsetWidth, box.offsetHeight);
        const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #000 ${r + 1}px)`;
        box.style.webkitMaskImage = mask;
        box.style.maskImage = mask;
        if (exit.current >= 1) {
          done.current();
          return;
        }
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const skip = useCallback(() => {
    if (exit.current < 0) exit.current = 0;
  }, []);

  return (
    <div ref={boxRef} className="absolute inset-0 z-10 bg-[#0d1411]">
      <svg ref={svgRef} aria-hidden className="block h-full w-full" />
      <button
        type="button"
        onClick={skip}
        className="absolute bottom-[72px] right-6 h-12 rounded-full border border-white/20 bg-white/10 px-5 text-lg text-[#f4f7f0] transition-colors hover:bg-white/20 md:right-[4vw]"
      >
        Skip
      </button>
    </div>
  );
};

export default ParkItLaunch;
