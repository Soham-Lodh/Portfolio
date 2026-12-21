import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { signaturePath } from "../signature";

// Guide strokes reveal the original silhouette. Turns are fractions of the
// distance along each stroke where a pen slows down to change direction.
const strokes = [
  {
    // Capital S
    d: "M-4 4.7 C-27 15.9 -51.6 37 -51 51 C-50.5 66 15.5 28 16.3 68 C16.6 80 0 92.2 -12.5 97.4 Q-28 103 -47.6 98.8",
    clip: "url(#initial-s)",
    width: 18,
    start: 0,
    end: 1500,
    turns: [0, 0.3, 0.65, 1],
  },
  {
    // Keep the o open until the return stroke crosses it.
    d: "M41 55 C31 60 23.5 68 24 77 C24.7 99 55 94.5 60.3 75 C64.8 59 55.7 49.6 42.5 55",
    clip: "url(#o-loop)",
    width: 17,
    start: 1700,
    end: 2450,
    turns: [0, 0.5, 1],
  },
  {
    // Continue directly from the o through the h and a.
    d: "M42.5 55 C36.2 58.5 43 75 61 73.4 C80 71.7 84.7 34 82 5.3 C84.8 35 79.6 63 77.2 83 C78.5 62 84 49 96 49 C110 49 100 78.5 111.5 77 C118.5 76 124 50 140.8 43.8 C145.3 62.5 146 81.8 131.8 82.1 C114.1 82.6 117.2 53.8 140.8 43.8 C142.7 52.5 141.5 70.6 148.5 71.6 C157 73.2 166.7 64 167.2 53.5",
    clip: "url(#before-m)",
    width: 16.8,
    start: 2450,
    end: 5400,
    turns: [0, 0.234, 0.4, 0.493, 0.568, 0.664, 0.76, 0.874, 1],
  },
  {
    // Final m and exit stroke
    d: "M153.7 39.6 C171 41.5 172.2 53.9 173 71.2 C172.7 54 170.7 44 181.5 31.3 C199 14 201.7 40 203 63.4 C202.2 47.2 197.8 23.1 215.2 21.6 C230 20.4 218.5 80.2 237.4 49.8",
    width: 18,
    start: 5550,
    end: 7000,
    turns: [0, 0.174, 0.38, 0.571, 0.774, 0.93, 1],
  },
];

const finishDuration = 3000;
const glow = (radius: number, alpha: number) =>
  `drop-shadow(0 0 ${radius}px oklch(var(--periwinkle) / ${alpha}))`;

function penProgress(time: number, turns: number[]) {
  const i = turns.findIndex((turn) => turn > time);
  if (i < 1) return time;
  const span = turns[i] - turns[i - 1];
  const phase = ((time - turns[i - 1]) / span) * 2 * Math.PI;
  return time - (0.58 * Math.sin(phase) * span) / (2 * Math.PI);
}

const LoadingScreen = ({ onLoadingComplete }: { onLoadingComplete: () => void }) => {
  const wrapper = useRef<HTMLDivElement>(null);
  const guides = useRef<SVGMaskElement>(null);
  const ink = useRef<SVGPathElement>(null);
  const nib = useRef<SVGGElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const skip = (event: KeyboardEvent) => {
      if (event.key === "Escape") onLoadingComplete();
    };
    const outline = ink.current;
    const signature = outline?.parentElement;
    const tip = nib.current;
    if (!guides.current || !outline || !signature || !tip) return;

    document.addEventListener("keydown", skip);
    const content = document.getElementById("portfolio");
    if (content) content.inert = true;
    const paths = Array.from(guides.current.querySelectorAll("path"));
    const lengths = paths.map((path) => path.getTotalLength());
    let frame = 0;
    let startTime: number | undefined;
    let current = 0;
    let fade: Animation | undefined;
    let pulse: Animation | undefined;
    let timer: number;

    // One clock drives both the mask and the light, including the pen lifts.
    const draw = (now: number) => {
      startTime ??= now;
      const elapsed = now - startTime;
      while (current < strokes.length && elapsed >= strokes[current].end) {
        paths[current].setAttribute("opacity", "1");
        paths[current].setAttribute("stroke-dashoffset", "0");
        current++;
      }

      if (current === strokes.length) {
        tip.style.opacity = "0";
        outline.removeAttribute("mask");
        // Vary the three glints within separate windows so they never bunch up.
        const resting = glow(3, 0.45);
        const glints: Keyframe[] = [{ offset: 0, filter: resting }];
        for (const center of [0.14, 0.42, 0.72]) {
          const peak = center + (Math.random() - 0.5) * 0.1;
          glints.push(
            { offset: peak - 0.08, filter: resting, easing: "ease-in-out" },
            { offset: peak, filter: glow(7 + Math.random() * 5, 0.95), easing: "ease-out" },
            { offset: peak + 0.11, filter: resting },
          );
        }
        pulse = signature.animate(glints, { duration: finishDuration });
        // The dissolve fits inside the final hold.
        fade = wrapper.current?.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { delay: finishDuration - 350, duration: 350, fill: "forwards", easing: "ease-in" },
        );
        timer = window.setTimeout(onLoadingComplete, finishDuration);
        return;
      }

      const { start, end, turns } = strokes[current];
      if (elapsed < start) {
        tip.style.opacity = "0";
      } else {
        const path = paths[current];
        const distance = lengths[current] * penProgress((elapsed - start) / (end - start), turns);
        const point = path.getPointAtLength(distance);
        path.setAttribute("opacity", "1");
        path.setAttribute("stroke-dashoffset", String(lengths[current] - distance));
        tip.setAttribute("transform", `translate(${point.x} ${point.y})`);
        const fadeIn = strokes[current - 1]?.end === start ? 1 : (elapsed - start) / 32;
        const fadeOut = strokes[current + 1]?.start === end ? 1 : (end - elapsed) / 32;
        tip.style.opacity = String(Math.min(1, fadeIn, fadeOut));
      }
      frame = requestAnimationFrame(draw);
    };

    if (reduced) {
      outline.removeAttribute("mask");
      timer = window.setTimeout(onLoadingComplete, 650);
    } else {
      outline.setAttribute("mask", "url(#signature-ink)");
      paths.forEach((path, i) => {
        path.setAttribute("stroke-dasharray", String(lengths[i]));
        path.setAttribute("stroke-dashoffset", String(lengths[i]));
        path.setAttribute("opacity", "0");
      });
      frame = requestAnimationFrame(draw);
    }

    return () => {
      document.removeEventListener("keydown", skip);
      if (content) content.inert = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      pulse?.cancel();
      fade?.cancel();
    };
  }, [onLoadingComplete, reduced]);

  return (
    <div
      ref={wrapper}
      className="signature-intro fixed inset-0 z-[9999] bg-obsidian flex items-center justify-center overflow-hidden"
    >
      <button
        type="button"
        className="absolute bottom-6 right-6 z-10 min-h-11 rounded-full border border-silver/20 bg-graphite/60 px-5 text-sm text-silver transition-colors hover:border-accent/50 hover:text-pearl"
        onClick={onLoadingComplete}
      >
        Skip intro
      </button>
      <svg
        aria-hidden="true"
        viewBox="0 0 695 359"
        className="w-full h-full max-w-5xl md:max-w-7xl pen-draw"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="nib-light">
            <stop stopColor="white" />
            <stop offset="0.18" stopColor="var(--heading)" stopOpacity="0.96" />
            <stop offset="0.42" stopColor="var(--secondary)" stopOpacity="0.62" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          {/* Separate touching strokes until the pen reaches each join. */}
          <clipPath id="initial-s">
            <path d="M-70 -15H35V46H12C29.5 63 27.5 75 10 92H30V120H-70Z" />
          </clipPath>
          <clipPath id="o-loop">
            <path
              clipRule="evenodd"
              d="M10 42H60C73 65 67 86 53 100H10Z M31 76C32 69 44 59 51 61C60 63 53 83 39 85C32 85 31 81 31 76Z"
            />
          </clipPath>
          <clipPath id="before-m">
            <path d="M-70 -15H147.4V41L149 45L160 49Q170 40 176 55L183 80V120H-70Z" />
          </clipPath>
          <mask
            id="signature-ink"
            ref={guides}
            maskUnits="userSpaceOnUse"
            x="-70" y="-15" width="330" height="135"
          >
            {strokes.map(({ d, clip, width }, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="white"
                strokeWidth={width}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
                clipPath={clip}
              />
            ))}
          </mask>
        </defs>
        <g transform="translate(250,120)">
          <g style={{ filter: glow(3, 0.45) }}>
            <path
              ref={ink}
              mask="url(#signature-ink)"
              d={signaturePath}
              fill="var(--accent)"
              fillRule="evenodd"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
          <g ref={nib} opacity="0">
            <circle r="21" fill="url(#nib-light)" opacity="0.6" />
            <circle r="11" fill="url(#nib-light)" />
            <circle r="2.6" fill="white" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default LoadingScreen;
