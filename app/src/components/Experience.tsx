import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { motion } from "motion/react";
import { Briefcase, MapPin } from "lucide-react";
import SpotlightCard from "./SpotlightCard";

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
  tech: string[];
}

/**
 * Glowing dot that rides the rail at the vertical centre of the screen and
 * eases towards it on every frame. The loop only runs while the section is on
 * screen and writes a single transform.
 */
const TimelineDot = ({ trackRef }: { trackRef: RefObject<HTMLDivElement | null> }) => {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const dot = dotRef.current;
    if (!track || !dot) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let y = 0;

    const place = (value: number) => {
      dot.style.transform = `translate(-50%, ${(value - 6).toFixed(1)}px)`;
    };

    const animate = () => {
      frame = 0;
      if (!visible) return;

      const rect = track.getBoundingClientRect();
      const target = Math.max(
        0,
        Math.min(window.innerHeight * 0.5 - rect.top, rect.height),
      );

      if (reduce.matches) {
        y = target;
        place(y);
        return;
      }

      y += (target - y) * 0.15;
      if (Math.abs(target - y) < 0.5) y = target;
      place(y);
      if (y !== target) frame = requestAnimationFrame(animate);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) schedule();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(track);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [trackRef]);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-0 z-10 hidden h-3 w-3 rounded-full bg-accent-red will-change-transform md:block"
      style={{
        transform: "translate(-50%, 0)",
        boxShadow:
          "0 0 0 4px rgba(245,89,81,0.15), 0 0 20px rgba(245,89,81,0.7), 0 0 40px rgba(245,89,81,0.3)",
      }}
    />
  );
};

/**
 * Vertical timeline with a rail that fills as the section scrolls past.
 * The progress write happens in a single rAF frame and only touches one
 * transform, gated by an IntersectionObserver.
 */
const Experience = ({ items }: { items: ExperienceItem[] }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const fill = fillRef.current;
    if (!track || !fill) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fill.style.transform = "scaleY(1)";
      return;
    }

    let frame = 0;
    let visible = false;

    const update = () => {
      frame = 0;
      if (!visible) return;
      const rect = track.getBoundingClientRect();
      const startLine = window.innerHeight * 0.8;
      const progress = Math.min(
        1,
        Math.max(0, (startLine - rect.top) / (rect.height * 0.85)),
      );
      fill.style.transform = `scaleY(${progress.toFixed(3)})`;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) schedule();
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(track);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      id="experience"
      className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-32"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent-red"
      >
        // WHERE I'VE WORKED
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mb-4 text-4xl font-bold text-text-lightest md:text-5xl"
      >
        Experience
      </motion.h2>

      <p className="mb-14 max-w-2xl text-sm leading-relaxed text-text-light md:text-base">
        Building products with teams that ship — from open-source programs to
        full-stack platforms.
      </p>

      <div ref={trackRef} className="relative mt-4">
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-[13px] top-2 w-px bg-white/10 md:left-1/2 md:-translate-x-1/2"
        />
        <div
          ref={fillRef}
          aria-hidden="true"
          className="absolute bottom-2 left-[13px] top-2 w-px origin-top bg-gradient-to-b from-accent-red via-accent-red/70 to-accent-red/10 md:left-1/2 md:-translate-x-1/2"
          style={{ transform: "scaleY(0)" }}
        />

        <TimelineDot trackRef={trackRef} />

        <div className="space-y-8 md:space-y-12">
          {items.map((experience, index) => {
            const isCurrent = /present/i.test(experience.period);
            const onRight = index % 2 === 1;

            return (
              <div
                key={`${experience.company}-${experience.period}`}
                className="relative pl-10 md:grid md:grid-cols-2 md:gap-16 md:pl-0"
              >
                <div className={onRight ? "md:col-start-2" : ""}>
                  <SpotlightCard className="rounded-2xl p-6 md:p-7">
                    <div className="flex items-start gap-4">
                      <div
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-accent-red/25 bg-accent-red/10 text-accent-red"
                        aria-hidden="true"
                      >
                        <Briefcase className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-lg font-bold leading-snug text-text-lightest md:text-xl">
                            {experience.role}
                          </h3>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-red/25 bg-accent-red/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-red">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-red opacity-70" />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent-red" />
                              </span>
                              Current
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-semibold text-accent-red">
                          {experience.company}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-light/60">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" aria-hidden="true" />
                            {experience.location}
                          </span>
                          <span
                            className="h-1 w-1 rounded-full bg-text-light/30"
                            aria-hidden="true"
                          />
                          <span>{experience.period}</span>
                        </div>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2.5">
                      {experience.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex gap-3 text-sm leading-relaxed text-text-light"
                        >
                          <span
                            className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-accent-red/70"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {experience.tech.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-text-light"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Experience;
