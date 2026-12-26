import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Check, Copy, Github, Linkedin, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { HEX, useMedia } from "./exhibits/shared";

const EMAIL = "shivarajnkengannavar@gmail.com";
const TOPICS = ["a job", "a project", "something else"];
/** How long the letter takes to fold, slide in and get its seal, in milliseconds. */
const SEALING = 1900;

const COMB =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='48.5' viewBox='0 0 56 97'%3E%3Cpath d='M28 1 55 16.5v31L28 63 1 47.500v-31zM28 63v34' fill='none' stroke='%23ff9d2e' stroke-width='2'/%3E%3C/svg%3E\")";

const field =
  "min-w-0 border-0 border-b-2 border-[#1c0f06]/35 bg-transparent px-1 text-[#9a3412] outline-none transition-colors placeholder:text-[#1c0f06]/60 focus:border-[#c2410c]";

const pill =
  "inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border px-5 text-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400";
const quiet = `${pill} border-white/30 text-white hover:border-white/70 hover:bg-white/5`;
const loud = `${pill} border-orange-500 bg-orange-500 text-black hover:bg-orange-400`;

const envelope = "absolute left-1/2 top-[34%] aspect-[3/2] w-[min(440px,94%)]";

const useCopy = () => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = (text: string) =>
    navigator.clipboard
      .writeText(text)
      .then(() => setCopied(true))
      .catch(() => window.prompt("Copy this:", text));
  return [copied, copy] as const;
};

const ContactSection = () => {
  const reduceMotion = useReducedMotion();
  const mouse = useMedia("(hover: hover) and (pointer: fine)");
  const [letter, setLetter] = useState({ name: "", email: "", message: "", topic: TOPICS[0] });
  const [stage, setStage] = useState<"writing" | "sealing" | "sealed">("writing");
  const [emailCopied, copyEmail] = useCopy();
  const [letterCopied, copyLetter] = useCopy();
  const doneRef = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const writing = stage === "writing";

  const subject = `${letter.name.trim()} is writing about ${letter.topic}`;
  const body = `Hi Shivaraj,\n\nMy name is ${letter.name.trim()} and I am writing about ${letter.topic}.\n\n${letter.message.trim()}\n\nYou can reply to me at ${letter.email.trim()}`;
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const seal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (writing) setStage("sealing");
  };

  useEffect(() => {
    if (stage !== "sealing") return;
    const timer = setTimeout(
      () => {
        setStage("sealed");
        window.location.href = mailto;
      },
      reduceMotion ? 0 : SEALING,
    );
    return () => clearTimeout(timer);
  }, [stage, mailto, reduceMotion]);

  useEffect(() => {
    if (stage === "sealed") doneRef.current?.focus({ preventScroll: true });
  }, [stage]);

  const reopen = () => {
    setStage("writing");
    setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 60);
  };

  // The letter tips a little towards the mouse
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-1, 1], [-5, 5]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(y, [-1, 1], [4, -4]), { stiffness: 120, damping: 18 });
  const tip = (event: PointerEvent<HTMLElement>) => {
    if (!mouse || reduceMotion) return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - box.left) / box.width) * 2 - 1);
    y.set(((event.clientY - box.top) / box.height) * 2 - 1);
  };

  return (
    <section
      id="contact"
      onPointerMove={tip}
      className="relative overflow-hidden bg-black px-6 pb-24 pt-28 text-white md:pb-28 md:pt-[6.5rem]"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: "radial-gradient(48% 52% at 74% 50%, rgba(255,106,18,0.34), rgba(120,40,4,0.16) 55%, transparent)",
        }}
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
        <div>
          <h2 className="text-[clamp(4rem,11vw,9rem)] leading-[0.85] tracking-tight">
            Write <br />
            to <span className="aurora-text">me</span>
          </h2>
          <p className="mt-6 max-w-[22em] text-xl leading-snug text-white/85 md:text-2xl">
            A role, a project, or just hello. It lands straight in my inbox.
          </p>

          <button
            type="button"
            onClick={() => copyEmail(EMAIL)}
            className="mt-8 flex max-w-full items-center gap-3 text-left text-[clamp(1.05rem,4.7vw,1.6rem)] text-orange-300 transition-colors hover:text-orange-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
          >
            <span className="[overflow-wrap:anywhere]">{EMAIL}</span>
            {emailCopied ? (
              <Check size={20} aria-hidden className="shrink-0" />
            ) : (
              <Copy size={20} aria-hidden className="shrink-0" />
            )}
            <span className="sr-only">Copy the address</span>
          </button>
          <p aria-live="polite" className="h-7 text-base text-white/80">
            {emailCopied ? "Copied" : ""}
          </p>

          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href="https://www.linkedin.com/in/shivarajkengannavar"
              target="_blank"
              rel="noopener noreferrer"
              className={quiet}
            >
              <Linkedin size={19} aria-hidden /> LinkedIn
            </a>
            <a href="https://github.com/ShivarajNKengannavar" target="_blank" rel="noopener noreferrer" className={quiet}>
              <Github size={19} aria-hidden /> GitHub
            </a>
          </div>
        </div>

        <motion.div className="relative" style={{ rotateX, rotateY, transformPerspective: 1400 }}>
          {/* Inside of the envelope, behind the letter */}
          {!writing && (
            <motion.div
              aria-hidden
              className={`${envelope} rounded-lg bg-[#3a1804]`}
              style={{ x: "-50%", y: "-50%", backgroundImage: COMB }}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
            />
          )}

          {/* The letter */}
          <motion.form
            onSubmit={seal}
            aria-label="Write me a letter"
            className="relative rounded-[6px] bg-[#fff3dc] p-6 text-[#1c0f06] shadow-[0_40px_90px_-20px_rgba(0,0,0,0.9)] sm:px-10 sm:py-7"
            initial={false}
            animate={
              writing
                ? { scaleX: 1, scaleY: 1, y: "0%", rotate: -1.2, visibility: "visible" }
                : {
                    scaleX: [1, 0.62, 0.62, 0.62],
                    scaleY: [1, 0.36, 0.36, 0.32],
                    y: ["0%", "-46%", "-46%", "-14%"],
                    rotate: [-1.2, 0, 0, 0],
                    transitionEnd: { visibility: "hidden" },
                  }
            }
            transition={
              writing
                ? { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
                : { duration: reduceMotion ? 0 : 1.05, times: [0, 0.45, 0.55, 1], ease: "easeInOut" }
            }
          >
            <motion.div animate={{ opacity: writing ? 1 : 0 }} transition={{ duration: 0.25 }}>
              <div className="flex items-start justify-between gap-4">
                <p className="pt-2 text-[clamp(1.9rem,6vw,2.75rem)] leading-none">Hi Shivaraj,</p>
                {/* The stamp */}
                <div
                  aria-hidden
                  className="shrink-0 rotate-6 border-4 border-dotted border-[#fff3dc] bg-[#e2500c] p-2 text-center text-[#fff3dc]"
                >
                  <span className="mx-auto block h-9 w-8 bg-[#ffb347]" style={{ clipPath: HEX }} />
                  <span className="mt-1 block text-sm leading-none">Bengaluru</span>
                </div>
              </div>

              <div className="mt-6 space-y-5 text-xl leading-snug sm:mt-4 sm:space-y-4">
                <label className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  My name is
                  <input
                    ref={nameRef}
                    required
                    name="name"
                    autoComplete="name"
                    placeholder="your name"
                    value={letter.name}
                    onChange={(event) => setLetter({ ...letter, name: event.target.value })}
                    className={`${field} h-11 flex-1 basis-40`}
                  />
                </label>

                <div role="radiogroup" aria-labelledby="letter-topic" className="flex flex-wrap items-center gap-2 sm:gap-1.5">
                  <span id="letter-topic" className="mr-1">
                    and I am writing about
                  </span>
                  {TOPICS.map((topic) => (
                    <label key={topic} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="topic"
                        value={topic}
                        checked={letter.topic === topic}
                        onChange={() => setLetter({ ...letter, topic })}
                        className="peer sr-only"
                      />
                      <span className="inline-flex h-11 items-center rounded-full border-2 border-[#1c0f06]/30 px-3.5 text-lg transition-colors hover:border-[#1c0f06] sm:px-3 peer-checked:border-[#1c0f06] peer-checked:bg-[#1c0f06] peer-checked:text-[#fff3dc] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#c2410c]">
                        {topic}
                      </span>
                    </label>
                  ))}
                </div>

                <label className="block">
                  <span className="sr-only">Your message</span>
                  <textarea
                    required
                    name="message"
                    rows={3}
                    placeholder="Tell me about it."
                    value={letter.message}
                    onChange={(event) => setLetter({ ...letter, message: event.target.value })}
                    className="block w-full resize-none border-0 bg-transparent px-1 text-[#9a3412] outline-none placeholder:text-[#1c0f06]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c2410c]"
                    style={{
                      lineHeight: "2.6rem",
                      backgroundAttachment: "local",
                      backgroundImage:
                        "repeating-linear-gradient(transparent 0 calc(2.6rem - 2px), rgba(28,15,6,0.22) calc(2.6rem - 2px) 2.6rem)",
                    }}
                  />
                </label>

                <label className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  You can reply to me at
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="your email"
                    value={letter.email}
                    onChange={(event) => setLetter({ ...letter, email: event.target.value })}
                    className={`${field} h-11 flex-1 basis-48`}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="mt-6 inline-flex h-14 items-center gap-3 rounded-full bg-[#1c0f06] px-7 text-xl text-[#fff3dc] transition-colors hover:bg-[#4a2207] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c2410c]"
              >
                Seal and send <Send size={20} aria-hidden />
              </button>
            </motion.div>
          </motion.form>

          {/* Front of the envelope, over the letter: pocket, flap, seal */}
          {!writing && (
            <>
              <motion.div
                aria-hidden
                className={envelope}
                style={{ x: "-50%", y: "-50%", perspective: 900 }}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
              >
                <div
                  className="absolute inset-0 rounded-lg"
                  style={{
                    clipPath: "polygon(0 0, 50% 58%, 100% 0, 100% 100%, 0 100%)",
                    background: "linear-gradient(160deg, #ffb347, #ff8a1f 45%, #e2600c)",
                  }}
                />
                <div
                  className="absolute inset-0 rounded-lg"
                  style={{
                    clipPath: "polygon(0 100%, 50% 46%, 100% 100%)",
                    background: "linear-gradient(to top, #ff9a2b, #f27a14)",
                  }}
                />
                <motion.div
                  className="absolute inset-0 origin-top"
                  style={{ filter: "drop-shadow(0 6px 8px rgba(60,20,0,0.45))" }}
                  initial={reduceMotion ? false : { rotateX: 180, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={{
                    rotateX: { delay: 1.05, duration: 0.4, ease: "easeIn" },
                    opacity: { delay: 1.05, duration: 0.01 },
                  }}
                >
                  <div
                    className="h-full w-full"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 50% 64%)",
                      background: "linear-gradient(to bottom, #ffc46b, #ff9d2e)",
                    }}
                  />
                </motion.div>
                <motion.div
                  className="absolute left-1/2 top-[60%]"
                  style={{ x: "-50%", y: "-50%", filter: "drop-shadow(0 5px 6px rgba(40,12,0,0.6))" }}
                  initial={reduceMotion ? false : { scale: 2.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 1.5, duration: 0.22, ease: "easeIn" }}
                >
                  <div className="grid h-[92px] w-20 place-items-center bg-[#5c1a06]" style={{ clipPath: HEX }}>
                    <div
                      className="grid h-[76px] w-[66px] place-items-center text-4xl text-[#ffc46b]"
                      style={{ clipPath: HEX, background: "radial-gradient(circle at 35% 25%, #b8420c, #7a2406 70%)" }}
                    >
                      S
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                className="absolute inset-x-0 top-[66%] text-center"
                initial={{ opacity: 0, y: 20, visibility: "hidden" }}
                animate={stage === "sealed" ? { opacity: 1, y: 0, visibility: "visible" } : {}}
                transition={{ duration: 0.4, visibility: { duration: 0 } }}
              >
                <p ref={doneRef} tabIndex={-1} className="text-3xl leading-tight outline-none md:text-4xl">
                  Signed and sealed.
                </p>
                <p className="mx-auto mt-2 max-w-[24em] text-lg leading-snug text-white/85">
                  Your email app should open with the letter inside. Press send there and it is on its way.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <a href={gmail} target="_blank" rel="noopener noreferrer" className={loud}>
                    Open in Gmail
                  </a>
                  <button
                    type="button"
                    onClick={() => copyLetter(`To: ${EMAIL}\nSubject: ${subject}\n\n${body}`)}
                    className={quiet}
                  >
                    {letterCopied ? "Copied" : "Copy the letter"}
                  </button>
                  <button type="button" onClick={reopen} className={quiet}>
                    Edit it
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
