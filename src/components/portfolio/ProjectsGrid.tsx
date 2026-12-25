import { motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";

interface Project {
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  category: string;
  image: string;
  sourceLink: string;
  /** Optional live demo; the link only renders when set. */
  demoLink?: string;
}

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?q=70&w=800&auto=format&fit=crop`;

// TODO: swap the stock photos for real screenshots of each project.
const projects: Project[] = [
  {
    title: "hiREsume",
    subtitle: "AI-Powered Career Platform",
    description: "Intelligent resume screening using NLP to match talents with opportunities.",
    techStack: ["LangChain", "ChromaDB", "React"],
    category: "AI/ML",
    image: unsplash("photo-1653038417332-6db0ff9d4bfb"),
    sourceLink: "https://github.com/ShivarajNKengannavar/hiREsume-AI---Complete-Career-Optimization-Platform",
  },
  {
    title: "PyroGuard AI",
    subtitle: "Fire Detection & Segmentation",
    description: "Computer vision system for real-time fire identification.",
    techStack: ["PyTorch", "OpenCV"],
    category: "Computer Vision",
    image: unsplash("photo-1608723724615-d04aec3d1fa7"),
    sourceLink: "https://github.com/ShivarajNKengannavar/REAL-TIME-FIRE-DETECTION-AND-SEGMENTATION",
  },
  {
    title: "VAIDYA",
    subtitle: "Disease Prediction System",
    description: "Healthcare assistant leveraging ML to bridge symptom recognition and clinical guidance.",
    techStack: ["Scikit-Learn", "Flask", "Pandas"],
    category: "Healthcare",
    image: unsplash("photo-1505751172876-fa1923c5c528"),
    sourceLink: "https://github.com/ShivarajNKengannavar/VAIDYA---Disease-Prediction-Drug-Recommendation",
  },
  {
    title: "SecureStego",
    subtitle: "Multi-Media Steganography Suite",
    description: "A steganography solution concealing secrets within images, audio, and video with AES-256 encryption.",
    techStack: ["Python", "Flask", "React"],
    category: "Security",
    image: unsplash("photo-1614064548237-096f735f344f"),
    sourceLink: "https://github.com/ShivarajNKengannavar?tab=repositories",
  },
  {
    title: "Precision Fertilizer",
    subtitle: "Sustainable Agriculture Innovation",
    description: "ML solution optimizing fertilizer recommendations for healthier crops.",
    techStack: ["Scikit-learn", "Pandas", "Flask"],
    category: "Agriculture",
    image: unsplash("photo-1523741543316-beb7fc7023d8"),
    sourceLink: "https://github.com/ShivarajNKengannavar/Plant-Advisory-and-Disease-Detection-System",
  },
  {
    title: "GreenHub",
    subtitle: "Online Nursery Management",
    description: "Digital ecosystem designed to streamline nursery operations and e-commerce.",
    techStack: ["TypeScript", "MySQL"],
    category: "E-Commerce",
    image: unsplash("photo-1745601690159-19501e01b816"),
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
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute left-4 top-4 rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-orange-200">
        {project.category}
      </span>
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
