import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { signaturePath } from "../signature";

// Each section begins where the previous one ended. The only backtracking
// is along the handwritten strokes themselves, inside the original outline.
const strokes = [
  // Sweep down the S, then return along its lower curve into the o.
  { end: 260, speed: [0.35, 0.38], d: "M-3 4.4 C-21 12 -51.6 34 -51 51.6 Q-51 55 -48 55", clip: "s" },
  { end: 513, speed: [0.38, 0.86], d: "M-48 55 C-28 55 15 34 16.5 68", clip: "s" },
  { end: 760, speed: [0.86, 0.05], d: "M16.5 68 C17 81 -15 109 -48 99", clip: "s" },
  { end: 958, speed: [0.05, 0.95], d: "M-48 99 C-15 109 6 88 20 70", clip: "s" },

  // Trace the entry up to the crown, loop counterclockwise, curl inside.
  { end: 1050, speed: [0.93, 0.06], d: "M20 70 Q32 59 47 53.3", clip: "o" },
  { end: 1240, speed: [0.06, 1], d: "M47 53.3 C39 56 23 64 24.2 77 C25 88 33 92 43 91", clip: "o" },
  { end: 1400, speed: [1, 0.6], d: "M43 91 C64 88 68 55 48 53.6 Q45 53.6 42 56", clip: "o" },
  { end: 1550, speed: [0.6, 1.08], d: "M42 56 C37 65 49 73 63 73 C70 71 76 63 80 49", clip: "exit", width: 19 },

  // Continue up the h, reverse at its tip, then retrace into the arch.
  { end: 1680, speed: [0.94, 0.04], d: "M80 49 Q85 28 81.6 4", clip: "stem" },
  { end: 1900, speed: [0.04, 0.06], d: "M81.6 4 C85 37 80 58 76.8 83", clip: "stem" },
  { end: 2100, speed: [0.06, 0.85], d: "M76.8 83 C79 61 83 48 96 48.6 Q101 49 103 55" },
  { end: 2250, speed: [0.85, 0.85], d: "M103 55 C106 65 104 78 111 77 Q115 77 118 73", clip: "rise", width: 18 },

  // Round the bowl of the a, climb the hook and turn into the first m stem.
  { end: 2390, speed: [0.85, 0.08], d: "M118 73 Q134 48 141 43.5", clip: "rise" },
  { end: 2580, speed: [0.08, 0.95], d: "M141 43.5 C133 46 117 61 120.5 74 Q122 83 132 82", clip: "bowl" },
  { end: 2720, speed: [0.95, 0.08], d: "M132 82 Q146 79 141 43.5", clip: "bowl" },
  { end: 2910, speed: [0.08, 0.82], d: "M141 43.5 C145 54 139 74 151 72 Q165 71 167 57", clip: "join" },
  { end: 3000, speed: [0.89, 0.05], d: "M167 57 Q168 44 154 39.5", clip: "hook", width: 18 },

  // Retrace the downstrokes and accelerate through the final flick.
  { end: 3160, speed: [0.05, 0.08], d: "M154 39.5 C170 44 172 51 173 71", clip: "hook", width: 18 },
  { end: 3330, speed: [0.08, 0.85], d: "M173 71 C172 54 168 47 181 32 Q188 23 195 28" },
  { end: 3450, speed: [0.85, 0.08], d: "M195 28 C203 31 200 51 203.5 64" },
  { end: 3620, speed: [0.08, 0.7], d: "M203.5 64 C202 45 198 22 215 21.7" },
  { end: 3830, speed: [0.7, 1.22], d: "M215 21.7 C229 21 220 83 238 49.4" },
];

// Fence off the next stroke at crossings. Adjacent masks overlap a little
// inside the ink so antialiasing cannot leave seams between strokes.
const boundaries = {
  s: "M-65 -10H22V58Q27 68 19 81V115H-65Z",
  o: "M16 41H60Q78 65 60 99H16V81Q24 69 17 58Z M31 76C32 68 44 58 51 60C60 63 55 85 39 85Q31 85 31 76Z",
  exit: "M32 44H85L82 64L69 83H32Z",
  stem: "M65 -8H94V39L85 63V95H65Z",
  rise: "M94 36H149L145 46L132 56L124 71L116 84H94Z",
  bowl: "M111 34H149V88H111Z",
  join: "M130 36H147L153 46L172 49V82H130Z",
  hook: "M148 30H185V82H148Z",
};

function penProgress(t: number, index: number) {
  // Cubic Hermite timing. Keep momentum through smooth joins, brake at
  // reversals, and accelerate through the final flick.
  const [entry, exit] = strokes[index].speed;
  return t + t * (1 - t) * ((1 - t) * (entry - 1) + t * (1 - exit));
}

// A growing dash on a Bézier can retessellate the part already painted,
// making pixels flicker behind the nib. Sample the guide once so old edges
// stay fixed. The visible wordmark remains the original smooth SVG path.
function prepareGuide(path: SVGPathElement, index: number) {
  path.setAttribute("d", strokes[index].d);
  const length = path.getTotalLength();
  const points = Array.from({ length: Math.ceil(length / 2) + 1 }, (_, i) => {
    const { x, y } = path.getPointAtLength(Math.min(length, i * 2));
    return `${x} ${y}`;
  });
  path.setAttribute("d", "M" + points.join("L"));
  return path.getTotalLength();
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
    const lengths: number[] = [];
    let frame = 0;
    let startTime: number | undefined;
    let current = 0;
    let shownTip = "";
    let tipOpacity = "";

    // Sample a stroke's guide only when the pen reaches it, so startup does not
    // measure every path at once.
    const prepare = (index: number) => {
      if (lengths[index]) return lengths[index];
      const path = paths[index];
      const length = prepareGuide(path, index);
      lengths[index] = length;
      // Extra gap prevents a second round cap appearing at the far end.
      path.setAttribute("stroke-dasharray", `${length + 1} ${length + 2}`);
      path.setAttribute("stroke-dashoffset", String(length + 1));
      path.setAttribute("opacity", "1");
      return length;
    };

    const finish = () => {
      tip.style.opacity = "0";
      outline.removeAttribute("mask");
      intro.classList.add("signed");
    };

    const draw = (now: number) => {
      startTime ??= now;
      const elapsed = now - startTime;
      while (current < strokes.length && elapsed >= strokes[current].end) {
        const done = paths[current];
        done.setAttribute("opacity", "1");
        if (lengths[current]) done.setAttribute("stroke-dashoffset", "0");
        current++;
      }
      if (current === strokes.length) return finish();

      const start = strokes[current - 1]?.end ?? 0;
      const phase = (elapsed - start) / (strokes[current].end - start);
      const path = paths[current];
      const distance = prepare(current) * penProgress(phase, current);
      const point = path.getPointAtLength(distance);
      path.setAttribute("stroke-dashoffset", String(lengths[current] + 1 - distance));
      // Attribute writes trigger style work, so only touch the nib when it moves.
      const at = `translate(${point.x} ${point.y})`;
      if (at !== shownTip) {
        shownTip = at;
        tip.setAttribute("transform", at);
      }
      const remaining = strokes[strokes.length - 1].end - elapsed;
      const opacity = String(Math.min(1, elapsed / 32, remaining / 40));
      if (opacity !== tipOpacity) {
        tipOpacity = opacity;
        tip.style.opacity = opacity;
      }
      frame = requestAnimationFrame(draw);
    };

    if (reduced) {
      finish();
    } else {
      outline.setAttribute("mask", "url(#signature-ink)");
      paths.forEach((path) => path.setAttribute("opacity", "0"));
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
              fill="var(--accent)" fillRule="evenodd" />
          </g>
          <g ref={nib} data-nib="" style={{ opacity: 0 }}>
            <circle r="10" fill="url(#nib-light)" />
            <circle r="2" fill="var(--heading)" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default LoadingScreen;
