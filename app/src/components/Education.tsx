import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, GraduationCap, School } from "lucide-react";
import SpotlightCard from "./SpotlightCard";

export interface EducationItem {
  institution: string;
  degree: string;
  year: string;
  cgpa?: number;
  percentage?: number;
}

const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const ScoreRing = ({
  value,
  id,
  score,
  unit,
}: {
  value: number;
  id: string;
  score: string;
  unit: string;
}) => {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, value));

  return (
    <div
      className="relative grid h-36 w-36 shrink-0 place-items-center"
      role="img"
      aria-label={`${score} ${unit}`}
    >
      <svg viewBox="0 0 68 68" className="h-full w-full -rotate-90">
        <circle
          cx="34"
          cy="34"
          r="31"
          fill="none"
          stroke="var(--secondary)"
          opacity=".42"
          strokeWidth="2"
          pathLength="100"
          strokeDasharray=".22 1.78"
        />
        <circle
          cx="34"
          cy="34"
          r={RING_RADIUS}
          fill="none"
          stroke="oklch(var(--silver) / .16)"
          strokeWidth="2"
        />
        <motion.circle
          cx="34"
          cy="34"
          r={RING_RADIUS}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          initial={reduced ? false : { strokeDashoffset: RING_CIRCUMFERENCE }}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - clamped)}
          whileInView={{
            strokeDashoffset: RING_CIRCUMFERENCE * (1 - clamped),
          }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: reduced ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--secondary)" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-center">
        <strong className="block text-[24px] leading-tight tracking-tight text-pearl">
          {score}
        </strong>
        <span className="text-xs font-semibold uppercase tracking-widest text-accent">
          {unit}
        </span>
      </span>
    </div>
  );
};

// ============= EDUCATION SECTION =============
const Education = ({ items }: { items: EducationItem[] }) => {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!grid.current) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.06 });
    grid.current.querySelectorAll(".academic").forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="education"
      className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-32"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent"
      >
        // ACADEMICS
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mb-4 text-4xl font-bold text-pearl md:text-5xl"
      >
        Education
      </motion.h2>

      <p className="mb-12 max-w-2xl text-sm leading-relaxed text-silver md:text-base">
        The academic foundation behind the engineering.
      </p>

      <div ref={grid} className="grid gap-5 md:grid-cols-3">
        {items.map((education, index) => {
          const hasCgpa = typeof education.cgpa === "number";
          const score = hasCgpa
            ? (education.cgpa as number) / 10
            : (education.percentage ?? 0) / 100;

          const Icon = hasCgpa
            ? GraduationCap
            : index === 1
              ? School
              : BookOpen;

          return (
            <SpotlightCard
              key={education.institution}
              className="academic flex h-full flex-col items-center rounded-2xl p-5 text-center lg:p-7"
            >
              <div className="mb-4 flex w-full items-center justify-between text-accent">
                <Icon size={24} strokeWidth={2.2} aria-hidden="true" />
                <span className="font-mono text-sm tracking-wider text-silver">
                  {education.year}
                </span>
              </div>
              <ScoreRing
                value={score}
                id={`education-ring-${index}`}
                score={
                  hasCgpa ? String(education.cgpa) : `${education.percentage}%`
                }
                unit={hasCgpa ? "CGPA / 10" : "Score"}
              />
              <h3 className="mt-5 text-[19px] font-bold leading-tight">
                {education.institution}
              </h3>
              <p className="mt-2 max-w-[32ch] text-base leading-relaxed text-silver">
                {education.degree}
              </p>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
};

export default Education;
