import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { motion } from "motion/react";
import SpotlightCard from "./SpotlightCard";
import type { ExperienceItem } from "../data/portfolio";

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
      className="pointer-events-none absolute left-[13px] lg:left-1/2 top-0 z-10 hidden h-3 w-3 rounded-full bg-accent will-change-transform md:block"
      style={{
        transform: "translate(-50%, 0)",
        boxShadow:
          "0 0 0 4px oklch(var(--periwinkle) / .15), 0 0 18px oklch(var(--lavender) / .5)",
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
        className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent"
      >
        // WHERE I'VE WORKED
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mb-4 text-4xl font-bold text-pearl md:text-5xl"
      >
        Experience
      </motion.h2>

      <p className="mb-14 max-w-2xl text-sm leading-relaxed text-silver md:text-base">
        Building products with teams that ship — from open-source programs to
        full-stack platforms.
      </p>

      <div ref={trackRef} className="relative mt-4">
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-[13px] top-2 w-px bg-silver/15 lg:left-1/2 lg:-translate-x-1/2"
        />
        <div
          ref={fillRef}
          aria-hidden="true"
          className="absolute bottom-2 left-[13px] top-2 w-px origin-top timeline-fill lg:left-1/2 lg:-translate-x-1/2"
          style={{ transform: "scaleY(0)" }}
        />

        <TimelineDot trackRef={trackRef} />

        <div className="space-y-8 md:space-y-12">
          {items.map((experience, index) => {
            const isCurrent = experience.roles.some((role) => /present/i.test(role.period));
            const onRight = index % 2 === 1;

            return (
              <div
                key={experience.company}
                className="relative pl-7 sm:pl-10 lg:grid lg:grid-cols-2 lg:gap-16 lg:pl-0"
              >
                <div className={onRight ? "lg:col-start-2" : ""}>
                  <SpotlightCard
                    reveal
                    className={`role-card ${onRight ? "from-right" : ""}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-base font-semibold text-accent">
                      <span>{experience.company}</span>
                      {isCurrent && (
                        <span className="text-[10px] uppercase tracking-[0.16em]">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="mt-2 text-sm text-silver">
                      {experience.location}
                    </div>
                    <ul className="mt-4 space-y-2 border-t border-charcoal/90 pt-4">
                      {experience.roles.map((role) => (
                        <li
                          key={`${role.role}-${role.period}`}
                          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
                        >
                          <h3 className="card-heading">{role.role}</h3>
                          <span className="shrink-0 font-mono text-xs tracking-wide text-silver">
                            {role.period}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-5 space-y-3">
                      {experience.brief.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex gap-3 text-base leading-relaxed text-silver"
                        >
                          <span
                            className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-accent/70"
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
                          className="rounded-md border border-silver/10 bg-elevated px-2 py-0.5 text-xs text-silver"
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
