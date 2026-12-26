import { intro } from "@/lib/intro";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pause, Play, X } from "lucide-react";

type Credit = [role: string, name: string];

const reel: { title: string; credits: Credit[] }[] = [
  {
    title: "Starring",
    credits: [
      ["The detective", "SIP Autopsy"],
      ["The job hunter", "Lakshya"],
      ["The gym manager", "Bajrang Fitness"],
      ["The secret keeper", "StegoShield"],
      ["The fire watcher", "PyroGuard AI"],
      ["The navigator", "ParkIt"],
    ],
  },
  {
    title: "Behind the camera",
    credits: [
      ["Built with", "React and TypeScript"],
      ["Movement", "Framer Motion and GSAP"],
      ["Light and ribbons", "Three.js and WebGL"],
      ["Wardrobe", "Tailwind CSS"],
      ["Lettering", "Swear Display"],
      ["Projection", "Vite and GitHub Pages"],
    ],
  },
  {
    title: "On location",
    credits: [
      ["Filmed in", "Bengaluru, Karnataka"],
      ["Welcomes spoken in", "Ten languages"],
      ["Honey supplied by", "The bees on the first page"],
    ],
  },
];

const LINES = [
  "ಜಯತು ಜಯತು ಕರ್ನಾಟಕ ಮಾತೆ",
  "ಸಂಕಲ್ಪವೊಂದಿದ್ದರೆ ಅಸಾಧ್ಯವಾದುದು ಯಾವುದೂ ಇಲ್ಲ",
  "ಬದುಕು ಬದಲಾಗಲು ಒಂದು ಕ್ಷಣ ಸಾಕು",
  "ನಿಮ್ಮ ಸಾಧನೆ ನಿಮಗಿಂತ ಹೆಚ್ಚಾಗಿ ಮಾತನಾಡಲಿ",
  "The only way to do great work is to love what you do.",
  "Stay hungry, stay foolish.",
  "Innovation distinguishes between a leader and a follower.",
];

const RIBBONS = "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js";
/** How far the reel rolls each second, as a share of the screen height. */
const SPEED = 0.11;

const control =
  "inline-flex h-12 items-center gap-2 rounded-full border border-white/30 bg-black/70 px-5 text-lg text-white transition-colors hover:border-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400";

export default function CreditsPage() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const [rolling, setRolling] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [line, setLine] = useState(-1);

  useEffect(() => {
    intro.played = true;
  }, []);

  const leave = useCallback(() => navigate("/#contact"), [navigate]);

  // The ribbons need a mouse and a large 3D library, so phones go without
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !window.matchMedia("(min-width: 768px) and (pointer: fine)").matches) return;
    let gone = false;
    let ribbons: { dispose?: () => void } | undefined;
    import(/* @vite-ignore */ RIBBONS)
      .then(({ default: start }) => {
        if (gone) return;
        ribbons = start(canvas, {
          tubes: {
            colors: ["#ff2a2a", "#ff6a00", "#ffffff"],
            lights: { intensity: 90, colors: ["#ff2a2a", "#ff6a00", "#ffffff", "#ff9999"] },
          },
        });
      })
      .catch(() => {
        // Offline or blocked: the credits read fine without them
      });
    return () => {
      gone = true;
      ribbons?.dispose?.();
    };
  }, []);

  // Roll by really scrolling, so a wheel, a finger or the keyboard can take over at any time
  useEffect(() => {
    const screen = reelRef.current;
    if (!screen || !rolling) return;
    let frame = 0;
    let last = performance.now();
    let at = screen.scrollTop;
    let heldUntil = 0;
    const hold = () => (heldUntil = performance.now() + 1200);
    const roll = (now: number) => {
      const seconds = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (now < heldUntil) at = screen.scrollTop;
      else {
        at = Math.min(at + screen.clientHeight * SPEED * seconds, screen.scrollHeight - screen.clientHeight);
        screen.scrollTop = at;
      }
      frame = requestAnimationFrame(roll);
    };
    frame = requestAnimationFrame(roll);
    const events = ["wheel", "touchstart", "touchmove", "keydown"] as const;
    events.forEach((name) => screen.addEventListener(name, hold, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((name) => screen.removeEventListener(name, hold));
    };
  }, [rolling]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && leave();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leave]);

  const replay = () => {
    if (reelRef.current) reelRef.current.scrollTop = 0;
    // Off and on again, so the reel picks up its new position
    setRolling(false);
    requestAnimationFrame(() => setRolling(true));
  };

  return (
    <main className="fixed inset-0 z-[100] overflow-hidden bg-[#0a0a0a] text-white">
      <canvas ref={canvasRef} aria-hidden className="fixed inset-0 opacity-40" />

      <div
        ref={reelRef}
        data-lenis-prevent
        tabIndex={0}
        aria-label="Credits"
        className="absolute inset-0 overflow-y-auto overscroll-contain px-6 text-center [scrollbar-width:none] focus-visible:outline-none [&::-webkit-scrollbar]:hidden"
      >
        <header className="flex min-h-screen flex-col items-center justify-center">
          <p className="text-2xl text-orange-300 md:text-3xl">A portfolio by</p>
          <h1 className="mt-4 text-[clamp(3rem,10vw,8.5rem)] leading-[0.92] tracking-tight">
            Shivaraj N <span className="block">Kengannavar</span>
          </h1>
        </header>

        {reel.map(({ title, credits }) => (
          <section key={title} className="mx-auto max-w-4xl pb-[24vh]">
            <h2 className="mb-10 text-4xl text-orange-400 md:mb-14 md:text-6xl">{title}</h2>
            <dl className="space-y-7 md:space-y-5">
              {credits.map(([role, name]) => (
                <div key={role} className="md:grid md:grid-cols-2 md:items-baseline md:gap-8">
                  <dt className="text-xl text-orange-200 md:text-right md:text-2xl">{role}</dt>
                  <dd className="text-3xl leading-tight md:text-left md:text-4xl">{name}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        <footer className="flex min-h-screen flex-col items-center justify-center pb-24">
          <p className="max-w-3xl text-2xl leading-snug text-orange-200 md:text-4xl" aria-live="polite">
            {line < 0 ? "No bees were harmed in the making of this site." : LINES[line]}
          </p>
          <p className="mt-10 text-[clamp(4rem,13vw,11rem)] leading-none tracking-tight">The End</p>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setLine((now) => (now + 1) % LINES.length)} className={control}>
              One more line
            </button>
            <button type="button" onClick={replay} className={control}>
              Watch again
            </button>
            <button
              type="button"
              onClick={leave}
              className={`${control} !border-orange-500 !bg-orange-500 !text-black hover:!bg-orange-400`}
            >
              Back to the site
            </button>
          </div>
        </footer>
      </div>

      {/* Film edges: names fade in at the bottom and out at the top */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0a0a0a] to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0a0a0a] to-transparent" />

      <div className="absolute right-5 top-5 flex gap-2">
        <button type="button" onClick={() => setRolling(!rolling)} className={control}>
          {rolling ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
          {rolling ? "Pause" : "Play"}
        </button>
        <button type="button" onClick={leave} className={control}>
          <X size={18} aria-hidden /> Close
        </button>
      </div>
    </main>
  );
}
