import { motion, useScroll } from "framer-motion";
import { useRef } from "react";

const experiences = [
  {
    title: "Freelance Mentor",
    org: "Independent",
    period: "2024 – Present",
    desc: "Guiding the next generation of developers through personalized mentorship.",
    tags: ["30+ students mentored"],
    current: true,
  },
  {
    title: "Full Stack Intern",
    org: "SHLR TECHNOSOFT Priv Ltd",
    period: "Feb – May 2026",
    desc: "Engineered 4 high-scale SaaS applications. Successfully deployed one with active real-world users; remaining 3 scheduled for imminent launch.",
    tags: ["Node.js", "Angular", "Redis", "Brevo"],
  },
  {
    title: "Java Intern",
    org: "Besant Technologies",
    period: "2025",
    desc: "Built backend systems and worked on real-world Java applications.",
    tags: ["5+ projects", "MySQL integration"],
  },
  {
    title: "OCI Certified",
    org: "Oracle Cloud",
    period: "2025",
    desc: "Certified in Oracle Cloud Infrastructure, Generative AI foundations.",
    tags: ["Gen AI certified", "Cloud infrastructure"],
  },
];

export default function ExperienceSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 65%", "end 65%"],
  });

  return (
    <section id="experience" className="relative bg-black px-6 py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-12 text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight md:mb-16">
          My <span className="aurora-text">Journey</span>
        </h2>

        <div ref={listRef} className="relative">
        {/* Rail fills with amber on scroll: left edge on phones, between the columns on desktop */}
        <div aria-hidden className="absolute bottom-0 left-[4.5px] top-3 w-[3px] rounded bg-white/15 md:left-[12.2rem]">
          <motion.div
            style={{ scaleY: scrollYProgress }}
            className="h-full w-full origin-top rounded bg-gradient-to-b from-[#ffb347] to-orange-600"
          />
        </div>
        <ol>
          {experiences.map((exp) => (
            <motion.li
              key={exp.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45 }}
              className="relative grid gap-x-10 pb-16 pl-8 last:pb-0 md:grid-cols-[11rem_1fr] md:pl-0"
            >
              <span
                aria-hidden
                className={`absolute left-0 top-2 h-3 w-3 rounded-full border-2 border-orange-500 md:left-[11.95rem] ${
                  exp.current ? "bg-orange-500" : "bg-black"
                }`}
              />

              <p className="text-[15px] font-medium leading-7 text-orange-300">{exp.period}</p>

              <div className="md:pl-6">
                <h3 className="text-3xl leading-8 text-white md:text-5xl md:leading-[0.8]">{exp.title}</h3>
                <p className="mt-2 text-base font-medium text-white/85 md:mt-5">{exp.org}</p>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/70">{exp.desc}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {exp.tags.map((tag) => (
                    <li key={tag} className="rounded-md bg-white/[0.07] px-2.5 py-1 text-xs text-white/75">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}
