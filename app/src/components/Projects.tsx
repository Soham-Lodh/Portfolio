import { useEffect, useRef, useState } from "react";
import { Heart, Search, X } from "lucide-react";
import { projectAPI, type Project } from "../api";
import Bookshelf from "./Bookshelf";
import BookshelfSkeleton from "./BookshelfSkeleton";
import { Glide } from "./Navigation";

const filters = ["All", "Web", "AI/ML", "Saved"] as const;
const key = "portfolio-saved-projects";

function ProjectSearch({
  query,
  change,
}: {
  query: string;
  change: (query: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);
  const close = () => {
    change("");
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <div
      className="project-search"
      data-open={open}
      onBlur={(e) => {
        if (!query && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label="Search projects"
        aria-expanded={open}
        onClick={() => (open ? field.current?.focus() : setOpen(true))}
      >
        <Search size={18} />
      </button>
      <input
        type="text"
        placeholder="Project or tool"
        aria-label="Project or technology"
        disabled={!open}
        ref={field}
        value={query}
        onChange={(e) => change(e.target.value)}
      />
      {open && (
        <button
          type="button"
          aria-label="Clear and close search"
          onClick={close}
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}

export default function Projects({
  initialProjects,
  onProjectsChange,
}: {
  initialProjects?: Project[];
  onProjectsChange: (projects: Project[]) => void;
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(ids))
        setSaved(ids.filter((id) => typeof id === "string"));
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }, []);
  const toggle = (id: string) => {
    const next = saved.includes(id)
      ? saved.filter((item) => item !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Session-only saves. */
    }
  };
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    let current = true;
    projectAPI
      .getAll(undefined, controller.signal)
      .then(({ data }) => {
        if (!current) return;
        if (!data?.success || !Array.isArray(data.projects))
          throw Error("Invalid project list");
        setReveal(!initialProjects && data.projects.length > 0);
        setProjects(data.projects);
        onProjectsChange(data.projects);
      })
      .catch(() => {
        if (current) setError(true);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      current = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [initialProjects, retry, onProjectsChange]);

  const term = query.trim().toLowerCase();
  const visible = projects?.filter((p) => {
    if (filter === "Saved" && !saved.includes(p._id)) return false;
    if (filter === "Web" && p.domain !== "Web Development") return false;
    if (filter === "AI/ML" && p.domain !== "AI/ML") return false;
    return [p.title, p.description, p.domain, ...(p.technologies ?? [])]
      .join(" ")
      .toLowerCase()
      .includes(term);
  });
  const count = projects?.filter((p) => saved.includes(p._id)).length ?? 0;
  const retryButton = (
    <button
      className="text-accent underline"
      onClick={() => {
        setError(false);
        setRetry((r) => r + 1);
      }}
    >
      Retry
    </button>
  );
  return (
    <section id="projects" aria-labelledby="projects-heading" className="wrap">
      <div className="project-row">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2 id="projects-heading">
            Projects{" "}
            {projects && <sup>{String(projects.length).padStart(2, "0")}</sup>}
          </h2>
        </div>
        <div className="project-tools">
          <Glide
            active={filter}
            label="Filter projects"
            className="project-filters"
          >
            {filters.map((f) => (
              <button
                type="button"
                key={f}
                aria-pressed={f === filter}
                onClick={() => setFilter(f)}
              >
                {f === "Saved" && (
                  <Heart size={15} fill={count ? "currentColor" : "none"} />
                )}
                {f}
                {f === "Saved" && count > 0 ? " " + count : ""}
              </button>
            ))}
          </Glide>
          <ProjectSearch query={query} change={setQuery} />
        </div>
      </div>
      <p className="project-hint" role="status">
        {error ? (
          <>
            {projects?.length
              ? "Showing the last published projects."
              : "Couldn’t load projects."}{" "}
            {retryButton}
          </>
        ) : filter === "Saved" ? (
          "Saved in this browser. Select a heart to remove a project."
        ) : term && visible ? (
          visible.length +
          (visible.length === 1 ? " matching project" : " matching projects")
        ) : (
          "Select a book to explore the project, try its demo or read the code."
        )}
      </p>
      {!visible ? (
        !error && <BookshelfSkeleton />
      ) : !visible.length ? (
        <div className="empty">
          <p>
            {filter === "Saved" && !count
              ? "Tap the heart on a book to save it here."
              : "No matching projects."}
          </p>
          <button
            onClick={() => {
              setFilter("All");
              setQuery("");
            }}
          >
            Show all projects
          </button>
        </div>
      ) : (
        <div
          className={reveal ? "revealing" : undefined}
          onAnimationEnd={(e) => {
            if (e.animationName === "reveal-shelf") setReveal(false);
          }}
        >
          <Bookshelf projects={visible} saved={saved} toggle={toggle} />
          {reveal && (
            <div className="handoff" aria-hidden="true">
              <BookshelfSkeleton count={visible.length} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
