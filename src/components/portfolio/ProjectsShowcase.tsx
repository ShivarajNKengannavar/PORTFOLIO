import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Github, Gitlab } from "lucide-react";
import { useCallback, useRef, useState, type ComponentType } from "react";
import BajrangFitness from "./exhibits/BajrangFitness";
import Lakshya from "./exhibits/Lakshya";
import ParkIt from "./exhibits/ParkIt";
import PyroGuard from "./exhibits/PyroGuard";
import SipAutopsy from "./exhibits/SipAutopsy";
import StegoShield from "./exhibits/StegoShield";
import { StoryButton, StoryDialog } from "./ProjectStory";
import { HEX, useMedia, type ExhibitProps } from "./exhibits/shared";

interface Exhibit {
  title: string;
  Scene: ComponentType<ExhibitProps>;
  /** Background behind the scene while it sinks away. */
  color: string;
  /** Background of the story panel, when `color` would not stand out. */
  panel?: string;
  /** True when the scene is light, so the buttons on top must be dark. */
  light?: boolean;
}

const exhibits: Exhibit[] = [
  { title: "SIP Autopsy", Scene: SipAutopsy, color: "#ffcc00", light: true },
  { title: "Lakshya", Scene: Lakshya, color: "#002FA7" },
  { title: "Bajrang Fitness", Scene: BajrangFitness, color: "#0d0502", panel: "#8a2c04" },
  { title: "StegoShield", Scene: StegoShield, color: "#08041a", panel: "#2c1470" },
  { title: "PyroGuard AI", Scene: PyroGuard, color: "#070506", panel: "#5c1a06" },
  { title: "ParkIt", Scene: ParkIt, color: "#161d1a" },
];

/** Scroll distance per exhibit, in viewport heights. */
const STEP_VH = 140;
/** Share of each step spent opening the next cell; the rest holds still for playing. */
const OPENING = 0.42;
/** Extra steps at the end so the last exhibit gets its time too. */
const HOLD = 0.55;
const STEPS = exhibits.length - 1 + HOLD;

/** Pointy-top hexagon at the centre of the stage, `radius` in vmax. */
const hexagon = (radius: number) =>
  `polygon(${[-90, -30, 30, 90, 150, 210]
    .map((degrees) => {
      const angle = (degrees * Math.PI) / 180;
      const dx = (Math.cos(angle) * radius).toFixed(2);
      const dy = (Math.sin(angle) * radius).toFixed(2);
      return `calc(50% + ${dx}vmax) calc(50% + ${dy}vmax)`;
    })
    .join(",")})`;

interface LayerProps {
  exhibit: Exhibit;
  index: number;
  position: MotionValue<number>;
  active: boolean;
}

const ExhibitLayer = ({ exhibit, index, position, active }: LayerProps) => {
  const first = index === 0;
  const { Scene } = exhibit;
  const clipPath = useTransform(position, (p) => {
    const t = (p - index) / OPENING + 1;
    return first || t >= 1 ? "none" : hexagon(Math.max(0, t) ** 2 * 125);
  });
  // Only the current exhibit and the one opening over it take part in painting and tabbing
  const visibility = useTransform(position, (p) =>
    (first || p > index - OPENING) && p < index + 1 ? "visible" : "hidden",
  );
  // Arrives from close to the camera, then sinks back as the next cell opens
  const scale = useTransform(
    position,
    [index - OPENING, index, index + 1 - OPENING, index + 1],
    [first ? 1 : 1.3, 1, 1, index === exhibits.length - 1 ? 1 : 0.82],
  );

  return (
    <motion.li
      className="absolute inset-0 overflow-hidden"
      style={{ clipPath, visibility, backgroundColor: exhibit.color, zIndex: index }}
    >
      <motion.div className="h-full w-full" style={{ scale }}>
        <Scene active={active} />
      </motion.div>
    </motion.li>
  );
};

interface ShowcaseProps {
  /** Opens the story of how an exhibit was built. */
  onStory: (exhibit: Exhibit) => void;
}

const PinnedShowcase = ({ onStory }: ShowcaseProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Build the scenes shortly before they are needed, and only run them on screen
  const near = useInView(trackRef, { margin: "100% 0px", once: true });
  const onScreen = useInView(stageRef, { amount: 0.55 });
  const [current, setCurrent] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const position = useTransform(scrollYProgress, [0, 1], [0, STEPS]);

  useMotionValueEvent(position, "change", (p) => {
    setCurrent(Math.min(exhibits.length - 1, Math.max(0, Math.floor(p + 0.1))));
  });

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const distance = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (distance * (index + 0.06)) / STEPS, behavior: "smooth" });
  };

  return (
    <div ref={trackRef} className="relative" style={{ height: `calc(100vh + ${STEPS * STEP_VH}vh)` }}>
      <div ref={stageRef} data-stage className="sticky top-0 h-screen overflow-hidden">
        {near && (
          <ul className="absolute inset-0">
            {exhibits.map((exhibit, index) => (
              <ExhibitLayer
                key={exhibit.title}
                exhibit={exhibit}
                index={index}
                position={position}
                active={onScreen && current === index}
              />
            ))}
          </ul>
        )}

        <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-2 md:gap-5">
        <nav aria-label="Projects" className="flex">
          {exhibits.map((exhibit, index) => (
            <button
              key={exhibit.title}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Go to ${exhibit.title}`}
              aria-current={current === index ? "true" : undefined}
              title={exhibit.title}
              className="grid h-11 !min-w-0 w-[clamp(1.8rem,8.4vw,2.5rem)] place-items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-current"
              style={{ color: exhibits[current].light ? "#15130c" : "#ffffff" }}
            >
              <span
                className={`block h-[23px] w-5 bg-current transition duration-300 ${
                  current === index ? "scale-125" : "opacity-45 hover:opacity-100"
                }`}
                style={{ clipPath: HEX }}
              />
            </button>
          ))}
        </nav>
        <StoryButton
          title={exhibits[current].title}
          light={exhibits[current].light}
          onClick={() => onStory(exhibits[current])}
        />
        </div>
      </div>
    </div>
  );
};

const PlainExhibit = ({ exhibit, onStory }: ShowcaseProps & { exhibit: Exhibit }) => {
  const ref = useRef<HTMLLIElement>(null);
  const near = useInView(ref, { margin: "100% 0px", once: true });
  const active = useInView(ref, { amount: 0.3 });
  const { Scene } = exhibit;
  return (
    <li ref={ref} className="relative h-screen min-h-[760px] overflow-hidden">
      {near && <Scene active={active} />}
      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        <StoryButton title={exhibit.title} light={exhibit.light} onClick={() => onStory(exhibit)} />
      </div>
    </li>
  );
};

const repoLink =
  "inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 text-lg text-white transition-colors hover:border-white/70 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

const ProjectsShowcase = () => {
  const reduceMotion = useReducedMotion();
  const [story, setStory] = useState<Exhibit | null>(null);
  const closeStory = useCallback(() => setStory(null), []);
  // Screens too short for a pinned stage (such as a phone on its side) scroll through a plain list
  const tallEnough = useMedia("(min-height: 640px)");

  return (
    <section id="projects" className="relative bg-black text-white">
      <div className="px-6">
        <div className="mx-auto max-w-6xl pb-12 pt-20 md:pb-16 md:pt-28">
          <h2 className="text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight">
            Featured <span className="aurora-text">Projects</span>
          </h2>
          <p className="mt-5 max-w-[26em] text-xl leading-snug text-white/85 md:text-2xl">
            Six things I built. Go ahead, touch them, then see how each one was made.
          </p>
        </div>
      </div>

      {reduceMotion || !tallEnough ? (
        <ul>
          {exhibits.map((exhibit) => (
            <PlainExhibit key={exhibit.title} exhibit={exhibit} onStory={setStory} />
          ))}
        </ul>
      ) : (
        <PinnedShowcase onStory={setStory} />
      )}

      {story && (
        <StoryDialog title={story.title} color={story.panel ?? story.color} light={story.light} onClose={closeStory} />
      )}

      <div className="px-6 pt-12">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-3">
          <a
            href="https://github.com/ShivarajNKengannavar"
            target="_blank"
            rel="noopener noreferrer"
            className={repoLink}
          >
            <Github size={19} aria-hidden /> More on GitHub
          </a>
          <a
            href="https://gitlab.com/shivarajnkengannavar"
            target="_blank"
            rel="noopener noreferrer"
            className={repoLink}
          >
            <Gitlab size={19} aria-hidden /> More on GitLab
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProjectsShowcase;
