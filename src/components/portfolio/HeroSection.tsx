import { asset } from "@/lib/asset";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import introVideo from "@/assets/video/hero-bg.webm";
import loopVideo from "@/assets/video/hero_bg.webm";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import {
  playEntranceSoundOnce,
  initializeAudioOnInteraction,
} from "@/utils/entranceSound";
import { ArrowDown, Download } from "lucide-react";

export default function HeroSection() {
  const [showIntro, setShowIntro] = useState(true);
  const introVideoRef = useRef<HTMLVideoElement>(null);
  const loopVideoRef = useRef<HTMLVideoElement>(null);

  const {
    playClickSound,
    playHoverSound,
    playSuccessSound,
  } = useSoundEffects();

  useEffect(() => {
    const introVid = introVideoRef.current;
    const loopVid = loopVideoRef.current;

    if (!introVid || !loopVid) return;

    initializeAudioOnInteraction();

    try {
      playEntranceSoundOnce();
    } catch {}

    introVid.play().catch(() => {});
    loopVid.play().catch(() => {});
    loopVid.pause();

    const handleIntroEnd = () => {
      setShowIntro(false);
      loopVid.currentTime = 0;
      loopVid.play().catch(() => {});
    };

    introVid.addEventListener("ended", handleIntroEnd);
    return () => introVid.removeEventListener("ended", handleIntroEnd);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full overflow-hidden"
      style={{
        backgroundColor: "#000000"
      }}
    >
      {/* ================= BACKGROUND VIDEOS ================= */}
      <div className="absolute inset-x-0 top-16 h-[50%] md:top-0 md:left-auto md:right-0 md:h-full md:w-[58%]">
        {/* Intro video */}
        <motion.video
          ref={introVideoRef}
          autoPlay
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-contain opacity-90"
          animate={{ opacity: showIntro ? 1 : 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <source src={introVideo} type="video/webm" />
        </motion.video>

        {/* Loop video */}
        <motion.video
          ref={loopVideoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-contain opacity-90"
          animate={{ opacity: showIntro ? 0 : 1 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <source src={loopVideo} type="video/webm" />
        </motion.video>
      </div>

      {/* ================= TEXT SCRIM ================= */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent md:bg-gradient-to-r md:via-black/40" />

      {/* ================= CONTENT ================= */}
      <div className="relative z-10 flex min-h-screen items-end px-6 pb-16 pt-28 md:items-center md:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto w-full max-w-6xl"
        >
          <p className="text-sm font-medium text-orange-300 md:text-base">
            Shivaraj N Kengannavar, Bengaluru
          </p>

          <h1 className="mt-4 max-w-2xl text-[clamp(2.6rem,6vw,4.75rem)] leading-[1.02] tracking-tight text-white">
            Full-stack developer building{" "}
            <span className="text-orange-400">AI-powered</span> web apps
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
            I take ideas from a rough sketch to something real, across React,
            Node.js and Python. Oracle Cloud certified, B.Tech CSE 2026.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#projects"
              onMouseEnter={playHoverSound}
              onClick={(e) => {
                e.preventDefault();
                document
                  .querySelector("#projects")
                  ?.scrollIntoView({ behavior: "smooth" });
                playClickSound();
              }}
              className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 bg-orange-500 text-black hover:bg-orange-400"
            >
              View projects <ArrowDown size={18} aria-hidden />
            </a>
            <a
              href={asset("/Shivaraj_N_Kengannavar_Resume.pdf")}
              download
              onMouseEnter={playHoverSound}
              onClick={playSuccessSound}
              className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400 border border-white/25 text-white hover:border-white/60 hover:bg-white/5"
            >
              Resume <Download size={18} aria-hidden />
            </a>
          </div>
        </motion.div>
      </div>

      {/* ================= BOTTOM FADE ================= */}
      <div className="absolute bottom-0 left-0 right-0 h-32" style={{
        background: "linear-gradient(to top, #000000, transparent)"
      }} />
    </section>
  );
}
