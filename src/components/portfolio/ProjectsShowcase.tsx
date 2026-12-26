import { asset } from "@/lib/asset";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

interface Project {
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  image: string;
  imageAlt: string;
  color: string;
  sourceLink: string;
  /** Optional live demo; the link only renders when set. */
  demoLink?: string;
}

const GITHUB = "https://github.com/ShivarajNKengannavar";

const projects: Project[] = [
  {
    title: "hiREsume",
    subtitle: "AI-Powered Career Platform",
    description:
      "Builds ATS-friendly resumes, compares them against job descriptions and suggests improvements.",
    techStack: ["Python", "Streamlit", "Gemini API"],
    image: asset("/projects/hiresume.webp"),
    imageAlt: "hiREsume resume builder form",
    color: "#3d1696",
    sourceLink: `${GITHUB}/hiREsume-AI---Complete-Career-Optimization-Platform`,
  },
  {
    title: "PyroGuard AI",
    subtitle: "Fire Detection & Segmentation",
    description:
      "Isolates fire regions in live video, with a map view and image upload for analysis.",
    techStack: ["PyTorch", "OpenCV", "Flask", "Next.js"],
    image: asset("/projects/pyroguard.webp"),
    imageAlt: "PyroGuard map dashboard with location search and image upload",
    color: "#b0350a",
    sourceLink: `${GITHUB}/REAL-TIME-FIRE-DETECTION-AND-SEGMENTATION`,
  },
  {
    title: "VAIDYA",
    subtitle: "Disease Prediction System",
    description:
      "Healthcare assistant that suggests likely conditions from symptoms and recommends medication.",
    techStack: ["React", "TypeScript", "Supabase"],
    image: asset("/projects/vaidya.webp"),
    imageAlt: "VAIDYA Health AI home page",
    color: "#1449bd",
    sourceLink: `${GITHUB}/VAIDYA---Disease-Prediction-Drug-Recommendation`,
  },
  {
    title: "StegoShield",
    subtitle: "Multi-Media Steganography Suite",
    description:
      "Hides data inside images, audio, video and text, protected with AES-256 and RSA encryption.",
    techStack: ["Python", "Flask", "React"],
    image: asset("/projects/stegoshield.webp"),
    imageAlt: "StegoShield screen for encoding a file",
    color: "#6a1f86",
    sourceLink: `${GITHUB}/StegoShield`,
  },
  {
    title: "Precision Fertilizer",
    subtitle: "Sustainable Agriculture Innovation",
    description:
      "Recommends crops and fertilizers, and identifies plant diseases from a photo.",
    techStack: ["PyTorch", "Scikit-learn", "Flask"],
    image: asset("/projects/plant-advisory.webp"),
    imageAlt: "Plant advisory app home page",
    color: "#7a5310",
    sourceLink: `${GITHUB}/Plant-Advisory-and-Disease-Detection-System`,
  },
  {
    title: "GreenHub",
    subtitle: "Online Nursery Management",
    description:
      "Plant store with a cart, reviews and stock tracking, plus an admin dashboard for products.",
    techStack: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    image: asset("/projects/greenhub.webp"),
    imageAlt: "Nursery store product collection page",
    color: "#0b6448",
    sourceLink: `${GITHUB}/ONLINE-NURSERY-MANAGEMENT-SYSTEM`,
  },
];

const linkClasses =
  "inline-flex h-12 items-center gap-2 rounded-full px-6 text-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

const HEX = "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)";

/** Scroll distance per project, in viewport heights. */
const STEP_VH = 95;
/** Share of each step spent opening the next cell; the rest holds still for reading. */
const OPENING = 0.6;
/** Extra steps at the end so the last project gets reading time too. */
const HOLD = 0.4;
const STEPS = projects.length - 1 + HOLD;

/** Pointy-top hexagon around the screenshot, `radius` in vmax. */
const hexagon = (radius: number, wide: boolean) => {
  const x = wide ? "68%" : "50%";
  const y = wide ? "52%" : "32%";
  const points = [-90, -30, 30, 90, 150, 210].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    const dx = (Math.cos(angle) * radius).toFixed(2);
    const dy = (Math.sin(angle) * radius).toFixed(2);
    return `calc(${x} + ${dx}vmax) calc(${y} + ${dy}vmax)`;
  });
  return `polygon(${points.join(",")})`;
};

const useMedia = (query: string) => {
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

interface ContentProps {
  project: Project;
  shown: boolean;
  tiltX?: MotionValue<number>;
  tiltY?: MotionValue<number>;
  zoom?: MotionValue<number>;
}

const ProjectContent = ({ project, shown, tiltX, tiltY, zoom }: ContentProps) => (
  <div className="mx-auto grid h-full w-full max-w-[1500px] content-center gap-7 px-6 pb-20 pt-24 md:grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)] md:items-center md:gap-[4vw] md:px-[5vw] md:pb-16">
    <div className="relative z-10 order-2 md:order-1">
      <h3 className="text-[clamp(2.9rem,6.2vw,6.5rem)] leading-[0.92] tracking-tight text-white">
        {project.title.split(" ").map((word, i) => (
          <span key={word}>
            <motion.span
              className="inline-block origin-bottom-left"
              initial={false}
              animate={shown ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: "0.6em", rotate: 7 }}
              transition={{ duration: 0.7, delay: shown ? i * 0.08 : 0, ease: [0.16, 1, 0.3, 1] }}
            >
              {word}
            </motion.span>{" "}
          </span>
        ))}
      </h3>
      <p className="mt-3 text-xl leading-snug text-white md:mt-5 md:text-2xl">{project.subtitle}</p>
      <p className="mt-3 max-w-md text-lg leading-snug text-white/85 md:mt-4 md:text-xl md:leading-normal">
        {project.description}
      </p>
      <p className="mt-3 text-base text-white/85 md:mt-5 md:text-lg">
        <span className="sr-only">Built with </span>
        {project.techStack.join(", ")}
      </p>
      <div className="mt-5 flex flex-wrap gap-3 md:mt-8">
        <a
          href={project.sourceLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View code for ${project.title} on GitHub`}
          className={`${linkClasses} bg-white text-black hover:bg-white/85`}
        >
          <Github size={19} aria-hidden /> View code
        </a>
        {project.demoLink && (
          <a
            href={project.demoLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Live demo of ${project.title}`}
            className={`${linkClasses} border border-white/60 text-white hover:bg-white/10`}
          >
            <ArrowUpRight size={19} aria-hidden /> Live demo
          </a>
        )}
      </div>
    </div>

    <div className="relative order-1 [perspective:1300px] md:order-2">
      {/* Dark cell behind the screenshot */}
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 aspect-[0.866] w-[88%] -translate-x-1/2 -translate-y-1/2 bg-black/20"
        style={{ clipPath: HEX }}
      />
      <motion.img
        src={project.image}
        alt={project.imageAlt}
        width={960}
        height={600}
        style={{ rotateX: tiltX, rotateY: tiltY, scale: zoom }}
        className="relative mx-auto h-auto w-full max-w-[min(100%,calc(36vh*1.6))] rounded-xl shadow-[0_40px_80px_rgba(0,0,0,0.45)] md:max-w-full md:rounded-2xl"
      />
    </div>
  </div>
);

interface LayerProps {
  project: Project;
  index: number;
  position: MotionValue<number>;
  active: boolean;
  wide: boolean;
  tiltX: MotionValue<number>;
  tiltY: MotionValue<number>;
}

const ProjectLayer = ({ project, index, position, active, wide, tiltX, tiltY }: LayerProps) => {
  const first = index === 0;
  const opening = useTransform(position, [index - OPENING, index], [0, 1]);
  const clipPath = useTransform(opening, (t) =>
    first || t >= 1 ? "none" : hexagon(t * t * 150, wide),
  );
  // Only the current cell and the one opening over it take part in painting and tabbing
  const visibility = useTransform(position, (p) =>
    (first || p > index - OPENING) && p < index + 1 ? "visible" : "hidden",
  );
  // Arrives from close to the camera, then sinks back as the next cell opens
  const zoom = useTransform(
    position,
    [index - OPENING, index, index + 1 - OPENING, index + 1],
    [first ? 1 : 1.45, 1, 1, 0.8],
  );

  return (
    <motion.li
      className="absolute inset-0"
      style={{ clipPath, visibility, backgroundColor: project.color, zIndex: index }}
    >
      <ProjectContent project={project} shown={active} tiltX={tiltX} tiltY={tiltY} zoom={zoom} />
    </motion.li>
  );
};

const PinnedShowcase = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const wide = useMedia("(min-width: 768px)");
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const position = useTransform(scrollYProgress, [0, 1], [0, STEPS]);

  useMotionValueEvent(position, "change", (p) => {
    setActive(Math.min(projects.length - 1, Math.max(0, Math.floor(p + 0.3))));
  });

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 110, damping: 18 };
  const tiltY = useSpring(useTransform(px, [-0.5, 0.5], [-16, 8]), spring);
  const tiltX = useSpring(useTransform(py, [-0.5, 0.5], [9, -5]), spring);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    px.set(e.clientX / window.innerWidth - 0.5);
    py.set(e.clientY / window.innerHeight - 0.5);
  };

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const distance = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (distance * (index + 0.05)) / STEPS, behavior: "smooth" });
  };

  return (
    <div ref={trackRef} className="relative" style={{ height: `calc(100vh + ${STEPS * STEP_VH}vh)` }}>
      <div className="sticky top-0 h-screen overflow-hidden" onPointerMove={handlePointerMove}>
        <ul className="absolute inset-0">
          {projects.map((project, index) => (
            <ProjectLayer
              key={project.title}
              project={project}
              index={index}
              position={position}
              active={active === index}
              wide={wide}
              tiltX={tiltX}
              tiltY={tiltY}
            />
          ))}
        </ul>

        <nav
          aria-label="Projects"
          className="absolute inset-x-0 bottom-3 z-10 flex justify-center md:bottom-5"
        >
          {projects.map((project, index) => (
            <button
              key={project.title}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Go to ${project.title}`}
              aria-current={active === index ? "true" : undefined}
              title={project.title}
              className="group grid h-11 w-10 place-items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <span
                className={`block h-[23px] w-5 transition duration-300 group-hover:bg-white ${
                  active === index ? "scale-125 bg-white" : "bg-white/40"
                }`}
                style={{ clipPath: HEX }}
              />
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

const ProjectsShowcase = () => {
  const reduceMotion = useReducedMotion();
  // Screens too short for a full-height stage (such as a phone on its side) get a plain list
  const tallEnough = useMedia("(min-height: 600px)");

  return (
    <section id="projects" className="relative bg-black text-white">
      <div className="px-6">
        <h2 className="mx-auto max-w-6xl pb-12 pt-20 text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight md:pb-16 md:pt-28">
          Featured <span className="aurora-text">Projects</span>
        </h2>
      </div>

      {reduceMotion || !tallEnough ? (
        <ul>
          {projects.map((project) => (
            <li key={project.title} style={{ backgroundColor: project.color }}>
              <ProjectContent project={project} shown />
            </li>
          ))}
        </ul>
      ) : (
        <PinnedShowcase />
      )}

      <div className="px-6 pt-12">
        <div className="mx-auto max-w-6xl">
          <a
            href={GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClasses} border border-white/30 text-white hover:border-white/70 hover:bg-white/5`}
          >
            <Github size={19} aria-hidden /> See more on GitHub
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProjectsShowcase;
