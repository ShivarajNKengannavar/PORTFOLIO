import { asset } from "@/lib/asset";
import { motion } from "framer-motion";

interface Skill {
  name: string;
  icon: string;
}

const brand = (name: string, slug: string): Skill => ({
  name,
  icon: `https://cdn.simpleicons.org/${slug}`,
});

const local = (name: string, file: string): Skill => ({
  name,
  icon: asset(`/assets/skills/${file}.svg`),
});

const skillGroups: { title: string; skills: Skill[] }[] = [
  {
    title: "Languages",
    skills: [
      local("Java", "java"),
      brand("Python", "python"),
      brand("C", "c"),
      brand("C++", "cplusplus"),
    ],
  },
  {
    title: "Frontend",
    skills: [
      brand("React", "react"),
      brand("Angular", "angular"),
      brand("Flutter", "flutter"),
      brand("HTML5", "html5"),
      brand("CSS", "css"),
    ],
  },
  {
    title: "Backend",
    skills: [
      brand("Node.js", "nodedotjs"),
      brand("Flask", "flask"),
      brand("Django", "django"),
      local("REST APIs", "restapi"),
    ],
  },
  {
    title: "Databases",
    skills: [
      brand("PostgreSQL", "postgresql"),
      brand("MySQL", "mysql"),
      brand("MongoDB", "mongodb"),
      brand("Redis", "redis"),
      brand("SQLite", "sqlite"),
    ],
  },
  {
    title: "AI and vision",
    skills: [brand("OpenCV", "opencv"), brand("Ollama", "ollama")],
  },
  {
    title: "Cloud and hosting",
    skills: [
      brand("Docker", "docker"),
      brand("Firebase", "firebase"),
      brand("Vercel", "vercel"),
      local("Render", "render"),
    ],
  },
  {
    title: "Tools",
    skills: [
      brand("Git", "git"),
      brand("GitHub", "github"),
      brand("Postman", "postman"),
      local("VS Code", "visualstudiocode"),
      brand("Android Studio", "androidstudio"),
    ],
  },
];

const SkillsSection = () => (
  <section id="skills" className="relative bg-black px-6 py-20 text-white md:py-28">
    <div className="mx-auto max-w-6xl">
      <h2 className="mb-12 text-[clamp(2.5rem,7vw,4.5rem)] leading-none tracking-tight md:mb-16">
        Technical <span className="aurora-text">Skills</span>
      </h2>

      <dl className="border-t border-white/10">
        {skillGroups.map((group) => (
          <motion.div
            key={group.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="grid gap-4 border-b border-white/10 py-6 md:grid-cols-[13rem_1fr] md:items-center"
          >
            <dt className="text-base font-semibold text-orange-300">{group.title}</dt>
            <dd>
              <ul className="flex flex-wrap gap-x-6 gap-y-4">
                {group.skills.map((skill) => (
                  <li key={skill.name} className="flex items-center gap-3 text-[15px] text-white/90">
                    {/* Light tile keeps dark brand colours visible on the black page */}
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f3eee6] p-2">
                      <img src={skill.icon} alt="" loading="lazy" className="h-full w-full object-contain" />
                    </span>
                    {skill.name}
                  </li>
                ))}
              </ul>
            </dd>
          </motion.div>
        ))}
      </dl>
    </div>
  </section>
);

export default SkillsSection;
