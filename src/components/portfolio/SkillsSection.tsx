import { asset } from "@/lib/asset";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { HEX, useMedia } from "./exhibits/shared";

interface Skill {
  name: string;
  icon: string;
  group: string;
  /** Where it was really used. Left out when there is nothing to point at yet. */
  used?: string[];
}

const brand = (slug: string) => `https://cdn.simpleicons.org/${slug}`;
const local = (file: string) => asset(`/assets/skills/${file}.svg`);

const groups: Record<string, [name: string, icon: string, used?: string[]][]> = {
  Languages: [
    ["Java", local("java"), ["Lakshya", "Internship at Besant"]],
    ["Python", brand("python"), ["PyroGuard AI", "StegoShield"]],
    ["C", brand("c")],
    ["C++", brand("cplusplus")],
  ],
  Frontend: [
    ["React", brand("react"), ["Lakshya", "ParkIt", "StegoShield", "This site"]],
    ["Angular", brand("angular"), ["Bajrang Fitness", "Internship at SHLR"]],
    ["Flutter", brand("flutter")],
    ["HTML5", brand("html5"), ["SIP Autopsy", "This site"]],
    ["CSS", brand("css"), ["SIP Autopsy", "This site"]],
  ],
  Backend: [
    ["Node.js", brand("nodedotjs"), ["Bajrang Fitness", "Internship at SHLR"]],
    ["Flask", brand("flask"), ["StegoShield", "PyroGuard AI"]],
    ["Django", brand("django")],
    ["REST APIs", local("restapi"), ["Internship at Exotel", "Bajrang Fitness"]],
  ],
  Databases: [
    ["PostgreSQL", brand("postgresql"), ["Bajrang Fitness", "Lakshya"]],
    ["MySQL", brand("mysql"), ["Internship at Besant"]],
    ["MongoDB", brand("mongodb")],
    ["Redis", brand("redis"), ["Bajrang Fitness", "Internship at SHLR"]],
    ["SQLite", brand("sqlite")],
  ],
  "AI and vision": [
    ["OpenCV", brand("opencv"), ["PyroGuard AI"]],
    ["Ollama", brand("ollama"), ["Lakshya"]],
  ],
  Cloud: [
    ["Docker", brand("docker"), ["Lakshya"]],
    ["Firebase", brand("firebase")],
    ["Vercel", brand("vercel"), ["The first home of this site"]],
    ["Render", local("render"), ["Bajrang Fitness"]],
  ],
  Tools: [
    ["Git", brand("git"), ["Every project here"]],
    ["GitHub", brand("github"), ["Every project here"]],
    ["Postman", brand("postman")],
    ["VS Code", local("visualstudiocode")],
    ["Android Studio", brand("androidstudio"), ["Lakshya's Android app"]],
  ],
};

const skills: Skill[] = Object.entries(groups).flatMap(([group, items]) =>
  items.map(([name, icon, used]) => ({ name, icon, group, used })),
);
const proven = skills.filter((skill) => skill.used);

// Neighbouring rows differ by one so centred rows interlock. Both add up to 29 skills.
const WIDE_ROWS = [5, 6, 7, 6, 5];
const NARROW_ROWS = [2, 3, 4, 3, 4, 3, 4, 3, 2, 1];

const toRows = (pattern: number[]) => {
  let start = 0;
  return pattern.map((count) => skills.slice(start, (start += count)));
};

/** Where a cell flies in from. Fixed per cell, so it does not jump between renders. */
const scatter = (index: number) => {
  const angle = index * 2.4;
  const reach = 220 + ((index * 67) % 260);
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, rotate: ((index * 53) % 240) - 120 };
};

const TOUR_MS = 2600;

const SkillsSection = () => {
  const areaRef = useRef<HTMLDivElement>(null);
  const combRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const isWide = useMedia("(min-width: 768px)");
  const [picked, setPicked] = useState<Skill>(proven[0]);
  const [touring, setTouring] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [landed, setLanded] = useState(false);

  const pick = (skill: Skill) => {
    setTouring(false);
    setPicked(skill);
  };

  // Until someone takes over, the comb shows itself off
  useEffect(() => {
    if (!touring || !onScreen || reduceMotion) return;
    const timer = setInterval(
      () => setPicked((now) => proven[(proven.indexOf(now) + 1) % proven.length]),
      TOUR_MS,
    );
    return () => clearInterval(timer);
  }, [touring, onScreen, reduceMotion]);

  // A light behind the comb that follows the cursor, or drifts when there is none. The comb leans towards it.
  useEffect(() => {
    const comb = combRef.current;
    if (!comb) return;
    const cells = Array.from(comb.querySelectorAll<HTMLElement>("[data-cell]"));
    let centres: { x: number; y: number }[] = [];
    let frame = 0;
    let light: { x: number; y: number } | null = null;
    // Repainting is the slow part, so a cell is only touched when its light has visibly changed
    const shown = cells.map(() => -1);

    // offsetLeft ignores transforms, so this is right even while cells are flying in
    const measure = () => {
      centres = cells.map((cell) => ({
        x: cell.offsetLeft + cell.offsetWidth / 2,
        y: cell.offsetTop + cell.offsetHeight / 2,
      }));
    };

    const paint = (time: number) => {
      const w = comb.clientWidth;
      const h = comb.clientHeight;
      const goal = pointer.current ?? {
        x: w * (0.5 + 0.32 * Math.sin(time / 1700)),
        y: h * (0.5 + 0.34 * Math.sin(time / 1100 + 1)),
      };
      light = light
        ? { x: light.x + (goal.x - light.x) * 0.1, y: light.y + (goal.y - light.y) * 0.1 }
        : goal;
      const radius = (cells[0]?.offsetWidth ?? 100) * 2.6;
      cells.forEach((cell, i) => {
        const distance = Math.hypot(centres[i].x - light!.x, centres[i].y - light!.y);
        const lit = Math.round(Math.max(0, 1 - distance / radius) * 16) / 16;
        if (lit === shown[i]) return;
        shown[i] = lit;
        cell.style.setProperty("--lit", String(lit));
      });
      if (isWide && !reduceMotion) {
        const turn = (light.x / w - 0.5) * 16;
        const lean = (0.5 - light.y / h) * 14;
        comb.style.transform = `rotateX(${lean.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
      }
    };

    const loop = (time: number) => {
      paint(time);
      frame = requestAnimationFrame(loop);
    };

    measure();
    paint(0);
    const resize = new ResizeObserver(measure);
    resize.observe(comb);

    // Only animate while the comb is on screen; the cells fly in the first time it appears
    const visibility = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setLanded(true);
        cancelAnimationFrame(frame);
        if (entry.isIntersecting && !reduceMotion) frame = requestAnimationFrame(loop);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    visibility.observe(areaRef.current ?? comb);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [isWide, reduceMotion]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  return (
    <section id="skills" className="relative overflow-x-clip bg-black px-6 py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight">
          Technical <span className="aurora-text">Skills</span>
        </h2>

        <div className="mt-8 lg:mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-8">
          {/* What the lit cell is, and where it was used */}
          <div className="sticky top-16 z-10 -mx-6 h-44 bg-black px-6 pt-4 md:static md:mx-0 md:h-52 md:px-0 lg:h-72 lg:pt-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={picked.name}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.18 }}
              >
                <p className="text-lg text-orange-300 md:text-xl">{picked.group}</p>
                <p className="mt-1 whitespace-nowrap text-[clamp(2.5rem,5vw,4rem)] leading-none tracking-tight">
                  {picked.name}
                </p>
                {picked.used ? (
                  <p className="mt-3 max-w-md text-xl leading-snug text-white/85 md:mt-5 md:text-2xl">
                    <span className="text-orange-300">Used in </span>
                    {picked.used.join(", ")}
                  </p>
                ) : (
                  <p className="mt-3 text-xl text-white/85 md:mt-5 md:text-2xl">Also in my toolkit</p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div
            ref={areaRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => (pointer.current = null)}
            className="pt-4 [--hex:calc((100vw-48px)/4-4px)] [perspective:1100px] md:[--hex:min(108px,calc((100vw-80px)/7-6px))] lg:[--hex:clamp(84px,calc((100vh-330px)/4.7),108px)]"
          >
            <div ref={combRef} className="relative will-change-transform">
              {toRows(isWide ? WIDE_ROWS : NARROW_ROWS).map((row, rowIndex) => (
                <ul
                  key={rowIndex}
                  className="flex justify-center gap-1"
                  style={{ marginTop: rowIndex ? "calc(var(--hex) * -0.2887 + 4px)" : 0 }}
                >
                  {row.map((skill) => {
                    const on = picked === skill;
                    const related = !on && picked.group === skill.group;
                    const index = skills.indexOf(skill);
                    return (
                      <motion.li
                        key={skill.name}
                        data-cell
                        className="shrink-0"
                        style={{ width: "var(--hex)", height: "calc(var(--hex) * 1.1547)", zIndex: on ? 2 : undefined }}
                        initial={reduceMotion ? false : { ...scatter(index), scale: 0.3, opacity: 0 }}
                        animate={landed || reduceMotion ? { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 } : undefined}
                        transition={{ type: "spring", stiffness: 60, damping: 14, delay: (index % 9) * 0.05 }}
                      >
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => pick(skill)}
                          onFocus={(e) => e.currentTarget.matches(":focus-visible") && pick(skill)}
                          onPointerEnter={(e) => e.pointerType === "mouse" && pick(skill)}
                          className={`relative block h-full w-full transition-transform duration-300 focus-visible:outline-none ${
                            on ? "scale-[1.14]" : ""
                          }`}
                          style={{ clipPath: HEX }}
                        >
                          <span className="absolute inset-0 bg-[#30261d]" />
                          <span
                            className="absolute inset-0 bg-[#ff9d2e] transition-opacity duration-200"
                            style={{ opacity: on || related ? 1 : "var(--lit, 0)" }}
                          />
                          <span className="absolute inset-[2px] overflow-hidden bg-[#120e0b]" style={{ clipPath: HEX }}>
                            <span
                              className="absolute inset-0 bg-gradient-to-b from-[#ff9d2e] to-[#b8400a]"
                              style={{ opacity: "calc(var(--lit, 0) * 0.45)" }}
                            />
                            {/* Honey rises into the picked cell and drains out again */}
                            <span
                              className={`absolute left-1/2 top-0 aspect-square w-[240%] -translate-x-1/2 rounded-[42%] bg-gradient-to-br from-[#ffc24d] via-[#ff9d22] to-[#f97316] transition-transform duration-700 ease-out [transition-property:transform,visibility] ${
                                on ? "-translate-y-[16%] rotate-[50deg]" : "invisible translate-y-[52%] rotate-0"
                              }`}
                            />
                          </span>
                          <span
                            className={`relative flex h-full flex-col items-center justify-center gap-1.5 px-1 text-center text-[13px] leading-none transition-colors duration-300 md:gap-2 md:text-sm ${
                              on ? "text-black" : "text-white"
                            }`}
                          >
                            <img
                              src={skill.icon}
                              alt=""
                              className={`h-6 w-6 object-contain transition duration-300 md:h-8 md:w-8 ${
                                on ? "[filter:brightness(0)]" : "[filter:brightness(0)_invert(1)]"
                              }`}
                            />
                            {skill.name}
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
