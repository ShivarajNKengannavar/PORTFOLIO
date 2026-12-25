import { asset } from "@/lib/asset";
import { motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";

interface Project {
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  image: string;
  imageAlt: string;
  sourceLink: string;
  /** Optional live demo; the link only renders when set. */
  demoLink?: string;
}

const projects: Project[] = [
  {
    title: "hiREsume",
    subtitle: "AI-Powered Career Platform",
    description: "Builds ATS-friendly resumes, compares them against job descriptions and suggests improvements.",
    techStack: ["Python", "Streamlit", "Gemini API"],
    image: asset("/projects/hiresume.webp"),
    imageAlt: "hiREsume resume builder form",
    sourceLink: "https://github.com/ShivarajNKengannavar/hiREsume-AI---Complete-Career-Optimization-Platform",
  },
  {
    title: "PyroGuard AI",
    subtitle: "Fire Detection & Segmentation",
    description: "Isolates fire regions in live video, with a map view and image upload for analysis.",
    techStack: ["PyTorch", "OpenCV", "Flask", "Next.js"],
    image: asset("/projects/pyroguard.webp"),
    imageAlt: "PyroGuard map dashboard with location search and image upload",
    sourceLink: "https://github.com/ShivarajNKengannavar/REAL-TIME-FIRE-DETECTION-AND-SEGMENTATION",
  },
  {
    title: "VAIDYA",
    subtitle: "Disease Prediction System",
    description: "Healthcare assistant that suggests likely conditions from symptoms and recommends medication.",
    techStack: ["React", "TypeScript", "Supabase"],
    image: asset("/projects/vaidya.webp"),
    imageAlt: "VAIDYA Health AI home page",
    sourceLink: "https://github.com/ShivarajNKengannavar/VAIDYA---Disease-Prediction-Drug-Recommendation",
  },
  {
    title: "StegoShield",
    subtitle: "Multi-Media Steganography Suite",
    description: "Hides data inside images, audio, video and text, protected with AES-256 and RSA encryption.",
    techStack: ["Python", "Flask", "React"],
    image: asset("/projects/stegoshield.webp"),
    imageAlt: "StegoShield screen for encoding a file",
    sourceLink: "https://github.com/ShivarajNKengannavar/StegoShield",
  },
  {
    title: "Precision Fertilizer",
    subtitle: "Sustainable Agriculture Innovation",
    description: "Recommends crops and fertilizers, and identifies plant diseases from a photo.",
    techStack: ["PyTorch", "Scikit-learn", "Flask"],
    image: asset("/projects/plant-advisory.webp"),
    imageAlt: "Plant advisory app home page",
    sourceLink: "https://github.com/ShivarajNKengannavar/Plant-Advisory-and-Disease-Detection-System",
  },
  {
    title: "GreenHub",
    subtitle: "Online Nursery Management",
    description: "Plant store with a cart, reviews and stock tracking, plus an admin dashboard for products.",
    techStack: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    image: asset("/projects/greenhub.webp"),
    imageAlt: "Nursery store product collection page",
    sourceLink: "https://github.com/ShivarajNKengannavar/ONLINE-NURSERY-MANAGEMENT-SYSTEM",
  },
];

const linkClasses =
  "inline-flex items-center gap-1.5 rounded text-sm font-semibold text-orange-400 transition-colors hover:text-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400";

const ProjectCard = ({ project, index }: { project: Project; index: number }) => (
  <motion.li
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
    className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121110] transition-colors duration-300 hover:border-orange-500/50"
  >
    <div className="relative aspect-[16/10] overflow-hidden bg-white/5">
      <img
        src={project.image}
        alt={project.imageAlt}
        loading="lazy"
        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
      />
    </div>

    <div className="flex flex-1 flex-col p-6">
      <h3 className="text-2xl leading-tight text-white">{project.title}</h3>
      <p className="mt-1 text-sm font-medium text-orange-300/90">{project.subtitle}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-white/70">{project.description}</p>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies used">
        {project.techStack.map((tech) => (
          <li key={tech} className="rounded-md bg-white/[0.07] px-2.5 py-1 text-xs text-white/75">
            {tech}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex gap-6 pt-6">
        <a
          href={project.sourceLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View code for ${project.title} on GitHub`}
          className={linkClasses}
        >
          <Github size={16} aria-hidden /> View code
        </a>
        {project.demoLink && (
          <a
            href={project.demoLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Live demo of ${project.title}`}
            className={linkClasses}
          >
            <ArrowUpRight size={16} aria-hidden /> Live demo
          </a>
        )}
      </div>
    </div>
  </motion.li>
);

const ProjectsGrid = () => (
  <section id="projects" className="relative z-30 bg-black px-6 py-20 text-white md:py-28">
    <div className="mx-auto max-w-6xl">
      <div className="mb-12 md:mb-16">
        <h2 className="text-[clamp(2.5rem,7vw,4.5rem)] leading-none tracking-tight">
          Featured <span className="aurora-text">Projects</span>
        </h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
          AI, computer vision and full-stack projects I've built.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <ProjectCard key={project.title} project={project} index={index} />
        ))}
      </ul>

      <div className="mt-12">
        <a
          href="https://github.com/ShivarajNKengannavar"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
        >
          <Github size={18} aria-hidden /> See more on GitHub
        </a>
      </div>
    </div>
  </section>
);

export default ProjectsGrid;
