import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { knotRenderer } from "./knot";

export default function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const pose = useRef({ x: 0.21, y: -0.35, z: 0.65, vx: 0, vy: 0 });
  const drag = useRef<{ id: number; x: number; y: number; time: number }>();
  const schedule = useRef(() => {});

  useEffect(() => {
    const el = canvas.current!;
    const renderer = knotRenderer(el);
    if (!renderer) return;
    const unavailable = () => setReady(false);
    el.addEventListener("webglcontextlost", unavailable);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0;
    const draw = (time: number) => {
      frame = 0;
      const dt = Math.min(35, time - last);
      last = time;
      const p = pose.current;
      if (reduce.matches) p.vx = p.vy = 0;
      if (!drag.current) {
        p.y += p.vx * dt;
        p.x -= p.vy * dt;
      }
      renderer.draw(p.x, p.y, p.z);
      chip.current!.style.setProperty(
        "--swing",
        Math.max(-24, Math.min(24, p.vx * 1550)) + "deg",
      );
      const decay = Math.exp(-dt / (drag.current ? 80 : 210));
      p.vx *= decay;
      p.vy *= decay;
      if (Math.hypot(p.vx, p.vy) > 0.00005) schedule.current();
      else {
        p.vx = p.vy = 0;
        chip.current!.style.setProperty("--swing", "0deg");
      }
    };
    schedule.current = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(() => {
      el.width = el.height = Math.min(
        1200,
        Math.round(el.clientWidth * Math.max(1.5, devicePixelRatio)),
      );
      schedule.current();
    });
    resize.observe(el);
    setReady(true);
    return () => {
      resize.disconnect();
      el.removeEventListener("webglcontextlost", unavailable);
      cancelAnimationFrame(frame);
      renderer.dispose();
    };
  }, []);

  const end = () => {
    drag.current = undefined;
    chip.current!.style.translate = "";
    schedule.current();
  };

  return (
    <div className="sculpture">
      <div className="orbit" aria-hidden="true">
        <i />
        <i />
      </div>
      <button
        type="button"
        disabled={!ready}
        aria-label="Rotate sculpture. Drag or use arrow keys. Press Enter to turn."
        onKeyDown={(e) => {
          const p = pose.current;
          if (e.key === "ArrowRight") p.y += 0.24;
          else if (e.key === "ArrowLeft") p.y -= 0.24;
          else if (e.key === "ArrowUp") p.x += 0.24;
          else if (e.key === "ArrowDown") p.x -= 0.24;
          else return;
          e.preventDefault();
          schedule.current();
        }}
        onClick={(e) => {
          if (!e.detail) {
            pose.current.y += 0.45;
            schedule.current();
          }
        }}
        onPointerDown={(e) => {
          if (drag.current || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            time: e.timeStamp,
          };
          pose.current.vx = pose.current.vy = 0;
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = (e.clientX - d.x) * 0.009,
            dy = (e.clientY - d.y) * 0.009;
          const dt = Math.max(8, e.timeStamp - d.time);
          const p = pose.current;
          p.x -= dy;
          p.y += dx;
          p.vx = Math.min(0.022, Math.max(-0.022, dx / dt));
          p.vy = Math.min(0.022, Math.max(-0.022, dy / dt));
          const box = e.currentTarget.getBoundingClientRect();
          chip.current!.style.translate =
            (e.clientX - box.x - box.width / 2) * 0.36 +
            "px " +
            (e.clientY - box.y - box.height) * 0.21 +
            "px";
          Object.assign(d, { x: e.clientX, y: e.clientY, time: e.timeStamp });
          schedule.current();
        }}
        onLostPointerCapture={end}
      >
        <canvas
          ref={canvas}
          aria-hidden="true"
          onContextMenu={(e) => e.preventDefault()}
        />
        <span ref={chip}>
          <MoveHorizontal size={16} />
          Drag to rotate
        </span>
      </button>
    </div>
  );
}
