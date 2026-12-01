import { useEffect, useRef, useState } from "react";

/**
 * Celestial cursor: a crisp cyan-white halo riding the native pointer with two
 * orbiting four-point stars, plus a Canvas 2D layer of multi shooting-star
 * streaks that follow the direction of travel.
 *
 * The native OS cursor stays visible — this only decorates its hotspot, so
 * pointer precision is untouched and there is never a second arrow.
 *
 * Pointer moves never touch React state: positions go straight to a transform
 * and the streak buffer. One rAF drives that work and stops as soon as the
 * last streak dies and the halo has settled; the orbit itself is CSS so the
 * compositor handles it. Fine pointers only, and nothing at all for
 * reduced-motion or touch users.
 */

type Streak = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  length: number;
  width: number;
  life: number;
  age: number;
};

const MAX_STREAKS = 14;
const TRAIN_MIN = 2;
const TRAIN_MAX = 4;

const CURSOR_STYLES = `
.cb-trail {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 4998;
  pointer-events: none;
}

.cb-cursor {
  position: fixed;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  z-index: 5000;
  pointer-events: none;
  opacity: 0;
  transition: opacity 260ms ease;
  will-change: transform;
}

.cb-cursor.cb-visible {
  opacity: 1;
}

.cb-bloom,
.cb-ring,
.cb-orbit {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 9999px;
}

.cb-bloom {
  width: 104px;
  height: 104px;
  margin: -52px 0 0 -52px;
  background: radial-gradient(
    circle,
    rgba(0, 217, 255, 0.18),
    rgba(0, 217, 255, 0.06) 42%,
    transparent 70%
  );
  opacity: 0.55;
  transition: opacity 260ms ease, transform 300ms ease;
}

.cb-ring {
  width: 30px;
  height: 30px;
  margin: -15px 0 0 -15px;
  border: 1px solid rgba(0, 217, 255, 0.42);
  border-top-color: rgba(255, 255, 255, 0.95);
  border-left-color: rgba(0, 217, 255, 0.85);
  box-shadow:
    0 0 0 1px rgba(4, 8, 24, 0.4),
    0 0 14px rgba(0, 217, 255, 0.45),
    inset 0 0 10px rgba(0, 217, 255, 0.25);
  transform: scale(1);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease,
    border-color 260ms ease,
    opacity 260ms ease;
}

.cb-orbit {
  width: 0;
  height: 0;
  animation: cb-orbit 8s linear infinite;
}

.cb-orbit--b {
  animation: cb-orbit-reverse 13s linear infinite;
}

.cb-star {
  position: absolute;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  background: radial-gradient(circle, #ffffff 30%, rgba(0, 217, 255, 0.85) 100%);
  clip-path: polygon(
    50% 0%,
    57% 43%,
    100% 50%,
    57% 57%,
    50% 100%,
    43% 57%,
    0% 50%,
    43% 43%
  );
  filter: drop-shadow(0 0 5px rgba(0, 217, 255, 0.85));
  animation: cb-twinkle 2.8s ease-in-out infinite;
}

.cb-orbit--a .cb-star {
  left: 21px;
  top: 0;
}

.cb-orbit--b .cb-star {
  left: -16px;
  top: 5px;
  width: 5.5px;
  height: 5.5px;
  margin: -2.75px 0 0 -2.75px;
  animation-duration: 3.6s;
  animation-delay: -1.4s;
}

@keyframes cb-orbit {
  to {
    transform: rotate(360deg);
  }
}

@keyframes cb-orbit-reverse {
  to {
    transform: rotate(-360deg);
  }
}

@keyframes cb-twinkle {
  0%,
  100% {
    opacity: 0.55;
  }
  50% {
    opacity: 1;
  }
}

.cb-cursor[data-state="interactive"] .cb-ring {
  transform: scale(1.45);
  border-color: rgba(0, 217, 255, 0.8);
  box-shadow:
    0 0 0 1px rgba(4, 8, 24, 0.4),
    0 0 22px rgba(0, 217, 255, 0.6),
    inset 0 0 14px rgba(0, 217, 255, 0.32);
}

.cb-cursor[data-state="interactive"] .cb-bloom,
.cb-cursor[data-state="card"] .cb-bloom {
  opacity: 1;
  transform: scale(1.2);
}

.cb-cursor[data-state="card"] .cb-ring {
  transform: scale(1.3);
  border-top-color: rgba(255, 255, 255, 1);
}

.cb-cursor[data-state="text"] .cb-ring {
  transform: scale(0.55);
  opacity: 0.3;
}

.cb-cursor[data-state="text"] .cb-bloom {
  opacity: 0.2;
}

.cb-cursor[data-state="text"] .cb-orbit {
  opacity: 0;
  animation-play-state: paused;
}

.cb-cursor[data-pressed="true"] .cb-ring {
  transform: scale(0.85);
}

@media (prefers-reduced-motion: reduce) {
  .cb-cursor,
  .cb-trail {
    display: none;
  }
}
`;

const CursorEffects = ({ active }: { active: boolean }) => {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => setEnabled(finePointer.matches && !reduceMotion.matches);
    sync();

    finePointer.addEventListener("change", sync);
    reduceMotion.addEventListener("change", sync);
    return () => {
      finePointer.removeEventListener("change", sync);
      reduceMotion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !active) return;

    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const streaks: Streak[] = [];

    let pointerX = 0;
    let pointerY = 0;
    let haloX = 0;
    let haloY = 0;
    let lastX = 0;
    let lastY = 0;
    let dirX = 1;
    let dirY = 0;
    let travelled = 0;
    let inside = false;
    let textMode = false;
    let frame = 0;
    let lastTime = 0;

    const drawSparkle = (x: number, y: number, radius: number, alpha: number) => {
      const inner = radius * 0.19;
      ctx.beginPath();
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + inner, y - inner);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x + inner, y + inner);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - inner, y + inner);
      ctx.lineTo(x - radius, y);
      ctx.lineTo(x - inner, y - inner);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    };

    const drawStreak = (streak: Streak) => {
      const t = streak.age / streak.life;
      const fade = Math.pow(1 - t, 1.7);
      const length = streak.length * (0.55 + 0.45 * (1 - t));
      const tailX = streak.x - Math.cos(streak.angle) * length;
      const tailY = streak.y - Math.sin(streak.angle) * length;

      const tail = ctx.createLinearGradient(tailX, tailY, streak.x, streak.y);
      tail.addColorStop(0, "rgba(0, 217, 255, 0)");
      tail.addColorStop(0.45, `rgba(0, 217, 255, ${(0.22 * fade).toFixed(3)})`);
      tail.addColorStop(0.85, `rgba(190, 246, 255, ${(0.6 * fade).toFixed(3)})`);
      tail.addColorStop(1, `rgba(255, 255, 255, ${(0.9 * fade).toFixed(3)})`);

      ctx.strokeStyle = tail;
      ctx.lineWidth = streak.width * (1 - 0.35 * t);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(streak.x, streak.y);
      ctx.stroke();

      const glowRadius = 9 + 4 * (1 - t);
      const glow = ctx.createRadialGradient(
        streak.x,
        streak.y,
        0,
        streak.x,
        streak.y,
        glowRadius,
      );
      glow.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`);
      glow.addColorStop(0.3, `rgba(0, 217, 255, ${(0.55 * fade).toFixed(3)})`);
      glow.addColorStop(1, "rgba(0, 217, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(streak.x, streak.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      drawSparkle(streak.x, streak.y, 3.2 + 3 * (1 - t), fade);
    };

    const tick = (time: number) => {
      const dt = lastTime ? Math.min(time - lastTime, 48) : 16.7;
      lastTime = time;

      haloX += (pointerX - haloX) * 0.5;
      haloY += (pointerY - haloY) * 0.5;
      const settled =
        Math.abs(pointerX - haloX) < 0.25 && Math.abs(pointerY - haloY) < 0.25;
      if (settled) {
        haloX = pointerX;
        haloY = pointerY;
      }
      root.style.transform = `translate3d(${haloX.toFixed(2)}px, ${haloY.toFixed(2)}px, 0)`;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (let i = streaks.length - 1; i >= 0; i -= 1) {
        const streak = streaks[i];
        streak.age += dt;
        if (streak.age >= streak.life) {
          streaks.splice(i, 1);
          continue;
        }
        streak.x += streak.vx * dt;
        streak.y += streak.vy * dt;
        drawStreak(streak);
      }

      ctx.globalCompositeOperation = "source-over";

      if ((streaks.length > 0 || !settled) && !document.hidden) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        lastTime = 0;
        if (streaks.length === 0) ctx.clearRect(0, 0, width, height);
      }
    };

    const schedule = () => {
      if (!frame && !document.hidden) {
        lastTime = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    /**
     * Emits a randomised train of 2-4 stars behind the pointer along the
     * direction of travel, scattered across it, so the trail has depth both
     * horizontally and vertically instead of reading as one thin streak.
     */
    const spawnTrain = (dx: number, dy: number, speed: number) => {
      const base = Math.atan2(dy, dx);
      const across = base + Math.PI / 2;
      const count =
        TRAIN_MIN + Math.floor(Math.random() * (TRAIN_MAX - TRAIN_MIN + 1));
      const pace = Math.min(1.7, 0.6 + speed / 800);

      for (let i = 0; i < count; i += 1) {
        if (streaks.length >= MAX_STREAKS) return;

        const back = 4 + Math.random() * 56;
        const side = (Math.random() - 0.5) * 18;
        const drift = (Math.random() - 0.5) * 0.36;
        const velocity = (0.055 + Math.random() * 0.085) * pace;

        streaks.push({
          x: pointerX - Math.cos(base) * back + Math.cos(across) * side,
          y: pointerY - Math.sin(base) * back + Math.sin(across) * side,
          vx: Math.cos(base + drift) * velocity,
          vy: Math.sin(base + drift) * velocity,
          angle: base + (Math.random() - 0.5) * 0.2,
          length: 50 + Math.random() * 66,
          width: 1.1 + Math.random() * 1.1,
          life: 460 + Math.random() * 280,
          age: 0,
        });
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const x = event.clientX;
      const y = event.clientY;

      if (!inside) {
        inside = true;
        haloX = x;
        haloY = y;
        lastX = x;
        lastY = y;
        root.classList.add("cb-visible");
      }

      const dx = x - lastX;
      const dy = y - lastY;
      const distance = Math.hypot(dx, dy);

      pointerX = x;
      pointerY = y;
      lastX = x;
      lastY = y;

      if (distance > 0.5) {
        dirX = dx / distance;
        dirY = dy / distance;
        travelled += distance;

        if (!textMode) {
          const step = distance > 26 ? 12 : 22;
          while (travelled >= step && streaks.length < MAX_STREAKS) {
            travelled -= step;
            spawnTrain(dirX, dirY, distance);
          }
          if (travelled > step * 3) travelled = 0;
        } else {
          travelled = 0;
        }
      }

      schedule();
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        root.dataset.state = "default";
        textMode = false;
        return;
      }

      const field = target.closest(
        "input, textarea, select, [contenteditable='true'], [contenteditable='']",
      );
      const card = target.closest(".spotlight-card, .liquid-glass");
      const interactive = target.closest("a, button, [role='button'], summary, label");

      textMode = field !== null;
      root.dataset.state = textMode
        ? "text"
        : card
          ? "card"
          : interactive
            ? "interactive"
            : "default";
    };

    const onLeave = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      inside = false;
      root.classList.remove("cb-visible");
    };

    const onEnter = () => {
      if (inside) root.classList.add("cb-visible");
    };

    const onPress = () => {
      root.dataset.pressed = "true";
    };

    const onRelease = () => {
      delete root.dataset.pressed;
    };

    const onVisibility = () => {
      if (!document.hidden) {
        schedule();
        return;
      }
      streaks.length = 0;
      ctx.clearRect(0, 0, width, height);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      root.classList.remove("cb-visible");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerout", onLeave, { passive: true });
    window.addEventListener("pointerdown", onPress, { passive: true });
    window.addEventListener("pointerup", onRelease, { passive: true });
    window.addEventListener("pointerenter", onEnter);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerout", onLeave);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled, active]);

  if (!enabled || !active) return null;

  return (
    <>
      <style>{CURSOR_STYLES}</style>
      <canvas ref={canvasRef} className="cb-trail" aria-hidden="true" />
      <div ref={rootRef} className="cb-cursor" data-state="default" aria-hidden="true">
        <div className="cb-bloom" />
        <div className="cb-ring" />
        <div className="cb-orbit cb-orbit--a">
          <span className="cb-star" />
        </div>
        <div className="cb-orbit cb-orbit--b">
          <span className="cb-star" />
        </div>
      </div>
    </>
  );
};

export default CursorEffects;
