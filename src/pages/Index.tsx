import { lazy, Suspense, useEffect, useState } from "react";
import IntroLoader from "@/components/portfolio/IntroLoader";

const loadSite = () => import("./Site");
const Site = lazy(loadSite);

/** Reset by every page load, so the intro plays on each visit but not when coming back from the credits. */
let played = false;

/** Skipped only for a link straight to a section, or when the visitor has asked for reduced motion. */
const shouldPlayIntro = () =>
  !played &&
  window.location.hash.length <= 1 &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Index = () => {
  const [introPlaying, setIntroPlaying] = useState(shouldPlayIntro);

  // Fetch the rest of the page while the intro is on screen
  useEffect(() => {
    void loadSite();
  }, []);

  const finishIntro = () => {
    played = true;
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
