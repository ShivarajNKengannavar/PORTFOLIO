import { useState } from 'react';
import { MotionConfig } from "framer-motion";
import Navigation from "@/components/portfolio/Navigation";
import IntroLoader from "@/components/portfolio/IntroLoader";
import HeroSection from "@/components/portfolio/HeroSection";
import AboutSection from "@/components/portfolio/AboutSection";
import SkillsSection from "@/components/portfolio/SkillsSection";
import ProjectsDivider from "@/components/portfolio/ProjectsDivider";
import ProjectsShowcase from "@/components/portfolio/ProjectsShowcase";
import ExperienceSection from "@/components/portfolio/ExperienceSection";
import ContactSection from "@/components/portfolio/ContactSection";
import Footer from "@/components/portfolio/Footer";

const Index = () => {
  const [isLoading, setIsLoading] = useState(true);

  const handleLoaderComplete = () => {
    setIsLoading(false);
  };

  if (isLoading) {
    return <IntroLoader onComplete={handleLoaderComplete} />;
  }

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
        <ContactSection />

      </main>
      <Footer />
    </div>
    </MotionConfig>
  );
};

export default Index;