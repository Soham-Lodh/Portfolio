import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { signaturePath } from "../signature";

// Pen centre lines in the original wordmark's coordinates. The masks control
// when ink lands, never the finished contour. A gap in the clock lifts the pen.
const strokes = [
  // S: slow into the tight left turn, then sweep back across the baseline.
  { start: 0, end: 288, speed: [0.35, 0.38], d: "M-3 4.4 C-21 12 -51.6 34 -51 51.6 Q-51 55 -48 55", clip: "s" },
  { start: 288, end: 572, speed: [0.38, 0.86], d: "M-48 55 C-28 55 15 34 16.5 68", clip: "s" },
  { start: 572, end: 810, speed: [0.86, 1.18], d: "M16.5 68 C17 81 -15 109 -48 99", clip: "s" },

  // o: close counterclockwise, curl inside and exit towards the h.
  { start: 976, end: 1210, speed: [0.45, 1], d: "M47 53.3 C39 56 23 64 24.2 77 C25 88 33 92 43 91", clip: "o" },
  { start: 1210, end: 1410, speed: [1, 0.55], d: "M43 91 C64 88 68 55 48 53.6 Q45 53.6 42 56", clip: "o" },
  { start: 1410, end: 1580, speed: [0.55, 0.55], d: "M42 56 C37 65 49 73 63 73 C70 71 76 63 80 49", clip: "exit", width: 19 },

  // Lift to the top of the ascender, pull down and double back up the stem.
  { start: 1680, end: 1900, speed: [0.7, 0.06], d: "M81.6 4 C85 37 80 58 76.8 83", clip: "stem" },
  { start: 1900, end: 2100, speed: [0.06, 0.85], d: "M76.8 83 C79 61 83 48 96 48.6 Q101 49 103 55" },
  { start: 2100, end: 2250, speed: [0.85, 0.85], d: "M103 55 C106 65 104 78 111 77 Q115 77 118 73", clip: "rise" },

  // a: climb, reverse over the entry, round the bowl and pull down again.
  { start: 2250, end: 2390, speed: [0.85, 0.08], d: "M118 73 Q134 48 141 43.5", clip: "rise" },
  { start: 2390, end: 2580, speed: [0.08, 0.95], d: "M141 43.5 C133 46 117 61 120.5 74 Q122 83 132 82", clip: "bowl" },
  { start: 2580, end: 2720, speed: [0.95, 0.08], d: "M132 82 Q146 79 141 43.5", clip: "bowl" },
  { start: 2720, end: 2930, speed: [0.08, 0.65], d: "M141 43.5 C145 54 139 74 151 72 Q165 71 167 57", clip: "join" },

  // m: pick up at the hook, retrace each downstroke, flick up at the exit.
  { start: 3000, end: 3160, speed: [0.55, 0.08], d: "M154 39.5 C170 44 172 51 173 71" },
  { start: 3160, end: 3330, speed: [0.08, 0.85], d: "M173 71 C172 54 168 47 181 32 Q188 23 195 28" },
  { start: 3330, end: 3450, speed: [0.85, 0.08], d: "M195 28 C203 31 200 51 203.5 64" },
  { start: 3450, end: 3620, speed: [0.08, 0.7], d: "M203.5 64 C202 45 198 22 215 21.7" },
  { start: 3620, end: 3830, speed: [0.7, 1.22], d: "M215 21.7 C229 21 220 83 238 49.4" },
];

// Fence off the next stroke at crossings. Adjacent masks overlap a little
// inside the ink so antialiasing cannot leave seams between strokes.
const boundaries = {
  s: "M-65 -10H22V58Q27 68 19 81V115H-65Z",
  o: "M16 41H60Q78 65 60 99H16V81Q24 69 17 58Z M31 76C32 68 44 58 51 60C60 63 55 85 39 85Q31 85 31 76Z",
  exit: "M32 44H85L82 64L69 83H32Z",
  stem: "M65 -8H94V39L85 63V95H65Z",
  rise: "M94 36H149L146 49L124 71L116 84H94Z",
  bowl: "M111 34H149V88H111Z",
  join: "M130 36H147L153 46L172 49V82H130Z",
};

function penProgress(t: number, index: number) {
  // Cubic Hermite timing. Keep momentum through smooth joins, brake at
  // reversals, and accelerate off the paper on the two finishing flicks.
  const [entry, exit] = strokes[index].speed;
  return t + t * (1 - t) * ((1 - t) * (entry - 1) + t * (1 - exit));
}

const LoadingScreen = ({ onLoadingComplete }: { onLoadingComplete: () => void }) => {
  const wrapper = useRef<HTMLDivElement>(null);
  const guides = useRef<SVGMaskElement>(null);
  const ink = useRef<SVGPathElement>(null);
  const nib = useRef<SVGGElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const intro = wrapper.current;
    const outline = ink.current;
    const tip = nib.current;
    if (!guides.current || !intro || !outline || !tip) return;

    const skip = (event: KeyboardEvent) => {
      if (event.key === "Escape") onLoadingComplete();
    };
    document.addEventListener("keydown", skip);
    const content = document.getElementById("portfolio");
    if (content) content.inert = true;
    const paths = Array.from(guides.current.querySelectorAll("path"));
    const lengths = paths.map((path) => path.getTotalLength());
    let frame = 0;
    let startTime: number | undefined;
    let current = 0;

    const finish = () => {
      tip.style.opacity = "0";
      outline.removeAttribute("mask");
      intro.classList.add("signed");
    };

    const draw = (now: number) => {
      startTime ??= now;
      const elapsed = now - startTime;
      while (current < strokes.length && elapsed >= strokes[current].end) {
        paths[current].setAttribute("opacity", "1");
        paths[current].setAttribute("stroke-dashoffset", "0");
        current++;
      }
      if (current === strokes.length) return finish();

      const { start, end } = strokes[current];
      if (elapsed < start) {
        tip.style.opacity = "0";
      } else {
        const path = paths[current];
        const distance = lengths[current] * penProgress((elapsed - start) / (end - start), current);
        const point = path.getPointAtLength(distance);
        path.setAttribute("opacity", "1");
        path.setAttribute("stroke-dashoffset", String(lengths[current] + 1 - distance));
        tip.setAttribute("transform", `translate(${point.x} ${point.y})`);
        const fadeIn = strokes[current - 1]?.end === start ? 1 : (elapsed - start) / 32;
        const fadeOut = strokes[current + 1]?.start === end ? 1 : (end - elapsed) / 32;
        tip.style.opacity = String(Math.min(1, fadeIn, fadeOut));
      }
      frame = requestAnimationFrame(draw);
    };

    if (reduced) {
      finish();
    } else {
      outline.setAttribute("mask", "url(#signature-ink)");
      paths.forEach((path, i) => {
        // Extra gap prevents a second round cap appearing at the far end.
        path.setAttribute("stroke-dasharray", `${lengths[i] + 1} ${lengths[i] + 2}`);
        path.setAttribute("stroke-dashoffset", String(lengths[i] + 1));
        path.setAttribute("opacity", "0");
      });
      frame = requestAnimationFrame(draw);
    }

    return () => {
      document.removeEventListener("keydown", skip);
      if (content) content.inert = false;
      cancelAnimationFrame(frame);
      intro.classList.remove("signed");
    };
  }, [onLoadingComplete, reduced]);

  return (
    <div
      ref={wrapper}
      onAnimationEnd={(event) => {
        if (event.animationName === "intro-dissolve") onLoadingComplete();
      }}
      className="signature-intro fixed inset-0 z-[9999] bg-obsidian flex items-center justify-center overflow-hidden"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 695 359"
        className="pen-draw aspect-[695/359] h-auto max-h-full w-full max-w-5xl md:max-w-7xl"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="nib-light">
            <stop stopColor="var(--heading)" />
            <stop offset=".38" stopColor="rgb(var(--infrared))" stopOpacity=".68" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          {Object.entries(boundaries).map(([name, d]) => (
            <clipPath key={name} id={`pen-${name}`}>
              <path d={d} clipRule="evenodd" />
            </clipPath>
          ))}
          <mask id="signature-ink" ref={guides} maskUnits="userSpaceOnUse"
            x="-70" y="-15" width="330" height="135">
            {strokes.map(({ d, clip, width = 16.5 }, i) => (
              <path key={i} d={d} fill="none" stroke="white" strokeWidth={width}
                strokeLinecap="round" strokeLinejoin="round" opacity="0"
                clipPath={clip ? `url(#pen-${clip})` : undefined} />
            ))}
          </mask>
        </defs>
        <g transform="translate(250,120)">
          <g style={{ filter: "drop-shadow(0 0 2px rgb(var(--infrared) / .32))" }}>
            <path ref={ink} mask="url(#signature-ink)" d={signaturePath}
              fill="var(--accent)" fillRule="evenodd" stroke="var(--accent)"
              strokeWidth="0.0001" strokeLinejoin="round" />
          </g>
          <g ref={nib} style={{ opacity: 0 }}>
            <circle r="10" fill="url(#nib-light)" />
            <circle r="2" fill="var(--heading)" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default LoadingScreen;
