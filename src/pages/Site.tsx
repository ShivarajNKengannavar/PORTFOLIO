import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Navigation from "@/components/portfolio/Navigation";
import HeroSection from "@/components/portfolio/HeroSection";
import AboutSection from "@/components/portfolio/AboutSection";
import SkillsSection from "@/components/portfolio/SkillsSection";
import ProjectsDivider from "@/components/portfolio/ProjectsDivider";
import ProjectsShowcase from "@/components/portfolio/ProjectsShowcase";
import ExperienceSection from "@/components/portfolio/ExperienceSection";
import VoicesSection from "@/components/portfolio/VoicesSection";
import ContactSection from "@/components/portfolio/ContactSection";
import Footer from "@/components/portfolio/Footer";

/** Everything after the intro. Loaded as its own file while the intro plays. */
const Site = () => {
  // Links such as /PORTFOLIO/#projects: the section did not exist yet when the browser looked for it
  useEffect(() => {
    // The section name leaves the address once it has done its job, so a refresh starts from the top
    const tidy = () =>
      window.location.hash &&
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    const target = document.getElementById(window.location.hash.slice(1));
    const frame = requestAnimationFrame(() => {
      target?.scrollIntoView();
      tidy();
    });
    window.addEventListener("hashchange", tidy);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", tidy);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {/* clip, not hidden: hidden would create a scroll container and break sticky sections */}
      <div className="min-h-screen text-foreground overflow-x-clip bg-[#000000]">
        <Navigation />
        <main className="bg-[#000000]">
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsDivider />
          <ProjectsShowcase />
          <ExperienceSection />
          <VoicesSection />
          <ContactSection />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
};

export default Site;
