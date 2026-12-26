import { lazy, Suspense, useEffect, useState } from "react";
import IntroLoader from "@/components/portfolio/IntroLoader";
import { intro } from "@/lib/intro";

const loadSite = () => import("./Site");
const Site = lazy(loadSite);

/** Plays on every page load, whatever the address; skipped only when the visitor has asked for reduced motion. */
const shouldPlayIntro = () =>
  !intro.played && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Index = () => {
  const [introPlaying, setIntroPlaying] = useState(shouldPlayIntro);

  // Fetch the rest of the page while the intro is on screen
  useEffect(() => {
    void loadSite();
  }, []);

  const finishIntro = () => {
    intro.played = true;
    setIntroPlaying(false);
  };

  if (introPlaying) return <IntroLoader onComplete={finishIntro} />;

  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <Site />
    </Suspense>
  );
};

export default Index;
