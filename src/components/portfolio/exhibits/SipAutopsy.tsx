import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Links, type ExhibitProps } from "./shared";

type Tone = "request" | "progress" | "answer" | "fail" | "login";

interface Message {
  at: string;
  text: string;
  /** Sent by the caller (left to right) or by the far end. */
  fromCaller: boolean;
  tone: Tone;
}

interface Call {
  label: string;
  messages: Message[];
  verdict: string;
  why: string;
}

/** Insulation colours of the telephone cable code, as used in SIP Autopsy itself. */
const tones: Record<Tone, string> = {
  request: "#0a53d6",
  progress: "#566878",
  answer: "#007f3b",
  fail: "#d9001b",
  login: "#b34700",
};

// Messages, timings and causes are what SIP Autopsy reports for its own sample traces
const calls: Call[] = [
  {
    label: "Refused in 81 ms",
    messages: [
      { at: "0 ms", text: "INVITE", fromCaller: true, tone: "request" },
      { at: "24 ms", text: "100 Trying", fromCaller: false, tone: "progress" },
      { at: "81 ms", text: "488 Not Acceptable Here", fromCaller: false, tone: "fail" },
      { at: "102 ms", text: "ACK", fromCaller: true, tone: "request" },
    ],
    verdict: "No codec in common",
    why: "The caller only offered G.729, and the far end refused it. PCMA or PCMU is the safe choice.",
  },
  {
    label: "Locked out",
    messages: [
      { at: "0 ms", text: "INVITE", fromCaller: true, tone: "request" },
      { at: "18 ms", text: "407 Login required", fromCaller: false, tone: "login" },
      { at: "35 ms", text: "INVITE, with login", fromCaller: true, tone: "request" },
      { at: "60 ms", text: "407 Login required", fromCaller: false, tone: "fail" },
    ],
    verdict: "The login was rejected",
    why: "Credentials were sent, and the far end challenged them again. Reset the password on both sides.",
  },
  {
    label: "Dies at 32 seconds",
    messages: [
      { at: "0 s", text: "INVITE", fromCaller: true, tone: "request" },
      { at: "5.2 s", text: "200 OK, answered", fromCaller: false, tone: "answer" },
      { at: "5.7 s", text: "200 OK, 10 more times", fromCaller: false, tone: "login" },
      { at: "37.2 s", text: "BYE", fromCaller: false, tone: "fail" },
    ],
    verdict: "The ACK is missing",
    why: "The answer pointed the caller to 10.0.0.5, a private address it can't reach.",
  },
];

const STEP = 0.55;

const SipAutopsy = ({ active }: ExhibitProps) => {
  const [index, setIndex] = useState(0);
  const call = calls[index];

  return (
    <div className="h-full w-full bg-[#ffcc00] text-[#15130c]">
      <div className="mx-auto flex h-full max-w-[1700px] flex-col justify-between px-6 pb-[72px] pt-[88px] md:px-[4vw] md:pt-[96px]">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h3 className="text-[clamp(3.2rem,8.6vw,9rem)] leading-[0.85] tracking-tight">SIP Autopsy</h3>
          <p className="max-w-[23em] text-lg leading-snug md:pb-1 md:text-xl">
            Drop in a phone call that failed. It tells you, in plain English, what killed it.
          </p>
        </div>

        {/* The ladder: caller on the left, far end on the right. Remounting replays it. */}
        <div className="relative my-4 min-h-0 flex-1 md:my-5">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-[#15130c]" />
          <span aria-hidden className="absolute inset-y-0 right-0 w-1.5 bg-[#15130c]" />
          <ol key={`${index}-${active}`} className="flex h-full flex-col justify-around" aria-label={call.label}>
            {call.messages.map((message, i) => (
              <li key={message.at + message.text} className="relative px-1.5">
                <motion.div
                  className={`flex items-baseline justify-between gap-3 px-6 md:px-10 ${
                    message.fromCaller ? "" : "flex-row-reverse"
                  }`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: active ? 1 : 0 }}
                  transition={{ delay: i * STEP + 0.15, duration: 0.2 }}
                >
                  <span
                    className="text-[clamp(1.3rem,2.7vw,2.7rem)] leading-tight"
                    style={{ color: message.tone === "fail" ? "#b80017" : undefined }}
                  >
                    {message.text}
                  </span>
                  <span className="shrink-0 text-base md:text-xl">{message.at}</span>
                </motion.div>
                <motion.div
                  aria-hidden
                  className={`relative h-1.5 md:h-2.5 ${message.fromCaller ? "origin-left" : "origin-right"}`}
                  style={{ backgroundColor: tones[message.tone] }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: active ? 1 : 0 }}
                  transition={{ delay: i * STEP, duration: STEP * 0.9, ease: [0.65, 0, 0.35, 1] }}
                />
                <motion.span
                  aria-hidden
                  className={`absolute bottom-[-7px] h-5 w-5 md:bottom-[-10px] md:h-[30px] md:w-[30px] ${
                    message.fromCaller ? "right-1.5" : "left-1.5"
                  }`}
                  style={{
                    backgroundColor: tones[message.tone],
                    clipPath: message.fromCaller
                      ? "polygon(0 0, 100% 50%, 0 100%)"
                      : "polygon(100% 0, 0 50%, 100% 100%)",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: active ? 1 : 0 }}
                  transition={{ delay: (i + 0.8) * STEP, duration: 0.1 }}
                />
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-h-[7rem] md:max-w-[52%]" aria-live="polite">
            <AnimatePresence mode="wait">
              {active && (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 1.5, rotate: -5 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ delay: call.messages.length * STEP, type: "spring", stiffness: 420, damping: 24 }}
                  className="origin-left"
                >
                  <p className="text-[clamp(1.9rem,4.4vw,4.4rem)] leading-none text-[#b80017]">{call.verdict}</p>
                  <p className="mt-2 text-base leading-snug md:text-xl">{call.why}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Pick a broken call">
              {calls.map((option, i) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={index === i}
                  onClick={() => setIndex(i)}
                  className={`h-11 rounded-full border-2 border-[#15130c] px-3 text-base transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15130c] md:px-4 md:text-lg ${
                    index === i ? "bg-[#15130c] text-[#ffcc00]" : "hover:bg-[#15130c]/10"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <Links
              name="SIP Autopsy"
              code="https://github.com/ShivarajNKengannavar/SIP_Autopsy"
              demo="https://shivarajnkengannavar.github.io/SIP_Autopsy/"
              main="bg-[#b80017] text-white hover:bg-[#960012]"
              quiet="text-[#15130c] hover:bg-[#15130c]/10"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SipAutopsy;
