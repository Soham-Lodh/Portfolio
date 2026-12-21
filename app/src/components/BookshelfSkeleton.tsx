import { useEffect, useRef, useState } from "react";
import { shelfLayout, shelfMetrics } from "./shelf-layout";

const Bar = ({ className }: { className: string }) => (
  <span className={`skeleton-bar block rounded ${className}`} aria-hidden="true" />
);

/**
 * Placeholder for the project bookshelf. It uses the same measurements as the
 * real shelf (one open cover plus a row of spines), so the section keeps its
 * size when the projects arrive.
 */
export default function BookshelfSkeleton({ count = 10 }: { count?: number }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    setFrameWidth(el.clientWidth);
    const observer = new ResizeObserver(([entry]) =>
      setFrameWidth(entry.contentRect.width),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const metrics = shelfMetrics(frameWidth, count);
  const { cover, thickness, height } = metrics;
  const shelf = shelfLayout(metrics, count, 0);

  return (
    <div
      className="project-library"
      role="status"
      aria-busy="true"
      aria-live="polite"
      data-shelf-skeleton=""
    >
      <span className="sr-only">Loading projects…</span>
      <div
        ref={frameRef}
        className="shelf-frame relative w-full select-none"
        style={{ height: height + 80 }}
        aria-hidden="true"
      >
        <div
          className="absolute top-1/2 left-1/2"
          style={{ width: 0, height, marginTop: -height / 2 }}
        >
          <div className="absolute top-0 left-0" style={{ width: 0, height }}>
            {Array.from({ length: count }, (_, i) => {
              const x = shelf.rowX + shelf.slots[i];
              if (i === 0) {
                return (
                  <div
                    key={i}
                    className="shelf-skeleton-cover absolute top-0 left-0"
                    style={{
                      width: cover,
                      height,
                      transform: `translateX(${x}px)`,
                    }}
                  >
                    <div className="shelf-skeleton-cover-face">
                      <div className="shelf-skeleton-imprint">
                        <Bar className="h-[9px] w-[30%]" />
                        <Bar className="h-[9px] w-[16%]" />
                      </div>
                      <div className="shelf-skeleton-engraving">
                        <Bar className="h-full w-full opacity-60" />
                      </div>
                      <Bar className="h-[21px] w-[88%]" />
                      <Bar className="mt-2 h-[21px] w-[58%]" />
                      <div className="mt-3.5 flex flex-col gap-2">
                        <Bar className="h-[10px] w-full" />
                        <Bar className="h-[10px] w-full" />
                        <Bar className="h-[10px] w-[64%]" />
                      </div>
                      <div className="shelf-skeleton-actions">
                        <Bar className="h-[13px] w-[48px]" />
                        <Bar className="h-[13px] w-[54px]" />
                        <Bar className="ml-auto h-[40px] w-[92px] rounded-lg" />
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <div
                  key={i}
                  className="shelf-skeleton-spine absolute top-0 left-0"
                  style={{
                    width: thickness,
                    height,
                    transform: `translateX(${x}px)`,
                  }}
                >
                  <Bar className="h-[10px] w-[14px]" />
                  <Bar className="h-[46%] w-[7px]" />
                  <Bar className="h-[9px] w-[20px]" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
