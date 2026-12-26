import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Barbell } from "./barbell";
import { HEX, Links, type ExhibitProps } from "./shared";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const BajrangFitness = ({ active }: ExhibitProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barbellRef = useRef<Barbell | null>(null);
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [days, setDays] = useState(2);
  const full = days === WEEK.length;
  const latest = useRef({ days, active });
  latest.current = { days, active };

  // The 3D code is its own file, fetched once the projects are close
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let gone = false;
    let observer: ResizeObserver | undefined;
    Promise.all([import("./barbell"), document.fonts.load('74px "Swear-Display-Black-Italic"')])
      .then(([{ createBarbell }]) => {
        if (gone) return;
        const barbell = createBarbell(canvas, latest.current.days, Boolean(reduceMotion));
        barbellRef.current = barbell;
        barbell.setRunning(latest.current.active);
        observer = new ResizeObserver(barbell.resize);
        observer.observe(canvas);
        return barbell.ready.then(() => !gone && setReady(true));
      })
      // Without WebGL the scene still works: the week below fills up all the same
      .catch((error) => console.warn("The barbell could not be drawn", error));
    return () => {
      gone = true;
      observer?.disconnect();
      barbellRef.current?.dispose();
      barbellRef.current = null;
    };
  }, [reduceMotion]);

  useEffect(() => barbellRef.current?.setRunning(active), [active]);
  useEffect(() => barbellRef.current?.setDays(days), [days]);

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0d0502] pb-[72px] pt-[88px] text-[#fff3dc] md:pt-[92px]"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        barbellRef.current?.lean(
          ((event.clientX - box.left) / box.width) * 2 - 1,
          ((event.clientY - box.top) / box.height) * 2 - 1,
        );
      }}
    >
      {/* The light behind the bar burns brighter with every check-in */}
      <div
        aria-hidden
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: 0.45 + (days / WEEK.length) * 0.55,
          background:
            "radial-gradient(58% 50% at 50% 52%, #ff6a12 0%, #c23c04 30%, #571a03 58%, transparent 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[42%]"
        style={{ background: "linear-gradient(to top, #0d0502 30%, rgba(13,5,2,0.75) 62%, transparent)" }}
      />

      <h3 className="relative px-6 text-center text-[clamp(4.2rem,13.2vw,15rem)] leading-[0.8] tracking-tight md:whitespace-nowrap">
        Bajrang <br className="md:hidden" />
        Fitness
      </h3>

      {/* In front of the name, so the iron overlaps the letters */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[14%] h-[48%] w-full transition-opacity duration-700 md:top-[15%] md:h-[66%]"
        style={{ opacity: ready ? 1 : 0 }}
      />

      <div className="relative flex flex-col gap-4 px-6 md:flex-row md:items-end md:justify-between md:gap-8 md:px-[4vw]">
        <div className="max-w-[24em]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={String(full)}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="text-xl leading-snug md:text-2xl"
            >
              {full
                ? "Six days straight. Take tomorrow off."
                : "The software behind a gym: members, packages, workouts and daily check-ins."}
            </motion.p>
          </AnimatePresence>
          <p className="mt-2 text-base text-orange-200 md:text-lg">Angular, Node.js, Express, PostgreSQL</p>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          <p className="sr-only" aria-live="polite">
            {days} {days === 1 ? "check-in" : "check-ins"} this week
          </p>
          <ol aria-hidden className="flex gap-1.5">
            {[...WEEK, "Sun"].map((day, i) => {
              const done = i < days;
              const rest = i === WEEK.length;
              return (
                <li
                  key={day}
                  className={`grid h-[50px] w-[43px] place-items-center text-base transition-colors duration-300 md:h-[58px] md:w-[50px] ${
                    done ? "bg-[#ff9d2e] text-[#170a04]" : rest && full ? "bg-[#fff3dc] text-[#170a04]" : "bg-white/15"
                  }`}
                  style={{ clipPath: HEX }}
                >
                  {rest && full ? "Rest" : day}
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setDays(full ? 1 : days + 1)}
              className="h-12 whitespace-nowrap rounded-full bg-[#ff9d2e] px-6 text-lg text-[#170a04] transition-colors hover:bg-[#ffb65c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {full ? "Start a new week" : "Check in"}
            </button>
            <Links
              name="Bajrang Fitness"
              demo="https://bajrang-fitness-frontend.onrender.com"
              main="border border-white/40 text-white hover:border-white hover:bg-white/10"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BajrangFitness;
