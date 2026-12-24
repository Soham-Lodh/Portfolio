import type { Project } from "../api";

// Assign the plate before filtering so a project keeps its jacket in search.
export type ShelfProject = Project & { plate: number };

const dark = "var(--raised)";
const iron = "rgb(var(--charcoal))";
const light = "var(--accent)";
const foil = "var(--secondary)";
const ash = "var(--body)";
const signal = "rgb(var(--infrared))";
const width = 300;
const height = 108;

// Repeated, fine lines suggest copperplate illustrations. All coordinates are
// local to the jacket so the shelf and the lifted copy can coexist without IDs.
const ticks = Array.from({ length: 60 }, (_, i) => {
  const a = i * Math.PI / 30;
  const point = (r: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  return i % 5 ? `M${point(42)}L${point(44)}` : `M${point(40)}L${point(46)}`;
}).join("");
const stars = Array.from({ length: 56 }, (_, i) =>
  `M${(i * 89) % width} ${(i * i * 7 + i * 13 + 3) % height}h.1`
).join("");
const plates = [
  {
    name: "Ring system", paper: dark, ink: light,
    art: <g transform="translate(150 54) rotate(-17)">
      <circle r="38" fill={dark} />
      <path d="M0 -38A38 38 0 0 1 0 38C36 24 36 -24 0 -38" fill="currentColor" />
      {[66, 71, 73, 75, 87, 89, 96].map(r =>
        <path key={r} d={`M-37 -11 C${-r*1.3} -11 ${-r*1.65} 13 0 13 S${r*1.3} -11 37 -11`} />)}
      <circle cx="105" cy="4" r="3" fill={signal} stroke="none" />
    </g>,
  },
  {
    name: "Binary orbit", paper: foil, ink: dark,
    art: <g transform="translate(150 54) rotate(14)">
      {[1, -1].map(side => <g key={side} transform={`scale(${side})`}>
        <ellipse rx="58" ry="24" cx="31" strokeDasharray="3 3" />
        <circle cx="48" r="19" fill="currentColor" />
        <circle cx="48" r="24" /><circle cx="48" r="27" opacity=".5" />
      </g>)}
      <path d="M-5 0H5M0 -5V5" stroke={signal} strokeWidth="2" />
    </g>,
  },
  {
    name: "Earth observation", paper: iron, ink: light,
    art: <g transform="translate(150 54) rotate(22)">
      <circle r="40" />
      {[11, 22, 31, 37].map(r => <ellipse key={r} rx={r} ry="40" />)}
      {[-30,-20,-10,0,10,20,30].map(y => {
        const x = Math.sqrt(1600 - y*y);
        return <path key={y} d={`M${-x} ${y} q${x} 10 ${2*x} 0`} />;
      })}
      <ellipse rx="98" ry="17" transform="rotate(-40)" />
      <circle cx="72" cy="-63" r="4" fill={signal} stroke="none" />
    </g>,
  },
  {
    name: "Solar eclipse", paper: "var(--surface)", ink: light,
    art: <g transform="translate(150 54)">
      <path d={ticks} /><circle r="33" /><circle r="35" opacity=".45" />
      <path d="M-119 0H-33M33 0H119M-54 0l20 -3 3 -21 3 21 20 3 -20 3 -3 21 -3 -21Z" fill="currentColor" />
      <circle cx="-32" r="4" fill={signal} stroke="none" />
    </g>,
  },
  {
    name: "Gravity assist", paper: light, ink: dark,
    art: <g transform="translate(150 54)">
      <circle r="21" fill="currentColor" /><circle r="26" strokeDasharray="2 3" />
      {[0, 4, 8, 12, 16].map(i => <path key={i} transform={`translate(0 ${i})`}
        d="M-148 8C-70 9 -34 -37 0 -37S54 20 148 -21" />)}
      <path d="M-12 -32L10 -39 -6 -44Z" fill={signal} stroke="none" />
    </g>,
  },
  {
    name: "Accretion disc", paper: dark, ink: foil,
    art: <g transform="translate(150 54) rotate(-8)">
      {[29,31,34,38,43].map(r => <path key={r}
        d={`M-132 0C-20 0 ${-r*1.4} ${-r} 0 ${-r}S20 0 132 0`} />)}
      {[1,4,8,15,25,31].map(r => <ellipse key={r} rx={135-r*3} ry={r} transform={`translate(0 ${r*.48}) scale(1 .6)`} />)}
      <path stroke={signal} strokeWidth="2" d="M-96 0H96" />
    </g>,
  },
  {
    name: "Pulsar", paper: ash, ink: "var(--background)",
    art: <g transform="translate(150 54)">
      {[1,-1].map(side => <g key={side} transform={`scale(${side} 1)`}>
        {[12,20,30,42,56,72].map(x =>
          <ellipse key={x} cx={x} rx={x} ry={Math.sqrt(x)*5} />)}
      </g>)}
      <path d="M-12 -52L6 0L12 52L-6 0Z" fill="currentColor" />
      <circle r="10" fill="currentColor" />
    </g>,
  },
  {
    name: "Star chart", paper: iron, ink: light,
    art: <g>
      <path d="M28 81L79 40L118 68L158 37L213 61L266 23M118 68L182 88L213 61M79 40L128 12L158 37" />
      {[[28,81],[79,40],[118,68],[213,61],[266,23],[182,88],[128,12]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />)}
      <circle cx="158" cy="37" r="5" fill={signal} stroke="none" />
      <circle cx="158" cy="37" r="22" strokeDasharray="2 3" />
    </g>,
  },
  {
    name: "Orbital resonance", paper: foil, ink: dark,
    art: <g transform="translate(150 54)">
      {Array.from({length: 16}, (_, i) =>
        <ellipse key={i} rx="83" ry="19" transform={`rotate(${i*22.5})`} />)}
      <circle r="9" fill="currentColor" />
    </g>,
  },
  {
    name: "Deep field", paper: "var(--surface)", ink: light,
    art: <g transform="translate(150 54)">
      {Array.from({length: 14}, (_, i) =>
        <ellipse key={i} rx={11+i*i*.82} ry={9+i*i*.35} cx={i*2} transform={`rotate(${i*3})`} />)}
      <path d="M-135 0H-10M11 0H135" strokeDasharray="3 4" />
      <circle r="3" fill={signal} stroke="none" />
    </g>,
  },
];

export function binding(index: number) {
  return plates[index % plates.length];
}

export function BookPlate({ index }: { index: number }) {
  const plate = binding(index);
  return (
    <svg className="book-engraving" viewBox={`0 0 ${width} ${height}`}
      data-plate={plate.name} aria-hidden="true">
      <path d={stars} stroke="currentColor" strokeLinecap="round" strokeWidth="1.3" opacity=".48" />
      <g fill="none" stroke="currentColor" strokeWidth=".95">{plate.art}</g>
    </svg>
  );
}
