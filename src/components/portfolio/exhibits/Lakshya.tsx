import { AnimatePresence, motion } from "framer-motion";
import { Check, RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Links, useMedia, type ExhibitProps } from "./shared";

// Invented listings, for show only
const noise = [
  "Night Shift Sales", "Data Entry", "Principal Architect, 15 yrs", "Unpaid Intern", "Forklift Operator",
  "Senior COBOL Lead", "Door-to-door Sales", "Head of Synergy", "Cold Caller", "Rockstar Ninja",
  "Crypto Evangelist", "Chief Vibes Officer", "Survey Taker", "Mainframe Admin", "Brand Ambassador",
];

const matches = [
  { role: "Java Developer", company: "Northwind", why: ["Java", "Spring Boot", "Entry level"] },
  { role: "Full Stack Engineer", company: "Harbour Labs", why: ["React", "Node.js", "Remote"] },
  { role: "Backend Engineer", company: "Kite & Co", why: ["PostgreSQL", "REST APIs", "Bengaluru"] },
];

/** Repeatable pseudo-random number between 0 and 1. */
const random = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const Lakshya = ({ active }: ExhibitProps) => {
  const wide = useMedia("(min-width: 768px)");
  const [decisions, setDecisions] = useState<boolean[]>([]);
  const current = decisions.length;
  const done = current >= matches.length;
  const approved = decisions.filter(Boolean).length;

  const tickets = useMemo(
    () =>
      Array.from({ length: wide ? 64 : 34 }, (_, i) => ({
        label: noise[i % noise.length],
        left: random(i + 1) * 112 - 8,
        top: random(i + 50) * 104 - 4,
        turn: random(i + 90) * 50 - 25,
        scale: 0.65 + random(i + 130) * 0.75,
        delay: random(i + 170) * 1.1,
        white: random(i + 210) > 0.72,
      })),
    [wide],
  );

  const decide = (yes: boolean) =>
    setDecisions((all) => (all.length < matches.length ? [...all, yes] : all));

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#002FA7] text-white">
      {/* The storm: every listing out there, swept off stage when Lakshya gets to work */}
      <div aria-hidden className="absolute inset-0">
        {tickets.map((ticket, i) => (
          <motion.span
            key={i}
            className={`absolute whitespace-nowrap rounded-lg px-4 py-3 text-lg ${
              ticket.white ? "bg-white text-[#060a1f]" : "bg-[#0a1f6b] text-[#c9d3ff]"
            }`}
            style={{ left: `${ticket.left}%`, top: `${ticket.top}%` }}
            initial={false}
            animate={
              active
                ? {
                    x: (ticket.left - 45) * 26,
                    y: (ticket.top - 45) * 20 + 200,
                    rotate: ticket.turn * 9,
                    scale: ticket.scale * 0.4,
                    opacity: 0,
                  }
                : { x: 0, y: 0, rotate: ticket.turn, scale: ticket.scale, opacity: 1 }
            }
            transition={
              active ? { duration: 1.5, delay: 0.5 + ticket.delay, ease: [0.7, 0, 0.84, 0] } : { duration: 0 }
            }
          >
            {ticket.label}
          </motion.span>
        ))}
      </div>

      <motion.h3
        className="absolute inset-x-0 top-[96px] text-center text-[25vw] leading-[0.8] tracking-tight text-[#D4FF3A] md:text-[min(24vw,58vh)]"
        initial={false}
        animate={active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.9, delay: active ? 1 : 0, ease: [0.16, 1, 0.3, 1] }}
      >
        Lakshya
      </motion.h3>

      {/* What is left: three that fit, and the visitor decides */}
      <div className="absolute left-1/2 top-[45%] h-[250px] w-[min(86vw,400px)] -translate-x-1/2 -translate-y-1/2 md:top-[52%]">
        <AnimatePresence>
          {matches.map((match, i) =>
            i < current ? null : (
              <motion.div
                key={match.role}
                className="absolute inset-0 flex flex-col rounded-2xl bg-white p-6 text-[#060a1f] shadow-[0_30px_70px_rgba(0,8,50,0.55)]"
                style={{ zIndex: 10 - i, touchAction: "pan-y" }}
                initial={{ y: 420, rotate: 12, opacity: 0 }}
                animate={
                  active
                    ? {
                        x: 0,
                        y: (i - current) * 16,
                        rotate: (i - current) * 4,
                        scale: 1 - (i - current) * 0.05,
                        opacity: 1,
                      }
                    : { x: 0, y: 420, rotate: 12, opacity: 0 }
                }
                exit={{ y: -520, rotate: -16, opacity: 0, transition: { duration: 0.45 } }}
                transition={{
                  type: "spring",
                  stiffness: 130,
                  damping: 17,
                  delay: active && current === 0 ? 1.9 + i * 0.12 : 0,
                }}
                drag={i === current ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.9}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 90) decide(info.offset.x > 0);
                }}
              >
                <p className="text-lg text-[#33406b]">{match.company}</p>
                <p className="mt-1 text-[2rem] leading-none">{match.role}</p>
                <p className="mt-3 text-lg leading-snug text-[#002FA7]">Fits you: {match.why.join(", ")}</p>
                <div className="mt-auto flex gap-3">
                  <button
                    type="button"
                    tabIndex={i === current ? 0 : -1}
                    onClick={() => decide(false)}
                    className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#e6eaf7] text-lg transition-colors hover:bg-[#d3daf0]"
                  >
                    <X size={18} aria-hidden /> Skip
                  </button>
                  <button
                    type="button"
                    tabIndex={i === current ? 0 : -1}
                    onClick={() => decide(true)}
                    className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#D4FF3A] text-lg transition-colors hover:bg-[#c2ec28]"
                  >
                    <Check size={18} aria-hidden /> Approve
                  </button>
                </div>
              </motion.div>
            ),
          )}
        </AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#060a1f] p-6 text-center"
          >
            <p className="text-3xl leading-tight">
              {approved === 0 ? "You skipped all three." : `You approved ${approved} of 3.`}
            </p>
            <p className="mt-2 text-lg leading-snug text-[#c9d3ff]">Nothing is ever sent without your yes.</p>
            <button
              type="button"
              onClick={() => setDecisions([])}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-white/50 px-5 text-lg transition-colors hover:bg-white/10"
            >
              <RotateCcw size={17} aria-hidden /> Deal again
            </button>
          </motion.div>
        )}
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-4 px-6 pb-[72px] md:flex-row md:items-end md:justify-between md:px-[4vw]"
        initial={false}
        animate={{ opacity: active ? 1 : 0, y: active ? 0 : 30 }}
        transition={{ duration: 0.6, delay: active ? 1.4 : 0 }}
      >
        <div className="max-w-[21em]">
          <p className="text-xl leading-snug md:text-2xl">
            Only the jobs that fit you. A private job hunter that runs on your own computer.
          </p>
          <p className="mt-2 text-base text-[#c9d3ff] md:text-lg">Java 21, Spring Boot, React, PostgreSQL, Kotlin</p>
        </div>
        <Links
          name="Lakshya"
          code="https://github.com/ShivarajNKengannavar/Lakshya"
          demo="https://shivarajnkengannavar.github.io/Lakshya/"
          main="bg-[#D4FF3A] text-[#060a1f] hover:bg-[#c2ec28]"
          quiet="border border-white/50 text-white hover:bg-white/10"
        />
      </motion.div>
    </div>
  );
};

export default Lakshya;
