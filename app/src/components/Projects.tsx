import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  ExternalLink,
  Github,
  X,
} from "lucide-react";
import { projectAPI, type Project } from "../api";
import ProjectCardSkeleton from "./ProjectCardSkeleton";
import SpotlightCard from "./SpotlightCard";

const DOMAINS = ["All", "Web Development", "AI/ML"];

// ============= PROJECTS SECTION =============
const Projects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const response = await projectAPI.getAll();
        setProjects(response.data.projects);
        setError(null);
      } catch (err) {
        console.error("Error fetching projects:", err);
        setError("Failed to load projects. Please try again later.");
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = selectedDomain
    ? projects.filter((project) => project.domain === selectedDomain)
    : projects;

  return (
    <section
      id="projects"
      className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-32"
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent-red"
      >
        // MY WORK
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        className="mb-4 text-4xl font-bold text-text-lightest md:text-5xl"
      >
        Featured Projects
      </motion.h2>

      <p className="mb-10 max-w-2xl text-sm leading-relaxed text-text-light md:text-base">
        Things I have shipped end to end — from ML inference APIs to
        production-grade full-stack platforms.
      </p>

      {/* Domain filter */}
      <div
        role="group"
        aria-label="Filter projects by domain"
        className="mb-10 flex flex-wrap gap-3"
      >
        {DOMAINS.map((domain) => {
          const isActive =
            (domain === "All" && !selectedDomain) ||
            (domain !== "All" && selectedDomain === domain);

          return (
            <button
              key={domain}
              type="button"
              onClick={() =>
                setSelectedDomain(domain === "All" ? null : domain)
              }
              aria-pressed={isActive}
              className={`rounded-full border px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                isActive
                  ? "border-accent-red bg-accent-red text-black shadow-[0_0_24px_rgba(0,217,255,0.35)]"
                  : "border-white/10 bg-white/[0.03] text-text-light hover:border-accent-red/40 hover:text-text-lightest"
              }`}
            >
              {domain}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-live="polite"
        >
          <span className="sr-only" role="status">
            Loading projects…
          </span>
          {Array.from({ length: 6 }).map((_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-14 text-center">
          <AlertCircle className="h-8 w-8 text-red-400" aria-hidden="true" />
          <p className="text-text-light">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 rounded-full border border-white/10 px-5 py-2 text-sm font-semibold text-text-lightest transition-colors hover:border-accent-red/40"
          >
            Retry
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 py-16 text-center">
          <p className="text-text-light">
            No projects found for this domain yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <SpotlightCard
              key={project._id}
              data-project-card
              className="group flex h-full flex-col rounded-2xl p-6"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-red/25 bg-accent-red/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-red">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-accent-red"
                    aria-hidden="true"
                  />
                  {project.domain}
                </span>
                <span className="font-mono text-[11px] tracking-[0.2em] text-text-light/35">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h3 className="line-clamp-2 text-xl font-bold leading-snug text-text-lightest">
                {project.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-text-light">
                {project.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {project.technologies.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/[0.06] bg-white/[0.04] px-2 py-0.5 text-[11px] text-text-light"
                  >
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 3 && (
                  <span className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 text-[11px] text-text-light/70">
                    +{project.technologies.length - 3}
                  </span>
                )}
              </div>

              <div className="mt-auto pt-5">
                <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <div className="flex items-center gap-2">
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} source code on GitHub`}
                        className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-text-light transition-colors hover:border-accent-red/40 hover:text-accent-red"
                      >
                        <Github className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                    {project.liveLink && (
                      <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live site`}
                        className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-text-light transition-colors hover:border-accent-red/40 hover:text-accent-red"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-red"
                  >
                    Details
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}

      {/* Detail dialog */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-dialog-title"
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-white/10 bg-[#0b1027] p-6 shadow-2xl sm:rounded-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-text-light transition-colors hover:border-accent-red/40 hover:text-text-lightest"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="inline-flex rounded-full border border-accent-red/25 bg-accent-red/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-red">
                {selectedProject.domain}
              </span>
              <h3
                id="project-dialog-title"
                className="mt-4 pr-10 text-2xl font-bold leading-snug text-text-lightest"
              >
                {selectedProject.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-text-light">
                {selectedProject.description}
              </p>

              <div className="mt-6">
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-text-light/50">
                  Tech stack
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2.5 py-1 text-xs text-text-light"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {selectedProject.liveLink && (
                  <a
                    href={selectedProject.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-accent-red px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-[1.03]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Live demo
                  </a>
                )}
                {selectedProject.githubLink && (
                  <a
                    href={selectedProject.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-sm font-semibold text-text-lightest transition-colors hover:border-accent-red/40"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    Source code
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
