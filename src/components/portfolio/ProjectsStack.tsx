import { asset } from "@/lib/asset";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { useRef, type PointerEvent } from "react";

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
  "inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

interface PanelProps {
  project: Project;
  index: number;
  progress: MotionValue<number>;
}

const ProjectPanel = ({ project, index, progress }: PanelProps) => {
  const reduceMotion = useReducedMotion();
  const last = projects.length - 1;

  // Each panel shrinks back a little as later panels slide over it
  const scale = useTransform(
    progress,
    [index / projects.length, 1],
    [1, reduceMotion ? 1 : 1 - (last - index) * 0.035],
  );

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-20, 2]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [12, -2]), spring);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const resetTilt = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <li
      // Phones too short to fit a whole panel scroll normally instead of stacking
      className="pb-6 md:sticky max-md:[@media(min-height:760px)]:sticky"
      style={{ top: 88 + index * 12 }}
    >
      <motion.article
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        style={{ scale, backgroundColor: project.color, transformOrigin: "50% 0%" }}
        className="relative grid h-[600px] grid-rows-[236px_1fr] overflow-hidden rounded-[28px] md:h-[min(74vh,640px)] md:min-h-[440px] md:grid-cols-[1fr_1.15fr] md:grid-rows-1"
      >
        <div className="relative z-10 order-2 flex flex-col justify-center p-6 md:order-1 md:p-12">
          <p className="text-[15px] font-medium text-white/85">{project.subtitle}</p>
          <h3 className="mt-2 text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[0.95] tracking-tight text-white">
            {project.title}
          </h3>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/90 md:mt-6 md:text-lg">
            {project.description}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 md:mt-6" aria-label="Technologies used">
            {project.techStack.map((tech) => (
              <li key={tech} className="rounded-md bg-black/25 px-2.5 py-1 text-[13px] text-white">
                {tech}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
            <a
              href={project.sourceLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View code for ${project.title} on GitHub`}
              className={`${linkClasses} bg-white text-black hover:bg-white/85`}
            >
              <Github size={17} aria-hidden /> View code
            </a>
            {project.demoLink && (
              <a
                href={project.demoLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Live demo of ${project.title}`}
                className={`${linkClasses} border border-white/50 text-white hover:bg-white/10`}
              >
                <ArrowUpRight size={17} aria-hidden /> Live demo
              </a>
            )}
          </div>
        </div>

        {/* Screenshot leans back in 3D and turns towards the cursor */}
        <div className="relative order-1 [perspective:1400px] md:order-2">
          <motion.img
            src={project.image}
            alt={project.imageAlt}
            width={960}
            height={600}
            style={{ rotateX, rotateY }}
            className="absolute left-[8%] top-6 w-full max-w-none rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.45)] md:left-0 md:top-[14%] md:w-[112%]"
          />
        </div>
      </motion.article>
    </li>
  );
};

const ProjectsStack = () => {
  const listRef = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start start", "end end"],
  });

  return (
    <section id="projects" className="relative bg-black px-4 py-20 text-white md:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-10 px-2 text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight md:mb-14 md:px-0">
          Featured <span className="aurora-text">Projects</span>
        </h2>

        <ul ref={listRef} className="relative">
          {projects.map((project, index) => (
            <ProjectPanel
              key={project.title}
              project={project}
              index={index}
              progress={scrollYProgress}
            />
          ))}
        </ul>

        <div className="mt-8 px-2 md:px-0">
          <a
            href={GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClasses} border border-white/25 text-white hover:border-white/60 hover:bg-white/5`}
          >
            <Github size={18} aria-hidden /> See more on GitHub
          </a>
        </div>
      </div>
    </section>
  );
};

export default ProjectsStack;
