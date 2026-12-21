import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { AlertCircle } from "lucide-react";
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
        <Bookshelf key={selectedDomain ?? "All"} projects={filteredProjects} />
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
    </section>
  );
};

export default Projects;
