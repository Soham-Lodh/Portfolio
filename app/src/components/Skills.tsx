import { useEffect, useRef, type CSSProperties } from "react";
import { motion } from "motion/react";
import {
  SiPython,
  SiJavascript,
  SiTypescript,
  SiC,
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiRedux,
  SiVite,
  SiNodedotjs,
  SiExpress,
  SiFastapi,
  SiMongodb,
  SiPostgresql,
  SiGit,
  SiGithub,
  SiVercel,
  SiRender,
  SiCloudinary,
  SiPostman,
  SiPandas,
  SiNumpy,
  SiScikitlearn,
  SiStreamlit,
  SiPrisma,
  SiAxios,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import {
  TbBrandXdeep,
  TbKey,
  TbApi,
  TbAdjustments,
  TbSettings,
  TbUserShield,
} from "react-icons/tb";

interface Skill {
  name: string;
  icon: React.ElementType | null;
  customSvg?: string; // for brands with no react-icons entry
}

const LANGUAGES: Skill[] = [
  { name: "Python", icon: SiPython },
  { name: "JavaScript", icon: SiJavascript },
  { name: "TypeScript", icon: SiTypescript },
  { name: "Java", icon: FaJava },
  { name: "C", icon: SiC },
];

const ML_DATA: Skill[] = [
  {
    name: "XGBoost",
    icon: TbBrandXdeep,
    customSvg: `<svg viewBox="0 0 24 24" fill="currentColor"><text y="18" font-size="12" font-weight="700" font-family="monospace">XG</text></svg>`,
  },
  {
    name: "Random Forest",
    icon: null,
    customSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V12M8 20v-6M16 20v-6M6 12c0-3 2-5 6-5s6 2 6 5"/></svg>`,
  },
  { name: "Scikit-learn", icon: SiScikitlearn },
  { name: "pandas", icon: SiPandas },
  { name: "NumPy", icon: SiNumpy },
  {
    name: "Matplotlib",
    icon: null,
    customSvg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18l4-8 4 4 4-6 4 10H3z" opacity=".8"/></svg>`,
  },
  {
    name: "Seaborn",
    icon: null,
    customSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12c3-6 6 6 9 0s6-6 9 0"/></svg>`,
  },
  {
    name: "Feature Engineering",
    icon: TbAdjustments,
  },
  {
    name: "Hyperparameter Tuning",
    icon: TbSettings,
  },
  {
    name: "Optuna",
    icon: null,
    customSvg: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2" stroke="currentColor" stroke-width="2"/></svg>`,
  },
];

const BACKEND: Skill[] = [
  { name: "Node.js", icon: SiNodedotjs },
  { name: "Express.js", icon: SiExpress },
  { name: "FastAPI", icon: SiFastapi },
  { name: "REST APIs", icon: TbApi },
  { name: "JWT Auth", icon: TbKey },
  { name: "Prisma ORM", icon: SiPrisma },
  { name: "Clerk Auth", icon: TbUserShield },
];

const FRONTEND: Skill[] = [
  { name: "React.js", icon: SiReact },
  { name: "Next.js", icon: SiNextdotjs },
  { name: "Tailwind CSS", icon: SiTailwindcss },
  { name: "Axios", icon: SiAxios },
  { name: "Redux Toolkit", icon: SiRedux },
  { name: "Vite", icon: SiVite },
];

const DATABASES: Skill[] = [
  { name: "MongoDB", icon: SiMongodb },
  { name: "PostgreSQL", icon: SiPostgresql },
];

const TOOLS: Skill[] = [
  { name: "Git", icon: SiGit },
  { name: "GitHub", icon: SiGithub },
  { name: "Vercel", icon: SiVercel },
  { name: "Render", icon: SiRender },
  { name: "Cloudinary", icon: SiCloudinary },
  { name: "Streamlit", icon: SiStreamlit },
  { name: "Postman", icon: SiPostman },
];

const ALL_CATEGORIES: {
  label: string;
  blurb: string;
  skills: Skill[];
}[] = [
  {
    label: "Languages",
    blurb:
      "The languages I write every day — Python for modelling and data work, TypeScript for products.",
    skills: LANGUAGES,
  },
  {
    label: "ML / Data",
    blurb:
      "The modelling stack behind my machine learning work: training, tuning, and explaining models end to end.",
    skills: ML_DATA,
  },
  {
    label: "Backend",
    blurb:
      "APIs, authentication, and data layers engineered to hold up under real multi-user traffic.",
    skills: BACKEND,
  },
  {
    label: "Frontend",
    blurb:
      "Interfaces built with React and Next.js, wired to live APIs and shipped with a fast toolchain.",
    skills: FRONTEND,
  },
  {
    label: "Databases",
    blurb:
      "The storage I have shipped with: document stores for speed, relational databases for structure.",
    skills: DATABASES,
  },
  {
    label: "Tools & Platforms",
    blurb:
      "Everyday tooling for versioning, deploying, and hosting the work once it leaves my machine.",
    skills: TOOLS,
  },
];

const SkillChip = ({ skill }: { skill: Skill }) => {
  const Icon = skill.icon;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 340, damping: 24 }}
      className="skill-chip group flex h-full min-w-0 items-center gap-2 border border-silver/10 bg-elevated"
    >
      <span
        className="skill-icon flex h-8 w-8 shrink-0 items-center justify-center bg-accent/10 text-accent"
        aria-hidden="true"
      >
        {Icon ? (
          <Icon size={18} />
        ) : (
          <span
            className="flex h-5 w-5 items-center justify-center"
            dangerouslySetInnerHTML={{ __html: skill.customSvg || "" }}
          />
        )}
      </span>
      <span className="min-w-0 text-[12px] font-medium leading-tight text-pearl [overflow-wrap:anywhere]">
        {skill.name}
      </span>
    </motion.div>
  );
};

const Skills = () => {
  const stackRef = useRef<HTMLDivElement>(null);

  /**
   * Scroll-linked stacking. Reads every card box once per animation frame,
   * then writes a single transform + one custom property per card. No React
   * re-renders and no layout reads inside the write loop, so scrolling stays
   * off the main thread's style work. The loop only runs while the stack is
   * near the viewport.
   */
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const cards = Array.from(
      stack.querySelectorAll<HTMLElement>("[data-skill-card]"),
    );
    if (!cards.length) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let active = false;

    const render = () => {
      frame = 0;
      if (!active) return;

      if (motionQuery.matches) {
        cards.forEach((card) => {
          card.style.transform = "";
          card.style.setProperty("--cover", "0");
        });
        return;
      }

      const compact = window.innerWidth < 768;
      const step = compact ? 8 : 14;
      const boxes = cards.map((card) => {
        const top = card.getBoundingClientRect().top;
        // offsetHeight ignores the scale we apply, so the loop cannot feed
        // back into its own measurements.
        return {
          top,
          bottom: top + card.offsetHeight,
          height: card.offsetHeight,
        };
      });

      cards.forEach((card, i) => {
        let cover = 0;
        for (let j = i + 1; j < cards.length; j++) {
          const range = Math.max(120, boxes[i].height - step);
          const overlap = (boxes[i].bottom - boxes[j].top) / range;
          cover += Math.min(1, Math.max(0, overlap));
        }
        cover = Math.min(cover, 3.2);

        const scale = 1 - cover * (compact ? 0.03 : 0.05);
        const rotate = compact ? 0 : -cover * 2.2;
        card.style.transform = `translate3d(0, 0, 0) rotateX(${rotate.toFixed(
          2,
        )}deg) scale(${scale.toFixed(4)})`;
        card.style.setProperty("--cover", cover.toFixed(3));
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        if (active) schedule();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(stack);

    const onMotionChange = () => schedule();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motionQuery.addEventListener("change", onMotionChange);
    schedule();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motionQuery.removeEventListener("change", onMotionChange);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const total = ALL_CATEGORIES.length;

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-32"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent"
      >
        // TECHNICAL ARSENAL
      </motion.div>

      <motion.h2
        id="skills-heading"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        className="text-4xl font-bold text-pearl md:text-5xl"
      >
        Technical Arsenal
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        className="mt-4 max-w-xl text-lg leading-relaxed text-silver"
      >
        Six layers of the stack I build with — from the languages I model in to
        the tools that ship the result.
      </motion.p>

      <div ref={stackRef} className="skills-stack mt-14 md:mt-20">
        {ALL_CATEGORIES.map(({ label, blurb, skills }, i) => (
          <article
            key={label}
            data-skill-card=""
            aria-labelledby={`skills-title-${i}`}
            className="skills-card relative flex flex-col overflow-hidden border border-silver/10 bg-graphite md:min-h-[380px] md:flex-row"
            style={
              {
                "--i": i,
              } as CSSProperties
            }
          >
            <div className="skills-card__text flex flex-col justify-between gap-6 p-6 md:w-[40%] md:shrink-0 lg:p-10">
              <div>
                <p className="text-xs font-semibold tabular-nums tracking-[0.3em] text-accent">
                  {String(i + 1).padStart(2, "0")}
                  <span className="ml-1 text-silver">
                    / {String(total).padStart(2, "0")}
                  </span>
                </p>
                <h3
                  id={`skills-title-${i}`}
                  className="mt-4 text-3xl font-bold text-pearl md:text-4xl"
                >
                  {label}
                </h3>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-silver">
                  {blurb}
                </p>
              </div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-silver">
                {skills.length} technologies
              </p>
            </div>

            <div
              className="skills-card__media flex flex-1 items-center border-t border-silver/10 md:border-l md:border-t-0"
            >
              <ul className="skill-grid grid w-full gap-2 md:gap-2.5">
                {skills.map((skill) => (
                  <li key={skill.name}>
                    <SkillChip skill={skill} />
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="skills-card__trame pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
          </article>
        ))}
      </div>
    </section>
  );
};

export default Skills;
