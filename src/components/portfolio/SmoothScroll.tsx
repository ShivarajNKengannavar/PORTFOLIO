import { useEffect, type ReactNode } from "react";
import Lenis from "@studio-freight/lenis";

const PHONE = "(max-width: 768px)";

const SmoothScroll = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let lenis: Lenis | undefined;
    let frame = 0;
    const phone = window.matchMedia(PHONE);

    const start = () => {
      lenis?.destroy();
      lenis = new Lenis({
        duration: phone.matches ? 1 : 0.8,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        touchMultiplier: phone.matches ? 1.5 : 1,
        syncTouch: true,
        autoResize: true,
      });
    };
    // One loop for the whole visit; phones fire "resize" every time the address bar hides
    const loop = (time: number) => {
      lenis?.raf(time);
      frame = requestAnimationFrame(loop);
    };

    start();
    frame = requestAnimationFrame(loop);
    phone.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      phone.removeEventListener("change", start);
      lenis?.destroy();
    };
  }, []);

  return <>{children}</>;
};

export default SmoothScroll;
