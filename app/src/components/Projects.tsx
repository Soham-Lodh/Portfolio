import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ExternalLink, Github, X } from "lucide-react";
import { projectAPI, type Project } from "../api";
import Bookshelf from "./Bookshelf";

const DOMAINS = ["All", "Web Development", "AI/ML"];

// ============= PROJECTS SECTION =============
const Projects = ({ initialProjects }: { initialProjects?: Project[] }) => {
  const [projects, setProjects] = useState<Project[]>(initialProjects ?? []);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(!initialProjects);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    setReady(true);
    projectAPI
      .getAll()
      .then(({ data }) => {
        if (current) setProjects(data.projects);
      })
      .catch(() => {
        if (current && !initialProjects?.length) setError(true);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [initialProjects, retry]);

  useEffect(() => {
    if (!selectedProject || !dialog.current) return;
    const previous = document.activeElement;
    const modal = dialog.current;
    const elements = modal.querySelectorAll<HTMLElement>("a, button");
    const first = elements[0];
    const last = elements[elements.length - 1];
    first?.focus({ preventScroll: true });
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedProject(null);
      if (event.key !== "Tab") return;
      if (
        (event.shiftKey && document.activeElement === first) ||
        (!event.shiftKey && document.activeElement === last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, [selectedProject]);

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
        Select a book to explore a project, try the live demo, or read the
        source code.
      </p>

      {/* Domain filter */}
      <div
        role="group"
        aria-label="Filter projects by domain"
        className="project-filters mb-3 flex flex-wrap gap-2 sm:gap-3"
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
          role="status"
          className="grid min-h-80 place-items-center text-silver"
        >
          Loading projects…
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <AlertCircle className="text-lavender" aria-hidden="true" />
          <p role="alert">Could not load projects.</p>
          <button
            type="button"
            className="rounded-full border border-silver/20 px-5 py-3"
            onClick={() => {
              setLoading(true);
              setError(false);
              setRetry(retry + 1);
            }}
          >
            Retry
          </button>
        </div>
      ) : !filteredProjects.length ? (
        <p role="status" className="py-12">
          No projects found for this domain yet.
        </p>
      ) : ready ? (
        <Bookshelf
          key={selectedDomain ?? "All"}
          projects={filteredProjects}
          onDetails={setSelectedProject}
        />
      ) : (
        <div className="grid gap-6 py-6 sm:grid-cols-2">
          {filteredProjects.map((project) => (
            <article key={project._id}>
              <h3 className="text-2xl">{project.title}</h3>
              <p>{project.description}</p>
              <p>{project.technologies.join(" · ")}</p>
              {project.githubLink && (
                <a className="mr-5 text-accent" href={project.githubLink}>
                  GitHub
                </a>
              )}
              {project.liveLink && (
                <a className="text-accent" href={project.liveLink}>
                  Live demo
                </a>
              )}
            </article>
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
              ref={dialog}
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
                    <ExternalLink
                      strokeWidth={2.35}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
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
                    <Github
                      strokeWidth={2.35}
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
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
