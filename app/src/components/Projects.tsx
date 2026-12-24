import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { AlertCircle } from "lucide-react";
import { projectAPI, type Project } from "../api";
import SectionSearch, { matchesSearch, NoMatches } from "./SectionSearch";
import SkeletonHandoff from "./SkeletonHandoff";
import Bookshelf from "./Bookshelf";
import BookshelfSkeleton from "./BookshelfSkeleton";

const DOMAINS = ["All", "Web Development", "AI/ML"];

// ============= PROJECTS SECTION =============
const Projects = ({
  initialProjects,
  onProjectsChange,
}: {
  initialProjects?: Project[];
  onProjectsChange?: (projects: Project[]) => void;
}) => {
  const [projects, setProjects] = useState<Project[]>(initialProjects ?? []);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(!initialProjects?.length);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let current = true;
    projectAPI
      .getAll()
      .then(({ data }) => {
        if (!current) return;
        setProjects(data.projects);
        onProjectsChange?.(data.projects);
      })
      .catch(() => {
        if (!current || initialProjects?.length) return;
        setError(true);
        onProjectsChange?.([]);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [initialProjects, retry, onProjectsChange]);

  const searching = Boolean(query.trim());
  // Older API records can contain repeatedly escaped slashes (e.g. WoE/IV).
  // Keep rendering plain text, including in the reader and the HTML snapshot.
  const displayProjects = useMemo(() => projects.map((project, plate) => ({
    ...project,
    plate,
    title: project.title.replace(/&(?:amp;)*#x2f;/gi, "/"),
    description: project.description.replace(/&(?:amp;)*#x2f;/gi, "/"),
  })), [projects]);
  const filteredProjects = displayProjects.filter(project =>
    (!selectedDomain || project.domain === selectedDomain) &&
    (!searching || matchesSearch(query, project.title, project.domain, ...project.technologies)),
  );

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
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

      <div className="search-heading mb-4">
        <motion.h2
          id="projects-heading"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          className="text-4xl font-bold text-pearl md:text-5xl"
        >
          Featured Projects
        </motion.h2>

        <SectionSearch
          input={input}
          label="Search projects"
          hint="Name or technology"
          value={query}
          onChange={setQuery}
        />
      </div>

      <p className="project-summary mb-6 max-w-2xl text-sm leading-relaxed text-silver md:text-base" role="status">
        {searching && !loading && !error ? (
          filteredProjects.length === 1
            ? `1 project · ${filteredProjects[0].title}`
            : `${filteredProjects.length} projects`
        ) : (
          "Select a book to explore a project, try the live demo, or read the source code."
        )}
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
              className={`min-h-11 rounded-full border px-3 py-2.5 text-sm sm:px-5 font-semibold transition-all duration-300 ${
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

      <SkeletonHandoff loading={loading} placeholder={<BookshelfSkeleton />}>
        {error ? (
          <div className="flex flex-col items-center gap-3 py-12">
            <AlertCircle className="text-palladium" aria-hidden="true" />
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
        ) : !projects.length ? (
          <p role="status" className="no-matches">No projects have been published yet.</p>
        ) : !filteredProjects.length ? (
          <NoMatches
            section="projects"
            suggestion={selectedDomain
              ? "Try another name, technology, or category."
              : "Try another project name or technology."}
            reset={() => {
              setSelectedDomain(null);
              setQuery("");
              if (searching) input.current?.focus({ preventScroll: true });
            }}
          />
        ) : (
          <Bookshelf
            key={`${selectedDomain ?? "All"}-${searching}`}
            projects={filteredProjects}
            searching={searching}
          />
        )}
      </SkeletonHandoff>
    </section>
  );
};

export default Projects;
