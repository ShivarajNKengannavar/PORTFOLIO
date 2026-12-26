import { asset } from "@/lib/asset";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";

interface Skill {
  name: string;
  icon: string;
  group: string;
}

const brand = (slug: string) => `https://cdn.simpleicons.org/${slug}`;
const local = (file: string) => asset(`/assets/skills/${file}.svg`);

const groups: Record<string, [name: string, icon: string][]> = {
  Languages: [
    ["Java", local("java")],
    ["Python", brand("python")],
    ["C", brand("c")],
    ["C++", brand("cplusplus")],
  ],
  Frontend: [
    ["React", brand("react")],
    ["Angular", brand("angular")],
    ["Flutter", brand("flutter")],
    ["HTML5", brand("html5")],
    ["CSS", brand("css")],
  ],
  Backend: [
    ["Node.js", brand("nodedotjs")],
    ["Flask", brand("flask")],
    ["Django", brand("django")],
    ["REST APIs", local("restapi")],
  ],
  Databases: [
    ["PostgreSQL", brand("postgresql")],
    ["MySQL", brand("mysql")],
    ["MongoDB", brand("mongodb")],
    ["Redis", brand("redis")],
    ["SQLite", brand("sqlite")],
  ],
  "AI and vision": [
    ["OpenCV", brand("opencv")],
    ["Ollama", brand("ollama")],
  ],
  Cloud: [
    ["Docker", brand("docker")],
    ["Firebase", brand("firebase")],
    ["Vercel", brand("vercel")],
    ["Render", local("render")],
  ],
  Tools: [
    ["Git", brand("git")],
    ["GitHub", brand("github")],
    ["Postman", brand("postman")],
    ["VS Code", local("visualstudiocode")],
    ["Android Studio", brand("androidstudio")],
  ],
};

const skills: Skill[] = Object.entries(groups).flatMap(([group, items]) =>
  items.map(([name, icon]) => ({ name, icon, group })),
);

// Neighbouring rows differ by one so centred rows interlock. Both add up to 29 skills.
const WIDE_ROWS = [5, 6, 7, 6, 5];
const NARROW_ROWS = [2, 3, 4, 3, 4, 3, 4, 3, 2, 1];

const toRows = (pattern: number[]) => {
  let start = 0;
  return pattern.map((count) => skills.slice(start, (start += count)));
};

const HEX = "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)";
const WIDE_QUERY = "(min-width: 768px)";

const SkillsSection = () => {
  const combRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const [isWide, setIsWide] = useState(() => window.matchMedia(WIDE_QUERY).matches);

  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const update = () => setIsWide(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // A light behind the comb: follows the cursor, or drifts by itself when there is none
  useEffect(() => {
    const comb = combRef.current;
    if (!comb) return;
    const cells = Array.from(comb.querySelectorAll<HTMLElement>("[data-cell]"));
    let centres: { x: number; y: number }[] = [];
    let frame = 0;
    let light: { x: number; y: number } | null = null;

    const measure = () => {
      const box = comb.getBoundingClientRect();
      centres = cells.map((cell) => {
        const r = cell.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
    };

    const paint = (time: number) => {
      const w = comb.clientWidth;
      const h = comb.clientHeight;
      const goal = pointer.current ?? {
        x: w * (0.5 + 0.32 * Math.sin(time / 1700)),
        y: h * (0.5 + 0.34 * Math.sin(time / 1100 + 1)),
      };
      light = light
        ? { x: light.x + (goal.x - light.x) * 0.12, y: light.y + (goal.y - light.y) * 0.12 }
        : goal;
      const radius = (cells[0]?.offsetWidth ?? 100) * 2.6;
      cells.forEach((cell, i) => {
        const distance = Math.hypot(centres[i].x - light!.x, centres[i].y - light!.y);
        cell.style.setProperty("--lit", Math.max(0, 1 - distance / radius).toFixed(3));
      });
    };

    const loop = (time: number) => {
      paint(time);
      frame = requestAnimationFrame(loop);
    };

    measure();
    paint(0);
    const resize = new ResizeObserver(measure);
    resize.observe(comb);

    // Only animate while the comb is on screen
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reduceMotion) frame = requestAnimationFrame(loop);
    });
    visibility.observe(comb);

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
    <section id="skills" className="relative bg-black px-6 py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight">
          Technical <span className="aurora-text">Skills</span>
        </h2>

        <div className="mb-12 mt-8 flex flex-wrap gap-2 md:mb-14" role="group" aria-label="Highlight skills by type">
          {Object.keys(groups).map((group) => (
            <button
              key={group}
              type="button"
              aria-pressed={active === group}
              onClick={() => setActive(active === group ? null : group)}
              className={`rounded-full border px-4 py-2 text-base font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
                active === group
                  ? "border-orange-500 bg-orange-500 text-black"
                  : "border-white/20 text-white/80 hover:border-white/50 hover:text-white"
              }`}
            >
              {group}
            </button>
          ))}
        </div>

        <motion.div
          ref={combRef}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9 }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => (pointer.current = null)}
          className="[--hex:calc((100vw-48px)/4-4px)] md:[--hex:min(150px,calc((100vw-80px)/7-6px))]"
        >
          {toRows(isWide ? WIDE_ROWS : NARROW_ROWS).map((row, rowIndex) => (
            <ul
              key={rowIndex}
              className="flex justify-center gap-1"
              style={{ marginTop: rowIndex ? "calc(var(--hex) * -0.2887 + 4px)" : 0 }}
            >
              {row.map((skill) => {
                const on = active === skill.group;
                return (
                  <li
                    key={skill.name}
                    data-cell
                    className={`group relative shrink-0 transition-opacity duration-300 ${
                      active && !on ? "opacity-30" : ""
                    }`}
                    style={{ width: "var(--hex)", height: "calc(var(--hex) * 1.1547)", clipPath: HEX }}
                  >
                    <span className="absolute inset-0 bg-[#30261d]" />
                    <span className="absolute inset-0 bg-[#ff9d2e]" style={{ opacity: "var(--lit, 0)" }} />
                    <span
                      className={`absolute inset-[2px] transition-colors duration-300 group-hover:bg-orange-500 ${
                        on ? "bg-orange-500" : "bg-[#120e0b]"
                      }`}
                      style={{ clipPath: HEX }}
                    />
                    <span
                      className="absolute inset-[2px] bg-gradient-to-b from-[#ff9d2e] to-[#b8400a]"
                      style={{ clipPath: HEX, opacity: "calc(var(--lit, 0) * 0.55)" }}
                    />
                    <span
                      className={`relative flex h-full flex-col items-center justify-center gap-1.5 px-1 text-center text-[13px] font-medium leading-none transition-colors duration-300 group-hover:text-black md:gap-3 md:text-lg ${
                        on ? "text-black" : "text-white"
                      }`}
                    >
                      <img
                        src={skill.icon}
                        alt=""
                        className={`h-6 w-6 object-contain transition duration-300 group-hover:scale-110 group-hover:[filter:brightness(0)] md:h-10 md:w-10 ${
                          on ? "[filter:brightness(0)]" : "[filter:brightness(0)_invert(1)]"
                        }`}
                      />
                      {skill.name}
                    </span>
                  </li>
                );
              })}
            </ul>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default SkillsSection;
