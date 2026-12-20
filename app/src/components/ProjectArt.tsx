import { useId } from "react";

// Illustrations are keyed by subject so filtering or reordering keeps them stable.
function Illustration({ title }: { title: string }) {
  const lines = Array.from({ length: 13 }, (_, i) => i - 6);
  if (/prescripto/i.test(title)) {
    return (
      <>
        {lines.map((i) => (
          <path
            key={i}
            opacity={0.42 - Math.abs(i) * 0.05}
            transform={`translate(0 ${i * 3}) scale(1 ${1 - Math.abs(i) * 0.08})`}
            d="M-170 0 H-98 Q-87 0 -82 -10 T-67 0 H-40 L-28 12 -12 -51 4 40 18 -9 27 0 H53 Q61 0 70 -12 T91 0 H170"
          />
        ))}
        <path
          className="signal"
          d="M-170 0 H-98 Q-87 0 -82 -10 T-67 0 H-40 L-28 12 -12 -51 4 40 18 -9 27 0 H53 Q61 0 70 -12 T91 0 H170"
        />
      </>
    );
  }
  if (/eonet|earth/i.test(title)) {
    return (
      <g transform="rotate(16)">
        <circle r="53" />
        {lines.map((i) => (
          <ellipse key={i} rx={Math.abs(i * 8.5)} ry="53" opacity=".38" />
        ))}
        {lines.map((i) => (
          <ellipse
            key={i}
            cy={i * 8}
            rx={Math.sqrt(53 ** 2 - (i * 8) ** 2)}
            ry="6"
            opacity=".54"
          />
        ))}
        <ellipse className="signal" rx="108" ry="21" transform="rotate(-36)" />
        <circle cx="70" cy="-29" r="3" fill="white" />
      </g>
    );
  }
  if (/core work/i.test(title)) {
    return (
      <g>
        {[-1, 0, 1].map((i) => (
          <g key={i} transform={`translate(0 ${-i * 22})`}>
            <path d="M-71 0 0 -30 71 0 0 30Z" fill="#0a1837" fillOpacity=".8" />
            {lines.map((j) => (
              <path
                key={j}
                d={`M${-35 + j * 5} ${-15 - j * 2.1}l70 30`}
                opacity=".5"
              />
            ))}
            <path className="signal" d="M-71 0 0 30 71 0" />
          </g>
        ))}
      </g>
    );
  }
  if (/ranking|modelbench/i.test(title)) {
    const heights = /ranking/i.test(title)
      ? [28, 46, 64, 88, 64, 46, 28]
      : [38, 60, 42, 74, 61, 80, 95];
    return (
      <>
        {heights.map((height, i) => (
          <g key={i} transform={`translate(${(i - 3) * 26} 45)`}>
            <rect
              x="-8"
              y={-height}
              width="16"
              height={height}
              fill="currentColor"
              fillOpacity=".08"
            />
            <path className="signal" d={`M-8 ${-height}h16`} />
            <path
              d={`M0 0v${-height}`}
              strokeWidth="12"
              strokeDasharray="1 4"
              opacity=".45"
            />
          </g>
        ))}
      </>
    );
  }
  if (/civic/i.test(title)) {
    return (
      <>
        {lines.map((i) => (
          <circle
            key={i}
            r={57 + i * 7}
            transform="scale(1 .52)"
            opacity=".6"
          />
        ))}
        <path
          className="signal"
          d="M0 6Q-51 -48 0 -54Q51 -48 0 6Z"
          fill="#0a1837"
        />
        <circle cy="-30" r="9" fill="currentColor" />
      </>
    );
  }
  if (/sync/i.test(title)) {
    return (
      <>
        {lines.map((i) => (
          <path
            key={i}
            d={`M-140 ${i * 4} Q-70 ${-86 + i * 3} 0 0 T140 ${i * 4}`}
            transform={`scale(1 ${i % 2 ? -1 : 1})`}
            opacity=".8"
          />
        ))}
      </>
    );
  }
  if (/lens/i.test(title)) {
    return (
      <>
        {lines.map((i) => (
          <ellipse
            key={i}
            rx="68"
            ry={22 + i}
            transform={`rotate(${i * (/risk/i.test(title) ? 12 : 28)})`}
            opacity=".7"
          />
        ))}
        <circle r="11" fill="currentColor" fillOpacity=".25" />
        <circle className="signal" r="42" />
      </>
    );
  }
  return (
    <>
      {lines.map((i) => (
        <path
          key={i}
          opacity={0.8 - Math.abs(i) * 0.08}
          d={`M-190 ${i * 1.5} C-98 ${-55 + i * 8} -88 ${88 + i * 6} -10 ${i * 4} S75 ${35 + i * 6} 190 ${-6 * i}`}
        />
      ))}
      <path className="signal" d="M-190 0 C-98 -55 -88 88 -10 0 S75 35 190 0" />
    </>
  );
}

export default function ProjectArt({ title }: { title: string }) {
  const id = useId();
  return (
    <svg viewBox="-190 -65 380 130" aria-hidden="true" className="project-art">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#00a8cc" />
          <stop offset=".47" stopColor="#acfbff" />
          <stop offset="1" stopColor="#00d9ff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeLinejoin="round">
        <Illustration title={title} />
      </g>
    </svg>
  );
}
