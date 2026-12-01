import { motion } from "motion/react";
import { GraduationCap } from "lucide-react";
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

const ScoreRing = ({ value, id }: { value: number; id: string }) => {
  const clamped = Math.max(0, Math.min(1, value));

  return (
    <div
      className="relative grid h-[68px] w-[68px] shrink-0 place-items-center"
      role="img"
      aria-label={`${Math.round(clamped * 100)} percent score`}
    >
      <svg viewBox="0 0 68 68" className="h-full w-full -rotate-90">
        <circle
          cx="34"
          cy="34"
          r={RING_RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="4"
        />
        <motion.circle
          cx="34"
          cy="34"
          r={RING_RADIUS}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
          whileInView={{
            strokeDashoffset: RING_CIRCUMFERENCE * (1 - clamped),
          }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7bf1ff" />
            <stop offset="100%" stopColor="#00a8cc" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-[11px] font-semibold text-text-lightest">
        {Math.round(clamped * 100)}%
      </span>
    </div>
  );
};

// ============= EDUCATION SECTION =============
const Education = ({ items }: { items: EducationItem[] }) => {
  return (
    <section
      id="education"
      className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-32"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent-red"
      >
        // ACADEMICS
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mb-4 text-4xl font-bold text-text-lightest md:text-5xl"
      >
        Education
      </motion.h2>

      <p className="mb-12 max-w-2xl text-sm leading-relaxed text-text-light md:text-base">
        The academic foundation behind the engineering.
      </p>

      <div className="grid gap-5 md:grid-cols-3">
        {items.map((education, index) => {
          const hasCgpa = typeof education.cgpa === "number";
          const score = hasCgpa
            ? (education.cgpa as number) / 10
            : (education.percentage ?? 0) / 100;

          return (
            <SpotlightCard
              key={education.institution}
              className="flex h-full flex-col rounded-2xl p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="grid h-11 w-11 place-items-center rounded-xl border border-accent-red/25 bg-accent-red/10 text-accent-red"
                  aria-hidden="true"
                >
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-light/70">
                  {education.year}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold leading-snug text-text-lightest">
                {education.institution}
              </h3>
              <p className="mt-1 text-sm text-text-light">{education.degree}</p>

              <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                <div>
                  <p className="text-3xl font-bold leading-none text-text-lightest">
                    {hasCgpa ? education.cgpa : education.percentage}
                    <span className="ml-1 text-sm font-medium text-text-light/50">
                      {hasCgpa ? "/10" : "%"}
                    </span>
                  </p>
                  <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-text-light/45">
                    {hasCgpa ? "CGPA" : "Percentage"}
                  </p>
                </div>

                <ScoreRing value={score} id={`education-ring-${index}`} />
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
};

export default Education;
