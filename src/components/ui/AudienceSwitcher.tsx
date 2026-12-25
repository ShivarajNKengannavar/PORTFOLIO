import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const AUDIENCES = [
  {
    key: "everyone",
    label: "For Everyone",
    content: [
      "I'm curious about how things work, and stubborn enough to find out.",
      "I like turning questions into ideas, and ideas into things people can actually use.",
      "Still learning, still building, and never quite done figuring things out."
    ],
  },
  {
    key: "recruiters",
    label: "For Recruiters",
    content: [
      "I like taking ideas from a rough sketch to something real.",
      "I build across the stack, take ownership of what I work on, and care about getting the details right.",
      "I value clear communication, thoughtful engineering, and software that keeps working long after it's shipped."
    ],
  },
  {
    key: "designers",
    label: "For Designers",
    content: [
      "I care about the details that make a design feel right.",
      "I turn visual ideas into interfaces that feel natural to use, stay accessible, and work beautifully across screens.",
      "From spacing and typography to motion and the smallest interactions, I believe the details are what bring an interface to life."
    ],
  },
  {
    key: "pms",
    label: "For PMs",
    content: [
      "Before asking what to build, I want to understand why it matters.",
      "I ask questions early, think through trade-offs, and look beyond the feature to the problem it's meant to solve.",
      "I value clarity over assumptions and believe the best decisions help teams move forward with purpose."
    ],
  },
  
  
  {
    key: "developers",
    label: "For Developers",
    content: [
      "I love solving problems and building things that make a difference.",
      "I write code for the next person who has to read it, including myself.",
      "I value simple solutions, clear architecture, and systems that are easy to understand and build upon.",
      "Good code isn't just code that works today. It's code that makes sense tomorrow, too." 
    ],
  },
];

export default function AudienceSwitcher() {
  const [active, setActive] = useState(AUDIENCES[0]);

  return (
    <section className="relative mt-12">
      <div className="max-w-5xl mx-auto px-6">

        {/* Selector */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {AUDIENCES.map((item) => (
            <button
              key={item.key}
              onMouseEnter={() => setActive(item)}
              onClick={() => setActive(item)}
              className={`px-6 py-2 rounded-full transition-all duration-300
                ${
                  active.key === item.key
                    ? "bg-orange-500/15 text-orange-400 border border-orange-400/30"
                    : "bg-white/5 text-white/70 hover:text-white border border-white/20"
                }`}
            >
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="relative min-h-[160px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="text-center"
            >
              <div className="glass-card p-6 sm:p-8 rounded-3xl max-w-3xl mx-auto">
                <div className="space-y-3">
                  {active.content.map((line, i) => (
                    <p
                      key={i}
                      className="text-left text-white/85 text-base sm:text-lg leading-relaxed"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
