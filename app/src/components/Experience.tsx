import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { motion } from "motion/react";
import SpotlightCard from "./SpotlightCard";
import type { ExperienceItem, ExperienceRole } from "../data/experience";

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
          "0 0 0 4px rgb(var(--porcelain) / .15), 0 0 18px rgb(var(--palladium) / .5)",
      }}
    />
  );
};

function RoleDetails({ role }: { role: ExperienceRole }) {
  return (
    <section className="mt-5 border-t border-charcoal pt-5">
      <h4 className="text-2xl font-semibold leading-tight text-accent">{role.title}</h4>
      <p className="mt-1.5 flex items-center gap-2 font-mono text-xs tracking-wide text-palladium">
        {role.end === null && (
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-infrared" />
        )}
        {role.start} – {role.end ?? "Present"}
      </p>
      <ul className="mt-3 list-disc space-y-2 pl-4 text-base leading-relaxed text-palladium marker:text-silver">
        {role.highlights.map((point) => (
          <li key={point} className="pl-1">{point}</li>
        ))}
      </ul>
      {role.skills.length > 0 && (
        <ul aria-label={`Skills for ${role.title}`} className="mt-4 flex flex-wrap gap-2">
          {role.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-md border border-silver/10 bg-elevated px-2 py-0.5 text-xs text-palladium"
            >
              {skill}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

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
        I lead the web development team at Coding Ninjas KIIT and build tools
        for NSS volunteers.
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
                    <header>
                      <h3 className="card-heading">{experience.company}</h3>
                      <p className="mt-1.5 text-sm text-silver">{experience.location}</p>
                    </header>
                    {experience.roles.map((role) => (
                      <RoleDetails key={`${role.title}-${role.start}`} role={role} />
                    ))}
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
