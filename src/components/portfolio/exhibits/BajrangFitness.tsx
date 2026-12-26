import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Links, useMedia, type ExhibitProps } from "./shared";

/** Plate heights from the collar outwards; one pair goes on per check-in. */
const plates = [330, 330, 280, 235, 190, 150];
const PLATE_WIDTH = 42;
const COLLAR = 330;
const MIDDLE = 600;
const INK = "#170a04";

/** Height of the bar at `x`: the more plates, the lower its ends hang. */
const barAt = (x: number, loaded: number) => 190 + loaded * 6 * ((x - MIDDLE) / MIDDLE) ** 2;

const BajrangFitness = ({ active }: ExhibitProps) => {
  const wide = useMedia("(min-width: 768px)");
  const [days, setDays] = useState(2);
  const full = days === plates.length;
  // The control point of a quadratic curve sits as far above the middle as the ends hang below it
  const ends = barAt(0, days);
  const bar = `M 0 ${ends} Q ${MIDDLE} ${380 - ends} ${MIDDLE * 2} ${ends}`;

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#ff5a0a] pb-[72px] pt-[92px] text-[#170a04] md:pt-[100px]">
      <div className="flex flex-col gap-3 px-6 md:flex-row md:items-start md:justify-between md:px-[4vw]">
        <h3 className="text-[clamp(3.2rem,8.6vw,9rem)] leading-[0.85] tracking-tight">
          Bajrang <br className="md:hidden" />
          Fitness
        </h3>
        <p className="flex items-baseline gap-3 md:block md:text-right" aria-live="polite">
          <span className="block text-[clamp(3rem,8.6vw,9rem)] leading-[0.85] text-white">{days}</span>
          <span className="block text-lg md:mt-3 md:text-2xl">{days === 1 ? "check-in" : "check-ins"} this week</span>
        </p>
      </div>

      {/* Phones see one half of the bar, up close, running off the edge */}
      <motion.svg
        key={days}
        aria-hidden
        viewBox={wide ? "0 0 1200 400" : "40 0 480 400"}
        className="min-h-0 w-full flex-1"
        initial={{ y: 0 }}
        animate={active ? { y: [0, 16, -7, 3, 0] } : { y: 0 }}
        transition={{ duration: 0.45, delay: 0.28 }}
      >
        <path d={bar} fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" />
        {[COLLAR + 14, MIDDLE * 2 - COLLAR - 14].map((x) => (
          <rect key={x} x={x - 11} y={barAt(x, days) - 34} width="22" height="68" rx="6" fill={INK} />
        ))}
        {plates.slice(0, days).map((height, i) => {
          const offset = COLLAR - i * (PLATE_WIDTH + 5) - PLATE_WIDTH / 2 - 4;
          const newest = i === days - 1;
          return [-1, 1].map((side) => {
            const x = side < 0 ? offset : MIDDLE * 2 - offset;
            return (
              <motion.g
                key={`${i}${side}`}
                initial={newest ? { x: side * 420 } : false}
                animate={{ x: 0 }}
                transition={{ duration: 0.3, ease: [0.55, 0, 1, 0.45] }}
              >
                <rect
                  x={x - PLATE_WIDTH / 2}
                  y={barAt(x, days) - height / 2}
                  width={PLATE_WIDTH}
                  height={height}
                  rx="11"
                  fill={i % 2 ? "#fff3dc" : INK}
                />
              </motion.g>
            );
          });
        })}
      </motion.svg>

      <div className="flex flex-col gap-4 px-6 md:flex-row md:items-end md:justify-between md:px-[4vw]">
        <div className="max-w-[27em]">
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
          <p className="mt-2 text-base md:text-lg">Angular, Node.js, Express, PostgreSQL</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setDays(full ? 1 : days + 1)}
            className="h-12 whitespace-nowrap rounded-full bg-[#170a04] px-6 text-lg text-white transition-colors hover:bg-[#3a1b0c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#170a04]"
          >
            {full ? "Start a new week" : "Check in"}
          </button>
          <Links
            name="Bajrang Fitness"
            demo="https://bajrang-fitness-frontend.onrender.com"
            main="bg-white text-[#170a04] hover:bg-[#fff3dc]"
          />
        </div>
      </div>
    </div>
  );
};

export default BajrangFitness;
