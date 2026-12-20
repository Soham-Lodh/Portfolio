import { useEffect, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  reveal?: boolean;
}

/**
 * Glass card with a cursor spotlight, lit border and a subtle 3D tilt.
 *
 * Pointer work is coalesced into one rAF frame and writes only CSS custom
 * properties, so React never re-renders while the pointer moves. Touch and
 * reduced-motion users get the static card.
 */
const SpotlightCard = ({
  children,
  className = "",
  reveal = false,
  ...rest
}: SpotlightCardProps) => {
  const ref = useRef<HTMLDivElement>(null);

  // Opt in per section so the Education cards retain their own animation.
  useEffect(() => {
    const el = ref.current;
    if (!reveal || !el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.classList.add("has-entered");
      observer.disconnect();
    }, { threshold: 0.06 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [reveal]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reduceMotion.matches) return;

    let frame = 0;
    let px = 0;
    let py = 0;
    let width = 1;
    let height = 1;

    const apply = () => {
      frame = 0;
      el.style.setProperty("--mx", `${px}px`);
      el.style.setProperty("--my", `${py}px`);
      el.style.setProperty("--rx", `${((0.5 - py / height) * 4).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px / width - 0.5) * 4).toFixed(2)}deg`);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || reduceMotion.matches) return;
      const rect = el.getBoundingClientRect();
      px = event.clientX - rect.left;
      py = event.clientY - rect.top;
      width = rect.width;
      height = rect.height;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", reset);
    el.addEventListener("focusout", reset);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
      el.removeEventListener("focusout", reset);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`spotlight-card ${reveal ? "portfolio-card" : ""} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default SpotlightCard;
