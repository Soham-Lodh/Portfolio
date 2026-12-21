import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type Transition,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import type { Project } from "../api";
import ProjectBookReader, { type BookOrigin } from "./ProjectBookReader";
import "./bookshelf.css";

// Adapted from the supplied Bookshelf. All interactions are silent.
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const SPRING_MOUSE = {
  stiffness: 200,
  damping: 15,
  mass: 0.3,
} as const;
function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  return canHover;
}
function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Pointer is no longer active - implicit capture still applies on touch.
  }
}

/** Release a capture taken with `capturePointer`, ignoring a stale pointer. */
function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  } catch {
    // Capture was already dropped by the browser.
  }
}
// A book turning in 3D reads as a physical object, so it gets a little more
// time than a UI transition. EASE_OUT front-loads most of each move.
// Opening pulls the book forward first and turns it a beat later; closing
// turns it back first and pushes it in a beat later, so the exit mirrors the
// entry.
const PULL = { duration: 0.42, ease: EASE_OUT };
const TURN = { duration: 0.5, ease: EASE_OUT };
const LAG = 0.08;
const INSTANT = { duration: 0 };
const FADE = { duration: 0.2, ease: EASE_OUT };

const PERSPECTIVE = 1600;
// How far the open book comes toward the viewer, past the spines.
const PULL_DEPTH = 40;
// Hover: a finger hooks the top of the spine, lifts it and tips it out a little.
const HOVER_LIFT = 8;
const HOVER_DEPTH = 10;
const HOVER_TIP = 5;
// Largest cursor tilt of the open cover, in degrees.
const MAX_TILT = 6;
// Shade at the far end of a turn: a face turned side-on to the viewer.
const SIDE_SHADE = 0.5;
// A drag starts after this many px sideways, so a tap stays a tap.
const DRAG_SLOP = 6;
// How far a released drag keeps gliding: velocity (px/s) times this.
const FLING = 0.22;
// Past either end, the row follows the finger at this fraction.
const RUBBER = 0.3;

type BookshelfBook = Project & {
  id: string;
  volume: string;
  color: string;
  textColor: string;
  thickness: number;
};

const bindings = [
  ["#414268", "#f4f4f8"],
  ["#bcb1ef", "#171628"],
  ["#28283e", "#e5e4ff"],
  ["#525185", "#f4f4f8"],
  ["#a5a6ff", "#17172b"],
  ["#34344e", "#edeaff"],
  ["#665889", "#faf7ff"],
  ["#c4b5fd", "#211b30"],
  ["#36375b", "#e2e1ff"],
  ["#7779c0", "#09090f"],
];
type Layout = { slots: number[]; width: number };

function layoutShelf(
  books: BookshelfBook[],
  openIndex: number,
  cover: number,
  gap: number,
  openGap: number,
): Layout {
  const slots: number[] = [];
  let x = 0;
  books.forEach((book, i) => {
    const open = i === openIndex;
    if (i > 0) x += open || i - 1 === openIndex ? openGap : gap;
    slots.push(x);
    x += open ? cover : book.thickness;
  });
  return { slots, width: x };
}
function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

type Props = {
  projects: Project[];
};

export default function Bookshelf({ projects }: Props) {
  const reduce = useReducedMotion() ?? false;
  const canHover = useHoverCapable();
  const [active, setActive] = useState<string | null>(projects[0]._id);
  const [closingId, setClosingId] = useState<string | null>(null);
  const openId =
    active === null || projects.some((p) => p._id === active)
      ? active
      : projects[0]._id;
  const openIndex = projects.findIndex((p) => p._id === openId);
  function setOpen(id: string | null) {
    if (openId === id) return;
    setClosingId(openId);
    setActive(id);
  }
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    setFrameWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) =>
      setFrameWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Use available width first. Keep spines touchable when the library grows.
  const width = frameWidth || 1100;
  const visible = width - (width < 600 ? 36 : 68);
  const gap = width < 600 ? 3 : 5;
  const openGap = width < 600 ? 12 : 20;
  const cover = Math.round(
    clamp(visible * 0.84, Math.min(235, visible), width < 760 ? 275 : 302),
  );
  const thickness = Math.round(
    clamp(
      (visible - cover - 2 * openGap) / Math.max(1, projects.length - 1) - gap,
      45,
      width < 600 ? 60 : 95,
    ),
  );
  const height = Math.round(clamp(cover * 1.29 + thickness * 0.3, 357, 420));
  const books = projects.map((project, i) => {
    const [color, textColor] = bindings[i % bindings.length];
    return {
      ...project,
      id: project._id,
      volume: String(i + 1).padStart(2, "0"),
      color,
      textColor,
      thickness,
    };
  });
  const shelf = layoutShelf(books, openIndex, cover, gap, openGap);
  const overflowing = shelf.width > visible;
  let rowX = -shelf.width / 2;
  if (overflowing) {
    const center = openIndex < 0 ? 0 : shelf.slots[openIndex] + cover / 2;
    rowX = clamp(-center, visible / 2 - shelf.width, -visible / 2);
  }
  // Swipe (or scroll sideways) to see books cut off by the edges. The pan
  // rides on top of the automatic centring and resets when a book opens.
  const pan = useMotionValue(0);
  const panMin = overflowing ? visible / 2 - shelf.width - rowX : 0;
  const panMax = overflowing ? -visible / 2 - rowX : 0;
  const panRange = useRef({ min: panMin, max: panMax });
  panRange.current = { min: panMin, max: panMax };

  useEffect(() => {
    // Re-centre on every open, close or switch; the row's own move runs on
    // the same timing, so the two read as one.

    if (pan.get() === 0) return;
    const controls = animate(pan, 0, reduce ? INSTANT : TURN);
    return () => controls.stop();
  }, [openId, pan, reduce, frameWidth, projects.length]);

  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    pan: number;
    dragging: boolean;
    lastX: number;
    lastT: number;
    vx: number;
  } | null>(null);
  const swallowClick = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [interact, setInteract] = useState(0);
  const resetAuto = () => setInteract((n) => n + 1);
  // Keep the latest books and open book for the timer, so a plain re-render (like a hover) never restarts the wait.
  const latest = useRef({ books, openIndex, openId });
  latest.current = { books, openIndex, openId };
  // The project reader: the book that lifts off the shelf and opens to its pages.
  const [reader, setReader] = useState<{
    book: BookshelfBook;
    origin: BookOrigin;
  } | null>(null);
  const closeReader = useCallback(() => setReader(null), []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "80px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Turn to the next book after ten seconds in view. Only a real user action or an open-book change restarts
  // the wait, and the timer only runs while the shelf is on screen.
  useEffect(() => {
    if (!inView || reduce || projects.length < 2 || reader) return;
    const timer = window.setTimeout(() => {
      if (drag.current?.dragging) return;
      const { books: list, openIndex: idx, openId: cur } = latest.current;
      const next = idx < 0 ? 0 : (idx + 1) % list.length;
      setClosingId(cur);
      setActive(list[next].id);
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [inView, reduce, projects.length, interact, openId, reader]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    swallowClick.current = false;
    resetAuto();

    if (!overflowing || e.button !== 0) return;
    pan.stop();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      pan: pan.get(),
      dragging: false,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.dragging) {
      if (
        Math.abs(dx) < DRAG_SLOP ||
        Math.abs(dx) < Math.abs(e.clientY - d.y)
      ) {
        return;
      }
      d.dragging = true;
      capturePointer(e.currentTarget, e.pointerId);
    }
    const { min, max } = panRange.current;
    const raw = d.pan + dx;
    const over = raw > max ? raw - max : raw < min ? raw - min : 0;
    pan.set(raw - over + over * RUBBER);
    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) d.vx = ((e.clientX - d.lastX) / dt) * 1000;
    d.lastX = e.clientX;
    d.lastT = now;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.dragging) return;
    releasePointer(e.currentTarget, e.pointerId);
    swallowClick.current = true;
    const { min, max } = panRange.current;
    const target = clamp(pan.get() + d.vx * FLING, min, max);
    if (reduce) pan.set(target);
    else animate(pan, target, TURN);
  };

  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (!overflowing || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    resetAuto();
    pan.stop();
    const { min, max } = panRange.current;
    pan.set(clamp(pan.get() - e.deltaX, min, max));
  };

  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const index = buttonsRef.current.indexOf(e.target as HTMLButtonElement);
    if (index < 0) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") resetAuto();
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = index + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = books.length - 1;
    else if (e.key === "Escape" && openId !== null) {
      e.preventDefault();
      setOpen(null);
      return;
    } else return;
    e.preventDefault();
    next = clamp(next, 0, books.length - 1);
    buttonsRef.current[next]?.focus({ preventScroll: true });
    // Browsing with a book open keeps one open, like pulling the next one out.
    setOpen(books[next].id);
  };

  const [hoverId, setHoverId] = useState<string | null>(null);
  // Neighbours make room as the open book turns, so they share its lag.
  const slide = reduce ? INSTANT : { ...TURN, delay: openIndex >= 0 ? LAG : 0 };

  return (
    <div ref={rootRef} className="project-library">
      <span role="status" className="sr-only">
        {openIndex >= 0
          ? `Volume ${books[openIndex].volume} / ${String(books.length).padStart(2, "0")}`
          : `${books.length} projects`}
      </span>
      <div
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        onClickCapture={(e) => {
          // A swipe that ends on a book must not open it.
          if (!swallowClick.current) return;
          swallowClick.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        className={`shelf-frame relative w-full touch-pan-y select-none ${overflowing ? "shelf-scroll" : ""}`}
        style={{ height: height + 80 }}
      >
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            width: 0,
            height,
            marginTop: -height / 2,
          }}
        >
          {/* Flat on purpose: each book is its own 3D scene, painted in z-index
            order, so an open book always sits in front of its neighbours.
            The vanishing point is the centre of the frame. */}
          <ul
            aria-label="Project bookshelf"
            onKeyDown={onKeyDown}
            className="absolute top-0 left-0 m-0 w-0 list-none p-0"
            style={{
              height,
              perspective: PERSPECTIVE,
              perspectiveOrigin: "0 50%",
            }}
          >
            {books.map((book, i) => (
              <Book
                key={book.id}
                book={book}
                name={book.title}
                onFocus={() => {
                  if (overflowing) {
                    const x =
                      rowX +
                      shelf.slots[i] +
                      (i === openIndex ? cover : thickness) / 2;
                    pan.set(clamp(-x, panMin, panMax));
                  }
                }}
                x={rowX + shelf.slots[i]}
                slide={slide}
                pan={pan}
                open={i === openIndex}
                closing={book.id === closingId}
                hovered={canHover && hoverId === book.id}
                tilt={canHover}
                reduce={reduce}
                height={height}
                cover={cover}
                buttonRef={(el) => {
                  buttonsRef.current[i] = el;
                }}
                onToggle={() => setOpen(book.id)}
                onDetails={(origin) => setReader({ book, origin })}
                onHover={(over) => {
                  setHoverId((id) =>
                    over ? book.id : id === book.id ? null : id,
                  );
                }}
                onSettled={() =>
                  setClosingId((id) => (id === book.id ? null : id))
                }
              />
            ))}
          </ul>
        </div>
      </div>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {reader && (
              <ProjectBookReader
                key={reader.book.id}
                project={reader.book}
                volume={reader.book.volume}
                color={reader.book.color}
                textColor={reader.book.textColor}
                origin={reader.origin}
                reduce={reduce}
                onClose={closeReader}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

function Book({
  book,
  name,
  x,
  slide,
  pan,
  open,
  closing,
  hovered,
  tilt,
  reduce,
  height,
  cover,
  onDetails,
  onFocus,
  buttonRef,
  onToggle,
  onHover,
  onSettled,
}: {
  book: BookshelfBook;
  name: string;
  x: number;
  slide: Transition;
  pan: MotionValue<number>;
  open: boolean;
  closing: boolean;
  hovered: boolean;
  tilt: boolean;
  reduce: boolean;
  height: number;
  cover: number;
  onDetails: (origin: BookOrigin) => void;
  onFocus: () => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
  onHover: (over: boolean) => void;
  onSettled: () => void;
}) {
  const thickness = book.thickness;
  const text = book.textColor;
  const turned = open && !reduce;
  const lifted = hovered && !open && !reduce;
  // Offset that keeps the turned book's cover inside its slot and level with
  // the spines: the box turns around its middle, then shifts by this much.
  const turn = (cover - thickness) / 2;
  const rootRef = useRef<HTMLLIElement>(null);
  // The cover's box on screen, so the reader can lift from it and retract to it.
  const requestDetails = () => {
    const el =
      rootRef.current?.querySelector<HTMLElement>(".book-toggle") ??
      rootRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width && r.height)
      onDetails({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
  };

  // Each face darkens as it turns side-on to the viewer and lights up as it
  // comes round to face them, tied to the angle so it stays in step when a
  // turn is interrupted.
  const angle = useMotionValue(turned ? -90 : 0);
  const coverShade = useTransform(angle, [-90, 0], [0, SIDE_SHADE]);
  const spineShade = useTransform(angle, [-90, 0], [SIDE_SHADE, 0]);

  // Paint order follows the turn. While the cover is more than half turned
  // toward the viewer the book is in front of its neighbours, so it paints
  // over them (the open book over a closing one). Once it is side-on again,
  // its cover runs back into the shelf; books left of centre show that side
  // face, and it must stay behind the next spine instead of painting across
  // it.
  const frontZ = useTransform(angle, (a) => (a < -45 ? 3 : 1));
  const backZ = useTransform(angle, (a) => (a < -45 ? 2 : 1));
  // Reduced motion never turns: the flat open cover simply sits on top.
  const zIndex = reduce ? (open ? 3 : 1) : open ? frontZ : closing ? backZ : 1;

  const tiltX = useSpring(0, SPRING_MOUSE);
  const tiltY = useSpring(0, SPRING_MOUSE);
  const canTilt = tilt && turned;
  useEffect(() => {
    if (canTilt) return;
    tiltX.set(0);
    tiltY.set(0);
  }, [canTilt, tiltX, tiltY]);

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!canTilt || e.pointerType !== "mouse") return;
    // The hit button lies flat over the open cover, so its box is the cover's.
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    tiltY.set((px - 0.5) * 2 * MAX_TILT);
    tiltX.set((0.5 - py) * 2 * MAX_TILT);
  };

  return (
    <motion.li
      ref={rootRef}
      data-project-book={book.id}
      className="group absolute top-0 left-0 [transform-style:preserve-3d]"
      style={{ width: thickness, height, zIndex }}
      initial={false}
      animate={{ x }}
      transition={slide}
    >
      <motion.span
        className="absolute inset-0 block [transform-style:preserve-3d]"
        style={{ x: pan }}
      >
        {/* The book is picture only. A browser hit-tests a 3D-turned cover
            only inside its parent's box, which is the spine's, so the open
            cover would ignore most clicks. A flat button over the book's
            footprint (spine closed, cover open) takes the input instead. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 block [transform-style:preserve-3d]"
        >
          {/* Pull: off the shelf toward the viewer, or a lift and tip on hover. */}
          <motion.span
            className="absolute top-0 left-0 block [transform-style:preserve-3d]"
            style={{
              width: thickness,
              height,
              // Tips on the front-bottom edge, like a book hooked by its top.
              transformOrigin: "50% 100% 0",
            }}
            initial={false}
            animate={{
              y: lifted ? -HOVER_LIFT : 0,
              z: turned ? PULL_DEPTH : lifted ? HOVER_DEPTH : 0,
              rotateX: lifted ? -HOVER_TIP : 0,
            }}
            transition={
              reduce ? INSTANT : { ...PULL, delay: closing && !open ? LAG : 0 }
            }
            onAnimationComplete={() => {
              if (closing && !open) onSettled();
            }}
          >
            <Shadow open={open} cover={cover} height={height} reduce={reduce} />
            {/* Tilt: the open cover leans toward the mouse. */}
            <motion.span
              className="absolute top-0 left-0 block [transform-style:preserve-3d]"
              style={{
                width: thickness,
                height,
                rotateX: tiltX,
                rotateY: tiltY,
                transformOrigin: `${cover / 2}px 50% 0`,
              }}
            >
              {/* Turn: spine to cover, around the middle of the book. */}
              <motion.span
                className="absolute top-0 left-0 block [transform-style:preserve-3d]"
                style={{
                  width: thickness,
                  height,
                  transformOrigin: `${thickness / 2}px 50% ${-cover / 2}px`,
                }}
                initial={false}
                animate={{
                  x: turned ? turn : 0,
                  z: turned ? turn : 0,
                  rotateY: turned ? -90 : 0,
                }}
                transition={
                  reduce ? INSTANT : { ...TURN, delay: open ? LAG : 0 }
                }
                onUpdate={(latest) => {
                  const value = Number.parseFloat(String(latest.rotateY));
                  if (!Number.isNaN(value)) angle.set(value);
                }}
              >
                <Spine
                  book={book}
                  text={text}
                  thickness={thickness}
                  height={height}
                  hidden={open && reduce}
                  shade={reduce ? null : spineShade}
                />
                <Cover
                  book={book}
                  text={text}
                  thickness={thickness}
                  width={cover}
                  height={height}
                  reduce={reduce}
                  open={open}
                  shade={reduce ? null : coverShade}
                />
              </motion.span>
            </motion.span>
          </motion.span>
        </span>
        <button
          ref={buttonRef}
          type="button"
          aria-label={name}
          aria-pressed={open}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) onFocus();
          }}
          onClick={() => (open ? requestDetails() : onToggle())}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") onHover(true);
          }}
          onPointerLeave={() => {
            onHover(false);
            tiltX.set(0);
            tiltY.set(0);
          }}
          onPointerMove={onPointerMove}
          className="absolute top-0 left-0 book-toggle cursor-pointer border-0 bg-transparent p-0"
          style={{ width: open ? cover : thickness, height }}
        />
        {open && (
          <motion.span
            className="book-actions"
            style={{
              width: cover,
              height,
              color: text,
              z: reduce ? 0 : PULL_DEPTH + 1,
              rotateX: tiltX,
              rotateY: tiltY,
            }}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.29 }}
          >
            <span className="book-links">
              {book.githubLink && (
                <a
                  href={book.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              )}
              {book.liveLink && (
                <a
                  href={book.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live demo
                </a>
              )}
            </span>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={requestDetails}
            >
              More details
            </button>
          </motion.span>
        )}
      </motion.span>
    </motion.li>
  );
}

function Shadow({
  open,
  cover,
  height,
  reduce,
}: {
  open: boolean;
  cover: number;
  height: number;
  reduce: boolean;
}) {
  // A soft pool under the open book that spreads as it comes off the shelf.
  // It sits where the turned cover lands, and paints first so the book
  // covers its top edge.
  return (
    <motion.span
      className="pointer-events-none absolute left-0 block bg-[radial-gradient(closest-side,rgba(0,0,0,0.42),rgba(0,0,0,0))]"
      // A hair behind the cover's plane, so the two never fight for depth.
      style={{ top: height - 12, width: cover, height: 28, z: -2 }}
      initial={false}
      animate={{ opacity: open ? 1 : 0, scaleX: open || reduce ? 1 : 0.6 }}
      transition={reduce ? FADE : PULL}
    />
  );
}

function Shade({ opacity }: { opacity: MotionValue<number> | null }) {
  if (!opacity) return null;
  return (
    <motion.span
      className="pointer-events-none absolute inset-0 bg-black"
      style={{ opacity }}
    />
  );
}

type Face = {
  book: BookshelfBook;
  thickness: number;
  text: string;
  height: number;
  shade: MotionValue<number> | null;
};

function Spine({
  book,
  text,
  thickness,
  height,
  hidden,
  shade,
}: Face & { hidden: boolean }) {
  const title =
    book.title.length > 30 ? book.title.split(/\s*[-–—]\s+/)[0] : book.title;
  return (
    <motion.span
      className="book-spine"
      style={{
        width: thickness,
        height,
        backgroundColor: book.color,
        color: text,
      }}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={FADE}
    >
      <span className="binding-number">{book.volume}</span>
      <span
        className="binding-title"
        style={{
          fontSize: clamp(
            Math.min(
              thickness * 0.34,
              (height - 106) / Math.max(1, title.length * 0.54),
            ),
            14,
            24,
          ),
        }}
      >
        {title}
      </span>
      <span className="binding-domain">
        {book.domain === "AI/ML" ? "AI/ML" : "WEB"}
      </span>
      <Shade opacity={shade} />
    </motion.span>
  );
}

// A set of fine engraved curves wraps the jacket, with a different phase per volume.
function Engraving({ volume }: { volume: string }) {
  const offset = Math.sin(Number(volume) * 1.8) * 34;
  return (
    <svg
      viewBox="0 0 300 98"
      preserveAspectRatio="none"
      className="book-engraving"
    >
      {Array.from({ length: 21 }, (_, i) => (
        <path
          key={i}
          fill="none"
          stroke="currentColor"
          strokeWidth=".8"
          d={`M-5 ${48 + i * 2} C${76 + offset} ${-80 + i * 5} ${155 - offset} ${155 - i * 6} 305 ${15 + i * 2}`}
        />
      ))}
    </svg>
  );
}

function Cover({
  book,
  text,
  thickness,
  width,
  height,
  reduce,
  open,
  shade,
}: Face & {
  width: number;
  reduce: boolean;
  open: boolean;
}) {
  const limit = Math.floor((width - 44) * 0.42);
  const firstSentence = book.description.match(/^.*?[.!?](?=\s|$)/)?.[0];
  const excerpt =
    firstSentence && firstSentence.length >= 48
      ? firstSentence
      : book.description;
  const summary =
    excerpt.length <= limit
      ? excerpt
      : excerpt
          .slice(0, limit)
          .replace(/\s+\S*$/, "")
          .replace(/[,;:.]+$/, "") + "…";
  const titleSize = Math.min(
    width * 0.105,
    book.title.length > 45 ? 19 : book.title.length > 22 ? 22 : 31,
  );
  return (
    <motion.span
      className="book-cover"
      style={{
        width,
        height,
        color: text,
        backgroundColor: book.color,
        transformOrigin: "0 50%",
        transform: reduce
          ? "none"
          : `translateX(${thickness}px) rotateY(90deg)`,
      }}
      initial={false}
      animate={{ opacity: open ? 1 : 0 }}
      transition={reduce ? INSTANT : { duration: 0.12, delay: open ? 0 : 0.28 }}
    >
      <span className="book-imprint">
        {book.domain}
        <span>{book.volume}</span>
      </span>
      <Engraving volume={book.volume} />
      <span className="book-title" style={{ fontSize: titleSize }}>
        {book.title}
      </span>
      <span className="book-summary">{summary}</span>
      <Shade opacity={shade} />
    </motion.span>
  );
}
