import { motion } from "framer-motion";
import { Code2, X } from "lucide-react";
import { useEffect, useRef } from "react";

interface Story {
  problem: string;
  /** The one decision worth asking about in an interview. */
  hard: string;
  result: string;
  /** The file where the hard part lives. */
  code?: string;
}

const stories: Record<string, Story> = {
  "SIP Autopsy": {
    problem:
      "When a phone call fails, the reason is buried in pages of signalling, and someone has to read it line by line.",
    hard: "Never claiming more than the trace shows. Every finding is marked proven or suspected. When it looks for what failed calls share, it runs Fisher's exact test, then corrects for how many things it tried, so a lucky match is not called a cause.",
    result:
      "It reads packet captures and logs from sngrep, Homer, Asterisk and FreeSWITCH. Everything runs in the browser, so a trace never leaves your computer. No packages to install, and 51 passing tests.",
    code: "https://github.com/ShivarajNKengannavar/SIP_Autopsy/blob/main/src/patterns.js",
  },
  Lakshya: {
    problem:
      "Job boards show you everything. Finding the few that fit, then typing the same details into form after form, eats the day.",
    hard: "Filling in other companies' forms without making anything up. It uses only your saved answers. It never guesses a dropdown, agrees to anything for you or solves a CAPTCHA. If a required question has no answer, it stops and asks you.",
    result:
      "It reads company job boards on six hiring systems and shortlists at most 10 jobs a day. There is a website, a browser extension and an Android app, with more than 100 automated tests behind them.",
    code: "https://github.com/ShivarajNKengannavar/Lakshya/blob/main/extension/autofill.js",
  },
  "Bajrang Fitness": {
    problem:
      "A gym has to know who is a member, whose package has run out, and who turned up today.",
    hard: "Emails that timed out once the app was live. I added a second route: when the mail server does not answer, the same message goes out through the provider's web API instead.",
    result:
      "It is live. Expired packages cannot check in, the database itself allows only one check-in per member per day, and members can browse a catalogue of 873 exercises.",
  },
  StegoShield: {
    problem: "Encryption hides what a message says. It does not hide that there is a message.",
    hard: "Making the picture carry everything needed to open it. The message is locked with AES-256, that key is locked with RSA, and both go into the lowest bits of the pixels. The result is saved as PNG, because JPEG compression would destroy it.",
    result:
      "It works across images, audio, video and text, with tests that check every byte comes back.",
    code: "https://github.com/ShivarajNKengannavar/StegoShield/blob/main/backend/stego_image.py",
  },
  "PyroGuard AI": {
    problem:
      "Knowing there is a fire somewhere in the frame is not enough. You need to see where it is and how far it has spread.",
    hard: "Seeing the big picture and the fine edges at once. A ResNet-34 network recognises fire, and a feature pyramid brings back the sharp detail from its early layers, so every pixel can be marked as fire or not.",
    result:
      "It runs on live video and feeds a dashboard with a heatmap, a map of zones and a log of detections.",
    code: "https://github.com/ShivarajNKengannavar/REAL-TIME-FIRE-DETECTION-AND-SEGMENTATION/blob/main/model.py",
  },
  ParkIt: {
    problem: "Car parks are where your signal disappears, and exactly where you need to find your car.",
    hard: "Pointing at the car without needing a map. The app works out the direction from you to the car, then subtracts the way your phone is facing, so the arrow turns as you turn. It compares altitude too, to tell you if the car is on another level.",
    result:
      "Everything is stored on the phone. It also keeps a photo of the spot, reminds you before your paid time ends and alerts you within 50 metres of the car.",
    code: "https://gitlab.com/shivarajnkengannavar/parkit/-/blob/main/src/presentation/screens/FindScreen.tsx",
  },
};

interface StoryButtonProps {
  title: string;
  /** True when the scene behind the button is light. */
  light?: boolean;
  onClick: () => void;
}

export const StoryButton = ({ title, light, onClick }: StoryButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-haspopup="dialog"
    aria-label={`How I built it: ${title}`}
    className={`h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-base transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 md:px-5 md:text-lg ${
      light
        ? "bg-[#15130c] text-white hover:bg-[#3a3524] focus-visible:outline-[#15130c]"
        : "bg-white text-[#15130c] hover:bg-white/85 focus-visible:outline-white"
    }`}
  >
    How I built it
  </button>
);

interface StoryDialogProps {
  title: string;
  color: string;
  light?: boolean;
  onClose: () => void;
}

/** Slides in over the exhibit, in the exhibit's own colour. */
export const StoryDialog = ({ title, color, light, onClose }: StoryDialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const story = stories[title];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      document.documentElement.style.overflow = overflow;
      dialog.close();
    };
  }, []);

  if (!story) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby="story-title"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none cursor-auto overflow-hidden bg-transparent p-0 backdrop:bg-black/60"
    >
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="ml-auto flex h-full w-full flex-col overflow-y-auto overscroll-contain px-6 pb-10 pt-5 md:w-[min(46rem,62vw)] md:px-12 md:pt-8"
        style={{ backgroundColor: color, color: light ? "#15130c" : "#ffffff" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 grid h-12 w-12 shrink-0 place-items-center self-end rounded-full transition-opacity hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current"
        >
          <X size={28} aria-hidden />
        </button>
        <h3 id="story-title" className="text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.92] tracking-tight">
          How I built {title}
        </h3>
        <p className="mt-6 max-w-[34em] text-lg leading-snug md:text-xl">{story.problem}</p>
        <h4 className="mt-8 text-lg md:text-xl">The hard part</h4>
        <p className="mt-2 text-[1.45rem] leading-[1.22] md:text-[1.8rem]">{story.hard}</p>
        <h4 className="mt-8 text-lg md:text-xl">Where it is now</h4>
        <p className="mt-2 max-w-[34em] text-lg leading-snug md:text-xl">{story.result}</p>
        {story.code && (
          <a
            href={story.code}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-8 inline-flex h-12 shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-full px-5 text-lg transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${
              light ? "bg-[#15130c] text-white" : "bg-white text-[#15130c]"
            }`}
          >
            <Code2 size={19} aria-hidden /> Read the hard part
          </a>
        )}
      </motion.div>
    </dialog>
  );
};
