import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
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
        className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent"
      >
        // MY WORK
      </motion.div>

      <motion.h2
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        className="mb-4 text-4xl font-bold text-pearl md:text-5xl"
      >
        Featured Projects
      </motion.h2>

      <p className="mb-10 max-w-2xl text-sm leading-relaxed text-silver md:text-base">
        Things I have shipped end to end — from ML inference APIs to
        production-grade full-stack platforms.
      </p>

      {/* Domain filter */}
      <div
        role="group"
        aria-label="Filter projects by domain"
        className="mb-8 flex flex-wrap gap-2 sm:gap-3"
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
              className={`rounded-full border px-3 py-2.5 text-sm sm:px-5 font-semibold transition-all duration-300 ${
                isActive
                  ? "border-accent/60 bg-accent text-obsidian"
                  : "border-silver/15 bg-graphite text-silver hover:border-accent/40 hover:text-pearl"
              }`}
            >
              {domain}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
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
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-lavender/25 bg-graphite px-6 py-14 text-center">
          <AlertCircle className="h-8 w-8 text-lavender" aria-hidden="true" />
          <p className="text-silver">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 rounded-full border border-charcoal/90 px-5 py-2 text-sm font-semibold text-pearl transition-colors hover:border-accent/40"
          >
            Retry
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-silver/10 bg-graphite px-6 py-16 text-center">
          <p className="text-silver">
            No projects found for this domain yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <SpotlightCard
              key={project._id}
              data-project-card
              reveal
              className="flex h-full flex-col"
            >
              <div className="card-meta mb-5">
                <span>{project.domain}</span>
                <span className="card-separator" aria-hidden="true" />
                <span className="card-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h3 className="card-heading">
                {project.title}
              </h3>
              <p className="mt-3 line-clamp-3 text-base leading-relaxed text-silver">
                {project.description}
              </p>

              <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                {project.technologies.slice(0, 3).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-silver/10 bg-elevated px-2 py-0.5 text-xs text-silver"
                  >
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 3 && (
                  <span className="rounded-md border border-silver/10 bg-graphite px-2 py-0.5 text-xs text-silver">
                    +{project.technologies.length - 3}
                  </span>
                )}
              </div>

              <div className="mt-5 border-t border-charcoal/90 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-4">
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} source code on GitHub`}
                        className="card-link"
                      >
                        GitHub
                      </a>
                    )}
                    {project.liveLink && (
                      <a
                        href={project.liveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live site`}
                        className="card-link"
                      >
                        Live demo
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Details for ${project.title}`}
                    aria-haspopup="dialog"
                    className="card-details"
                  >
                    Details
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
            className="fixed inset-0 z-[5100] flex items-end justify-center bg-obsidian/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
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
              className="relative max-h-[88dvh] overscroll-contain w-full max-w-2xl overflow-y-auto project-dialog border border-silver/15 bg-graphite"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="dialog-close absolute grid h-10 w-10 place-items-center border border-silver/15 bg-elevated text-silver transition-colors hover:border-accent/40 hover:text-pearl"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="inline-flex dialog-category border border-accent/25 bg-accent/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                {selectedProject.domain}
              </span>
              <h3
                id="project-dialog-title"
                className="mt-4 pr-10 text-[24px] font-bold leading-tight text-pearl"
              >
                {selectedProject.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-silver">
                {selectedProject.description}
              </p>

              <div className="mt-6">
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-silver">
                  Tech stack
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-silver/10 bg-elevated px-2.5 py-1 text-xs text-silver"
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
                    className="inline-flex items-center gap-2 bg-accent px-5 py-2.5 text-sm font-semibold text-obsidian transition-transform hover:scale-[1.03]"
                  >
                    <ExternalLink strokeWidth={2.35} className="h-4 w-4" aria-hidden="true" />
                    Live demo
                  </a>
                )}
                {selectedProject.githubLink && (
                  <a
                    href={selectedProject.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-silver/15 bg-elevated px-5 py-2.5 text-sm font-semibold text-pearl transition-colors hover:border-accent/40"
                  >
                    <Github strokeWidth={2.35} className="h-4 w-4" aria-hidden="true" />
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
