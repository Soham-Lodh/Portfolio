export type ShelfMetrics = {
  visible: number;
  gap: number;
  openGap: number;
  cover: number;
  thickness: number;
  height: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Shelf sizes from the frame width. The bookshelf and its skeleton both use
 * these numbers, so the placeholder and the real books share one footprint.
 */
export function shelfMetrics(frameWidth: number, count: number): ShelfMetrics {
  const width = frameWidth || 1100;
  const visible = width - (width < 600 ? 36 : 68);
  const gap = width < 600 ? 3 : 5;
  const openGap = width < 600 ? 12 : 20;
  const cover = Math.round(
    clamp(visible * 0.84, Math.min(235, visible), width < 760 ? 275 : 302),
  );
  const thickness = Math.round(
    clamp(
      (visible - cover - 2 * openGap) / Math.max(1, count - 1) - gap,
      45,
      width < 600 ? 60 : 95,
    ),
  );
  const height = Math.round(clamp(cover * 1.29 + thickness * 0.3, 357, 420));
  return { visible, gap, openGap, cover, thickness, height };
}

/** Where each book sits on the shelf, and the row offset that centres the open one. */
export function shelfLayout(
  metrics: ShelfMetrics,
  count: number,
  openIndex: number,
) {
  const { cover, thickness, gap, openGap, visible } = metrics;
  const slots: number[] = [];
  let x = 0;
  for (let i = 0; i < count; i++) {
    const open = i === openIndex;
    if (i > 0) x += open || i - 1 === openIndex ? openGap : gap;
    slots.push(x);
    x += open ? cover : thickness;
  }
  const width = x;
  const overflowing = width > visible;
  let rowX = -width / 2;
  if (overflowing) {
    const center = openIndex < 0 ? 0 : slots[openIndex] + cover / 2;
    rowX = clamp(-center, visible / 2 - width, -visible / 2);
  }
  return { slots, width, overflowing, rowX };
}
