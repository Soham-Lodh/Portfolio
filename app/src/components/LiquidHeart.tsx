import { useId } from "react";

const heart =
  "M12 21C10 19 2 14.1 2 7.8A5.6 5.6 0 0 1 12 4.4 5.6 5.6 0 0 1 22 7.8C22 14.1 14 19 12 21Z";

export default function LiquidHeart({
  saved,
  title,
  onToggle,
}: {
  saved: boolean;
  title: string;
  onToggle: () => void;
}) {
  const id = useId();
  return (
    <button
      className="liquid-heart"
      type="button"
      aria-pressed={saved}
      title={saved ? "Remove from saved" : "Save in this browser"}
      aria-label={"Save " + title}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" width="23" height="23">
        <defs>
          <clipPath id={id}>
            <path d={heart} />
          </clipPath>
          <linearGradient id={id + "fill"} x2="0" y2="1">
            <stop stopColor="#ffb5d8" />
            <stop offset="1" stopColor="#ff396d" />
          </linearGradient>
        </defs>
        <path d={heart} fill="#fff" fillOpacity=".1" />
        <g clipPath={`url(#${id})`}>
          <g className="level">
            <path
              className="wave"
              d="M-24 4 Q-18 -1 -12 4 T0 4 T12 4 T24 4 T36 4 T48 4V36H-24Z"
              fill={`url(#${id}fill)`}
            />
            <circle cx="15" cy="11" r="1" fill="white" opacity=".6" />
          </g>
        </g>
        <path d={heart} fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M5.3 8Q5.7 5.5 8 5.5"
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
