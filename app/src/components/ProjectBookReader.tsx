import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Github, X } from "lucide-react";
import type { Project } from "../api";

export type BookOrigin = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type Props = {
  project: Project;
  volume: string;
  color: string;
  textColor: string;
  /** Where the book sits on the shelf, so the reader can lift from there and retract to it. */
  origin: BookOrigin;
  reduce: boolean;
  onClose: () => void;
};

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
// Width over height of one page.
const PAGE_RATIO = 0.74;
// How long the book takes to lift to the middle; the cover starts to open at the end of this.
const LIFT_TIME = 0.5;
const OPEN_DELAY = 0.36;
const OPEN_TIME = 0.68;
// Closing mirrors opening: the cover shuts first, then the book retracts.
const SHUT_TIME = 0.42;
const RETRACT_TIME = 0.46;

type Layout = {
  desktop: boolean;
  pageW: number;
  pageH: number;
  left: number;
  top: number;
};

function computeLayout(): Layout {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const desktop = vw >= 820;
  const maxH = Math.min(620, vh - (desktop ? 110 : 140));
  const pageW = desktop
    ? Math.min(Math.min(1040, vw - 64) / 2, maxH * PAGE_RATIO)
    : Math.min(480, vw - 32, maxH * PAGE_RATIO);
  const pageH = pageW / PAGE_RATIO;
  return {
    desktop,
    pageW,
    pageH,
    // The spread is two pages wide; the closed cover sits on its right half.
    left: desktop ? vw / 2 - pageW : (vw - pageW) / 2,
    top: (vh - pageH) / 2,
  };
}

function summaryOf(text: string, width: number) {
  const first = text.match(/^.*?[.!?](?=\s|$)/)?.[0];
  const excerpt = first && first.length >= 48 ? first : text;
  const limit = Math.max(120, Math.round(width * 0.36));
  if (excerpt.length <= limit) return excerpt;
  return (
    excerpt
      .slice(0, limit)
      .replace(/\s+\S*$/, "")
      .replace(/[,;:.]+$/, "") + "…"
  );
}

// The same fine engraved curves that wrap the jacket on the shelf.
function Engraving({ volume }: { volume: string }) {
  const offset = Math.sin(Number(volume) * 1.8) * 34;
  const d = Array.from(
    { length: 21 },
    (_, i) =>
      `M-5 ${48 + i * 2} C${76 + offset} ${-80 + i * 5} ${155 - offset} ${155 - i * 6} 305 ${15 + i * 2}`,
  ).join(" ");
  return (
    <svg
      viewBox="0 0 300 98"
      preserveAspectRatio="none"
      className="book-engraving"
      aria-hidden="true"
    >
      <path fill="none" stroke="currentColor" strokeWidth=".8" d={d} />
    </svg>
  );
}

/* ---------- Pagination: content flows across pages, measured in the real page styles ---------- */

type PageBlock =
  | { kind: "imprint" }
  | { kind: "heading" }
  | { kind: "rule" }
  | { kind: "cont" }
  | { kind: "para"; text: string }
  | { kind: "stack" }
  | { kind: "links" };

const pad2 = (n: number) => String(n).padStart(2, "0");

function paginate(
  project: Project,
  volume: string,
  layout: Layout,
  titleSize: number,
): PageBlock[][] {
  const fallback: PageBlock[] = [
    { kind: "imprint" },
    { kind: "heading" },
    { kind: "rule" },
    { kind: "para", text: project.description },
    { kind: "stack" },
    { kind: "links" },
  ];
  if (typeof document === "undefined") return [fallback];

  const gauge = document.createElement("div");
  gauge.className = "reader-gauge";
  gauge.style.width = `${layout.pageW}px`;
  gauge.style.height = `${layout.pageH}px`;
  const content = document.createElement("div");
  content.className = "reader-content";
  const foot = document.createElement("div");
  foot.className = "reader-foot";
  const footA = document.createElement("span");
  footA.textContent = `Vol. ${volume}`;
  const footB = document.createElement("span");
  footB.textContent = "Page 00";
  foot.append(footA, footB);
  content.appendChild(foot);
  gauge.appendChild(content);
  document.body.appendChild(gauge);

  const cs = getComputedStyle(content);
  const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const gap = parseFloat(cs.rowGap || cs.gap) || 18;
  const footH = foot.getBoundingClientRect().height;
  const avail = layout.pageH - pad - footH - 2;

  const make = (tag: string, cls: string, text?: string) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const makeLink = (primary: boolean, strong: string, sub: string) => {
    const a = make(
      "a",
      primary ? "reader-link reader-link-primary" : "reader-link",
    );
    a.tabIndex = -1;
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.style.width = "16px";
    icon.style.height = "16px";
    icon.style.flexShrink = "0";
    const text = make("span", "reader-link-text");
    text.append(make("strong", "", strong), make("small", "", sub));
    a.append(icon, text);
    return a;
  };
  const domBlock = (b: PageBlock): HTMLElement => {
    switch (b.kind) {
      case "imprint": {
        const d = make("div", "reader-imprint");
        d.append(
          make("span", "", project.domain),
          make("span", "", `Vol. ${volume}`),
        );
        return d;
      }
      case "heading": {
        const d = make("div", "reader-heading");
        d.append(make("div", "reader-kicker", "// PROJECT FILE"));
        const h = make("h3", "reader-title", project.title);
        h.style.fontSize = `${titleSize}px`;
        d.append(h);
        return d;
      }
      case "rule":
        return make("div", "reader-rule");
      case "cont":
        return make("div", "reader-kicker", "// PROJECT FILE — CONTINUED");
      case "para":
        return make("p", "reader-body", b.text);
      case "stack": {
        const d = make("div", "reader-block");
        d.append(make("h4", "reader-label", "Tech stack"));
        const ul = make("ul", "reader-chips");
        project.technologies.forEach((t) => ul.append(make("li", "", t)));
        d.append(ul);
        return d;
      }
      case "links": {
        const d = make("div", "reader-block");
        d.append(make("h4", "reader-label", "Project links"));
        const wrap = make("div", "reader-links");
        if (project.liveLink)
          wrap.append(makeLink(true, "Live demo", "Open the running project"));
        if (project.githubLink)
          wrap.append(
            makeLink(false, "Source code", "View the repository on GitHub"),
          );
        d.append(wrap);
        return d;
      }
    }
  };

  const heightOf = (blocks: PageBlock[]) => {
    while (content.firstChild && content.firstChild !== foot)
      content.removeChild(content.firstChild);
    const nodes = blocks.map(domBlock);
    for (const n of nodes) content.insertBefore(n, foot);
    const sum = nodes.reduce((s, n) => s + n.getBoundingClientRect().height, 0);
    return sum + gap * nodes.length;
  };
  const fits = (blocks: PageBlock[]) => heightOf(blocks) <= avail;

  // The queue of blocks to place, in reading order: title, description, tech stack, links.
  const queue: PageBlock[] = [];
  const tail: PageBlock[] = [];
  const paragraphs = project.description
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const text of paragraphs) queue.push({ kind: "para", text });
  if (project.technologies.length) tail.push({ kind: "stack" });
  if (project.liveLink || project.githubLink) tail.push({ kind: "links" });

  const pages: PageBlock[][] = [];
  let first = true;
  while (queue.length || tail.length || first) {
    const prefix: PageBlock[] = first
      ? [{ kind: "imprint" }, { kind: "heading" }, { kind: "rule" }]
      : [{ kind: "cont" }];
    const page: PageBlock[] = [];
    const fitsPage = (extra: PageBlock[]) =>
      fits([...prefix, ...page, ...extra]);
    let placed = false;

    while (queue.length || tail.length) {
      const list = queue.length ? queue : tail;
      const b = list[0];
      if (b.kind === "para") {
        if (fitsPage([b])) {
          page.push(b);
          list.shift();
          placed = true;
          continue;
        }
        const words = b.text.split(/\s+/);
        let lo = 1;
        let hi = words.length - 1;
        let best = 0;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (
            fitsPage([{ kind: "para", text: words.slice(0, mid).join(" ") }])
          ) {
            best = mid;
            lo = mid + 1;
          } else {
            hi = mid - 1;
          }
        }
        if (best === 0) {
          if (page.length > 0) break;
          best = 1;
        }
        page.push({ kind: "para", text: words.slice(0, best).join(" ") });
        list[0] = { kind: "para", text: words.slice(best).join(" ") };
        placed = true;
        break;
      }
      // Whole blocks (tech stack, links) never split; they move to the next page if they do not fit.
      if (fitsPage([b])) {
        page.push(b);
        list.shift();
        placed = true;
        if (b.kind === "links") break;
        continue;
      }
      if (page.length === 0) {
        page.push(b);
        list.shift();
        placed = true;
      }
      break;
    }
    if (first || page.length || placed) pages.push([...prefix, ...page]);
    first = false;
    if (!placed && !queue.length && !tail.length) break;
  }

  gauge.remove();
  return pages.length ? pages : [fallback];
}

/* ---------- Page rendering ---------- */

function BlockView({
  block,
  project,
  volume,
  titleSize,
}: {
  block: PageBlock;
  project: Project;
  volume: string;
  titleSize: number;
}) {
  switch (block.kind) {
    case "imprint":
      return (
        <div className="reader-imprint">
          <span>{project.domain}</span>
          <span>Vol. {volume}</span>
        </div>
      );
    case "heading":
      return (
        <div className="reader-heading">
          <div className="reader-kicker">// PROJECT FILE</div>
          <h3 className="reader-title" style={{ fontSize: titleSize }}>
            {project.title}
          </h3>
        </div>
      );
    case "rule":
      return <div className="reader-rule" />;
    case "cont":
      return <div className="reader-kicker">// PROJECT FILE — CONTINUED</div>;
    case "para":
      return <p className="reader-body">{block.text}</p>;
    case "stack":
      return (
        <div className="reader-block">
          <h4 className="reader-label">Tech stack</h4>
          <ul className="reader-chips">
            {project.technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>
      );
    case "links":
      return (
        <div className="reader-block">
          <h4 className="reader-label">Project links</h4>
          <div className="reader-links">
            {project.liveLink && (
              <a
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="reader-link reader-link-primary"
              >
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="reader-link-text">
                  <strong>Live demo</strong>
                  <small>Open the running project</small>
                </span>
              </a>
            )}
            {project.githubLink && (
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="reader-link"
              >
                <Github className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="reader-link-text">
                  <strong>Source code</strong>
                  <small>View the repository on GitHub</small>
                </span>
              </a>
            )}
          </div>
        </div>
      );
  }
}

function PageBody({
  blocks,
  pageNo,
  left,
  anim,
  project,
  volume,
  titleSize,
}: {
  blocks: PageBlock[];
  pageNo: number;
  left: boolean;
  anim: boolean;
  project: Project;
  volume: string;
  titleSize: number;
}) {
  return (
    <div className={`reader-content${anim ? " reader-anim" : ""}`}>
      {blocks.map((block, i) => (
        <BlockView
          key={i}
          block={block}
          project={project}
          volume={volume}
          titleSize={titleSize}
        />
      ))}
      <div className="reader-foot">
        <span>{left ? `Vol. ${volume}` : project.domain}</span>
        <span>Page {pad2(pageNo)}</span>
      </div>
    </div>
  );
}

function Colophon({
  pageNo,
  project,
  volume,
}: {
  pageNo: number;
  project: Project;
  volume: string;
}) {
  return (
    <div className="reader-content reader-colophon">
      <div className="reader-kicker">// END OF ENTRY</div>
      <div className="reader-fin">Fin.</div>
      <p className="reader-body">
        End of volume {volume}. The {project.title} file has no further pages.
      </p>
      <div className="reader-rule" />
      <div className="reader-foot">
        <span>{project.domain}</span>
        <span>Page {pad2(pageNo)}</span>
      </div>
    </div>
  );
}

const pageVariants = {
  enter: (d: number) => ({ x: d * 46, opacity: 0, rotateY: d * 10 }),
  center: { x: 0, opacity: 1, rotateY: 0 },
  exit: (d: number) => ({ x: -d * 46, opacity: 0, rotateY: -d * 10 }),
};

/**
 * The project reader: a book that lifts off the shelf, opens to a page spread (one page on a phone) with the
 * project file inside, paginates long content across pages with a page-turn, and closes and retracts back to its
 * place when dismissed.
 */
export default function ProjectBookReader({
  project,
  volume,
  color,
  textColor,
  origin,
  reduce,
  onClose,
}: Props) {
  const [layout, setLayout] = useState(computeLayout);
  const [fontTick, setFontTick] = useState(0);
  const [pos, setPos] = useState(0);
  const [turn, setTurn] = useState<{
    dir: 1 | -1;
    from: number;
    to: number;
  } | null>(null);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [opened, setOpened] = useState(reduce);
  const [closing, setClosing] = useState(false);
  const [intro, setIntro] = useState(true);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onResize = () => setLayout(computeLayout());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let live = true;
    document.fonts?.ready.then(() => {
      if (live) setFontTick((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntro(false), 2300);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setPos(0);
    setTurn(null);
  }, [layout.desktop]);

  const { desktop, pageW, pageH, left, top } = layout;
  const titleSize = Math.min(
    pageW * (desktop ? 0.105 : 0.085),
    project.title.length > 42 ? 22 : project.title.length > 20 ? 28 : 34,
  );
  const pages = useMemo(
    () => paginate(project, volume, layout, titleSize),
    // fontTick re-measures after web fonts load; the rest are the inputs the measurement uses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      project,
      volume,
      layout.pageW,
      layout.pageH,
      layout.desktop,
      titleSize,
      fontTick,
    ],
  );
  const total = desktop ? Math.ceil(pages.length / 2) : pages.length;
  const cur = Math.min(pos, Math.max(0, total - 1));

  useEffect(() => {
    if (pos > total - 1) setPos(Math.max(0, total - 1));
  }, [pos, total]);

  const turning = turn && desktop && !reduce ? turn : null;

  // Which page index each slot shows. While a leaf turns, the right page is already the next one under the leaf,
  // and the left page waits for the leaf to land on it.
  let leftIndex = cur * 2;
  let rightIndex: number | null = cur * 2 + 1 < pages.length ? cur * 2 + 1 : null;
  let leafFrontIndex: number | null = null;
  let leafBackIndex: number | null = null;
  if (turning) {
    if (turning.dir === 1) {
      leftIndex = turning.from * 2;
      rightIndex =
        turning.to * 2 + 1 < pages.length ? turning.to * 2 + 1 : null;
      leafFrontIndex = turning.from * 2 + 1;
      leafBackIndex = turning.to * 2;
    } else {
      leftIndex = turning.to * 2;
      rightIndex =
        turning.from * 2 + 1 < pages.length ? turning.from * 2 + 1 : null;
      leafFrontIndex = turning.to * 2 + 1;
      leafBackIndex = turning.from * 2;
    }
  }

  const atStart = cur <= 0;
  const atEnd = cur >= total - 1;
  const moveNext = () => {
    if (closing || turn || atEnd) return;
    if (reduce || !desktop) {
      setSlideDir(1);
      setPos(cur + 1);
      return;
    }
    setTurn({ dir: 1, from: cur, to: cur + 1 });
  };
  const moveBack = () => {
    if (closing || turn || atStart) return;
    if (reduce || !desktop) {
      setSlideDir(-1);
      setPos(cur - 1);
      return;
    }
    setTurn({ dir: -1, from: cur, to: cur - 1 });
  };
  const finishTurn = () => {
    if (!turn) return;
    const to = turn.to;
    setTurn(null);
    setPos(to);
  };
  const requestClose = () => {
    if (closing) return;
    if (turn) {
      setPos(turn.to);
      setTurn(null);
    }
    if (reduce) {
      onCloseRef.current();
      return;
    }
    setClosing(true);
  };

  const actions = useRef({
    next: moveNext,
    back: moveBack,
    close: requestClose,
  });
  actions.current = { next: moveNext, back: moveBack, close: requestClose };

  useEffect(() => {
    const previous = document.activeElement;
    // The reader is portalled outside the app. Keep keyboard focus inside it.
    const root = document.getElementById("root")!;
    root.inert = true;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        actions.current.close();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        actions.current.next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        actions.current.back();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.inert = false;
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, []);

  // Lift: start where the shelf's open cover is, and settle at the middle of the screen.
  const dx =
    origin.left +
    origin.width / 2 -
    (left + (desktop ? pageW * 1.5 : pageW / 2));
  const dy = origin.top + origin.height / 2 - (top + pageH / 2);
  const sx = origin.width / pageW;
  const sy = origin.height / pageH;
  const summary = summaryOf(project.description, pageW);

  const anim = intro && !closing;
  const navOpen = opened && !closing;
  const coverBackIndex = closing ? cur * 2 : 0;
  const safeCoverIndex = Math.min(coverBackIndex, pages.length - 1);
  const coverBackBlocks = pages[safeCoverIndex];
  const coverBackNo = safeCoverIndex + 1;

  return (
    <div
      className="reader-overlay project-reader"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <motion.div
        className="reader-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{
          opacity: 0,
          transition: reduce
            ? { duration: 0 }
            : { duration: 0.35, delay: 0.22 },
        }}
        transition={reduce ? { duration: 0 } : { duration: 0.28 }}
        onClick={requestClose}
      />
      <motion.button
        ref={closeRef}
        type="button"
        onClick={requestClose}
        aria-label="Close project details"
        className="reader-close"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.25 }}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </motion.button>

      <div className="reader-stage">
        <motion.div
          className="reader-book"
          style={{
            left,
            top,
            width: desktop ? pageW * 2 : pageW,
            height: pageH,
            transformOrigin: desktop ? "75% 50%" : "50% 50%",
          }}
          initial={
            reduce
              ? false
              : { x: dx, y: dy, scaleX: sx, scaleY: sy, rotate: -1.5 }
          }
          animate={{ x: 0, y: 0, scaleX: 1, scaleY: 1, rotate: 0 }}
          exit={{
            x: dx,
            y: dy,
            scaleX: sx,
            scaleY: sy,
            rotate: -1.5,
            transition: reduce
              ? { duration: 0 }
              : { duration: RETRACT_TIME, ease: EASE_OUT },
          }}
          transition={
            reduce ? { duration: 0 } : { duration: LIFT_TIME, ease: EASE_OUT }
          }
        >
          <div className="reader-spread">
            {desktop ? (
              <>
                <motion.div
                  className="reader-slot reader-slot-left"
                  initial={false}
                  animate={{ opacity: closing ? 0 : opened ? 1 : 0 }}
                  transition={
                    closing && !reduce
                      ? { duration: 0.28, delay: 0.05 }
                      : { duration: 0 }
                  }
                >
                  <div className="reader-page reader-page-left">
                    <PageBody
                      key={leftIndex}
                      blocks={pages[leftIndex]}
                      pageNo={leftIndex + 1}
                      left
                      anim={anim && leftIndex === 0}
                      project={project}
                      volume={volume}
                      titleSize={titleSize}
                    />
                  </div>
                </motion.div>

                <div className="reader-slot reader-slot-right">
                  <div className="reader-page reader-page-right">
                    {rightIndex !== null ? (
                      <PageBody
                        key={rightIndex}
                        blocks={pages[rightIndex]}
                        pageNo={rightIndex + 1}
                        left={false}
                        anim={anim && rightIndex <= 1}
                        project={project}
                        volume={volume}
                        titleSize={titleSize}
                      />
                    ) : (
                      <Colophon
                        key={`fin-${pages.length}`}
                        pageNo={pages.length + 1}
                        project={project}
                        volume={volume}
                      />
                    )}
                  </div>
                </div>

                {turning && (
                  <motion.div
                    key={`${turning.from}-${turning.to}`}
                    className="reader-leaf"
                    initial={{ rotateY: turning.dir === 1 ? 0 : -180 }}
                    animate={{ rotateY: turning.dir === 1 ? -180 : 0 }}
                    transition={{ duration: 0.62, ease: EASE_OUT }}
                    onAnimationComplete={finishTurn}
                  >
                    <div className="reader-leaf-face reader-leaf-front">
                      {leafFrontIndex !== null &&
                      leafFrontIndex < pages.length ? (
                        <PageBody
                          key={`lf-${leafFrontIndex}`}
                          blocks={pages[leafFrontIndex]}
                          pageNo={leafFrontIndex + 1}
                          left={false}
                          anim={false}
                          project={project}
                          volume={volume}
                          titleSize={titleSize}
                        />
                      ) : (
                        <Colophon
                          pageNo={pages.length + 1}
                          project={project}
                          volume={volume}
                        />
                      )}
                    </div>
                    <div className="reader-leaf-face reader-leaf-back">
                      {leafBackIndex !== null &&
                      leafBackIndex < pages.length ? (
                        <PageBody
                          key={`lb-${leafBackIndex}`}
                          blocks={pages[leafBackIndex]}
                          pageNo={leafBackIndex + 1}
                          left
                          anim={false}
                          project={project}
                          volume={volume}
                          titleSize={titleSize}
                        />
                      ) : (
                        <Colophon
                          pageNo={pages.length + 1}
                          project={project}
                          volume={volume}
                        />
                      )}
                    </div>
                  </motion.div>
                )}
              </>
            ) : (
              <div className="reader-slot reader-slot-right">
                <AnimatePresence initial={false} custom={slideDir}>
                  <motion.div
                    key={cur}
                    className="reader-page reader-page-right"
                    custom={slideDir}
                    variants={pageVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { duration: 0.34, ease: EASE_OUT }
                    }
                  >
                    <PageBody
                      key={cur}
                      blocks={pages[cur]}
                      pageNo={cur + 1}
                      left={false}
                      anim={anim && cur === 0}
                      project={project}
                      volume={volume}
                      titleSize={titleSize}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {/* The cover: the same jacket as the book on the shelf, hinged at the spine. */}
            <motion.div
              className="reader-cover"
              style={{ visibility: opened && !closing ? "hidden" : "visible" }}
              initial={reduce ? false : { rotateY: 0 }}
              animate={{ rotateY: closing ? 0 : -180 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : closing
                    ? { duration: SHUT_TIME, ease: EASE_OUT }
                    : {
                        duration: OPEN_TIME,
                        ease: EASE_OUT,
                        delay: OPEN_DELAY,
                      }
              }
              onAnimationComplete={() => {
                if (closing) onCloseRef.current();
                else setOpened(true);
              }}
            >
              <div
                className="reader-face book-cover"
                style={{
                  backgroundColor: color,
                  color: textColor,
                  width: "100%",
                  height: "100%",
                  paddingBlock: "26px 30px",
                }}
              >
                <span className="book-imprint">
                  {project.domain}
                  <span>{volume}</span>
                </span>
                <Engraving volume={volume} />
                <span
                  className="book-title"
                  style={{ fontSize: titleSize * 1.15 }}
                >
                  {project.title}
                </span>
                <span className="book-summary">{summary}</span>
              </div>
              <div className="reader-face reader-face-back reader-page">
                <PageBody
                  key={`cb-${safeCoverIndex}`}
                  blocks={coverBackBlocks}
                  pageNo={coverBackNo}
                  left
                  anim={false}
                  project={project}
                  volume={volume}
                  titleSize={titleSize}
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {total > 1 && (
        <div className={`reader-nav${navOpen ? " is-open" : ""}`}>
          <button
            type="button"
            onClick={moveBack}
            disabled={atStart || !!turn || closing}
          >
            Back
          </button>
          <span className="reader-nav-count" aria-live="polite">
            {desktop
              ? `${cur * 2 + 1}–${Math.min(pages.length, cur * 2 + 2)} / ${pages.length}`
              : `${cur + 1} / ${pages.length}`}
          </span>
          <button
            type="button"
            onClick={moveNext}
            disabled={atEnd || !!turn || closing}
          >
            Next page
          </button>
        </div>
      )}
    </div>
  );
}
