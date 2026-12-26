import { lazy, Suspense, useEffect, useState } from "react";
import IntroLoader from "@/components/portfolio/IntroLoader";

const loadSite = () => import("./Site");
const Site = lazy(loadSite);

const SEEN = "intro-seen";

/** The intro plays once per browser, and never in front of a link to a section or with reduced motion. */
const shouldPlayIntro = () => {
  if (window.location.hash.length > 1) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return !localStorage.getItem(SEEN);
  } catch {
    return true; // storage is blocked, so there is no way to remember
  }
};

const Index = () => {
  const [introPlaying, setIntroPlaying] = useState(shouldPlayIntro);

  // Fetch the rest of the page while the intro is on screen
  useEffect(() => {
    void loadSite();
  }, []);

  const finishIntro = () => {
    try {
      localStorage.setItem(SEEN, "1");
    } catch {
      // It will simply play again next time
    }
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
