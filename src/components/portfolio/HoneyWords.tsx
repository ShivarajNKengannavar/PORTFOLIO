import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useFrames } from "./exhibits/shared";
import { HONEY, pourHoney, type Honey } from "./honey";

const WORDS = "Thank you";

/** "Thank you" in liquid honey, lit from wherever the mouse is. Plain golden words until it is ready. */
const HoneyWords = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const honey = useRef<Honey | null>(null);
  const lamp = useRef({ x: 300, y: -140 });
  const goal = useRef({ x: 300, y: -140 });
  const [fontSize, setFontSize] = useState(205);
  const [poured, setPoured] = useState(false);
  const reduceMotion = useReducedMotion();
  const near = useInView(boxRef, { once: true, margin: "120% 0px" });
  const onScreen = useInView(boxRef);

  // Sized so the plain words run from edge to edge, whatever the font measures
  useEffect(() => {
    let gone = false;
    document.fonts.ready.then(() => {
      const text = textRef.current;
      const width = text?.getComputedTextLength();
      if (!gone && text && width) setFontSize((parseFloat(getComputedStyle(text).fontSize) * (HONEY.width - 70)) / width);
    });
    return () => {
      gone = true;
    };
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!near || !box) return;
    let gone = false;
    const canvas = document.createElement("canvas");
    canvas.className = "pointer-events-none absolute left-0 top-0 w-full";
    canvas.style.aspectRatio = `${HONEY.width} / ${HONEY.height}`;
    canvas.setAttribute("aria-hidden", "true");
    const dry = () => setPoured(false);
    canvas.addEventListener("webglcontextlost", dry);
    box.append(canvas);
    pourHoney(canvas, WORDS)
      .then((result) => {
        if (gone) return result?.destroy();
        honey.current = result;
        setPoured(!!result);
      })
      .catch((error) => console.warn("Honey:", error));
    return () => {
      gone = true;
      canvas.removeEventListener("webglcontextlost", dry);
      honey.current?.destroy();
      honey.current = null;
      canvas.remove();
    };
  }, [near]);

  // The light leans towards the mouse, so the shine slides over the letters
  useEffect(() => {
    if (!onScreen) return;
    const follow = (event: PointerEvent) => {
      const box = boxRef.current?.getBoundingClientRect();
      if (!box || event.pointerType !== "mouse") return;
      const unit = HONEY.width / box.width;
      goal.current = { x: (event.clientX - box.left) * unit, y: (event.clientY - box.top) * unit - 190 };
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, [onScreen]);

  useFrames((now) => {
    lamp.current.x += (goal.current.x - lamp.current.x) * 0.06;
    lamp.current.y += (goal.current.y - lamp.current.y) * 0.06;
    honey.current?.draw(reduceMotion ? 3 : now / 1000, lamp.current);
  }, onScreen && poured);

  return (
    <div ref={boxRef} className="relative mx-auto mt-10 w-full max-w-[1500px] md:mt-4">
      <svg
        viewBox={`0 0 ${HONEY.width} ${HONEY.letters}`}
        role="img"
        aria-label={WORDS}
        className="block w-full overflow-visible"
      >
        <text
          ref={textRef}
          x={HONEY.width / 2}
          y={HONEY.baseline}
          textAnchor="middle"
          fill="#ffa62b"
          style={{ fontSize, opacity: poured ? 0 : 1 }}
        >
          {WORDS}
        </text>
      </svg>
    </div>
  );
};

export default HoneyWords;
