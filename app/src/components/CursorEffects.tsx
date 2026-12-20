import { useEffect, useRef } from "react";

type Point = { x: number; y: number; vx: number; vy: number };
type Spark = Point & { life: number; radius: number; color: string };

const point = (x: number, y: number): Point => ({ x, y, vx: 0, vy: 0 });
const color = (hue: number, lightness: number) =>
  `hsl(${hue} 100% ${lightness}%)`;

// Match the spring response, gradient and press burst seen on anupams.in.
// The first point always sits on the native pointer. Only the tail has inertia.
function drawTrail(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  hue: number,
) {
  const head = points[0];
  const tail = points[points.length - 1];
  const halo = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 100);
  halo.addColorStop(0, `hsl(${hue} 100% 60% / 15%)`);
  halo.addColorStop(1, "transparent");
  ctx.fillStyle = halo;
  ctx.fillRect(head.x - 100, head.y - 100, 200, 200);

  ctx.beginPath();
  ctx.moveTo(head.x, head.y);
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  const inset =
    Math.abs(head.x - tail.x) < 1 && Math.abs(head.y - tail.y) < 1 ? 1 : 0;
  const ink = ctx.createLinearGradient(
    head.x,
    head.y,
    tail.x + inset,
    tail.y + inset,
  );
  ink.addColorStop(0, color(hue, 60));
  ink.addColorStop(1, color(hue + 60, 40));
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.shadowBlur = 15 * ctx.getTransform().a;
  ctx.shadowColor = color(hue, 50);
  ctx.stroke();
  ctx.shadowBlur = 0;
}

export default function CursorEffects({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!active || !canvas || !ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const trail: Point[] = [];
    const sparks: Spark[] = [];
    let frame = 0;
    let hue = 200;
    let idleFrames = 0;
    let pointerId: number | null = null;

    function animate() {
      frame = 0;
      if (!ctx || !canvas) return;
      hue = (hue + 0.5) % 360;
      // Keep the colour cycle in sync while a stationary halo needs fewer paints.
      if (idleFrames > 0 && idleFrames++ < 6) {
        frame = requestAnimationFrame(animate);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let moving = false;
      for (let i = 1; i < trail.length; i++) {
        const p = trail[i];
        const prev = trail[i - 1];
        p.vx = (p.vx + (prev.x - p.x) * 0.45) * 0.5;
        p.vy = (p.vy + (prev.y - p.y) * 0.45) * 0.5;
        p.x += p.vx;
        p.y += p.vy;
        moving ||= Math.abs(p.vx) + Math.abs(p.vy) > 0.01;
      }
      if (trail.length) drawTrail(ctx, trail, hue);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= 0.03;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.2;
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      idleFrames = moving || sparks.length ? 0 : 1;
      if (trail.length || sparks.length) frame = requestAnimationFrame(animate);
    }

    const follow = (event: PointerEvent) => {
      if (reduced.matches || !event.isPrimary) return;
      idleFrames = 0;
      const { clientX: x, clientY: y } = event;
      if (pointerId !== event.pointerId) {
        pointerId = event.pointerId;
        trail.length = 0;
        for (let i = 0; i < 25; i++) trail.push(point(x, y));
      }
      trail[0].x = x;
      trail[0].y = y;
      if (!frame) frame = requestAnimationFrame(animate);
    };

    const burst = (event: PointerEvent) => {
      if (reduced.matches || !event.isPrimary) return;
      follow(event);
      for (let i = 0; i < 15; i++) {
        sparks.push({
          x: event.clientX,
          y: event.clientY,
          vx: (Math.random() - 0.5) * 15,
          vy: (Math.random() - 0.5) * 15,
          life: 1,
          color: color(hue + Math.random() * 50, 60),
          radius: 1 + Math.random() * 3,
        });
      }
    };

    const leave = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      idleFrames = 0;
      pointerId = null;
      trail.length = 0;
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      idleFrames = 0;
      pointerId = null;
      trail.length = sparks.length = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    const resize = () => {
      reset();
      const dpr = reduced.matches ? 0 : Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(innerWidth * dpr);
      canvas.height = Math.round(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    window.addEventListener("pointermove", follow, options);
    window.addEventListener("pointerdown", burst, options);
    window.addEventListener("pointercancel", leave, options);
    document.documentElement.addEventListener("pointerleave", leave, options);
    window.addEventListener("resize", resize, options);
    window.addEventListener("blur", reset, options);
    document.addEventListener("visibilitychange", reset, options);
    reduced.addEventListener("change", resize, options);
    return () => {
      controller.abort();
      reset();
    };
  }, [active]);

  return active ? (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[6000] h-full w-full mix-blend-screen motion-reduce:hidden"
    />
  ) : null;
}
