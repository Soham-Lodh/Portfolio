import { starColor } from "../stars";
import { useEffect, useRef } from "react";

// Keep the original spherical distribution, 75° camera at (0, 1.5, 4) and
// additive glow. Only time changes per frame. The GPU rotates and lights
// the static points without a second JS download or per-frame buffer uploads.
const vertex = `
attribute vec3 position, star;
attribute vec4 light;
uniform float time, aspect, scale;
varying lowp vec3 tint;
void main() {
  float yaw = time * 0.08;
  float pitch = sin(time * 0.12) * 0.18;
  vec3 p = position;
  p.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * p.xz;
  p.yz = mat2(cos(pitch), sin(pitch), -sin(pitch), cos(pitch)) * p.yz;
  vec3 eye = vec3(0., 1.5, 4.);
  vec3 back = normalize(eye);
  float depth = dot(eye - p, back);
  float y = dot(p.yz, vec2(back.z, -back.y));
  gl_Position = vec4(1.30323 * vec2(p.x / aspect, y), depth - 0.2, depth);
  gl_PointSize = clamp(scale / max(depth, 0.1), 1., 72.);
  float twinkle = 0.76 + 0.22 * sin(time * light.z + light.w);
  float flash = pow(max(0., sin(time * 0.7 + light.w)), 64.) * step(0.994, light.x);
  tint = star * light.y * (twinkle + flash);
}`;

const fragment = `
precision mediump float;
varying lowp vec3 tint;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.;
  float glow = 0.74 * (1. - smoothstep(0.1, 0.56, r)) + 0.26 * (1. - smoothstep(0.42, 1., r));
  gl_FragColor = vec4(tint * glow, glow) * 0.94;
}`;

function createField(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  const count = 3600;
  const stride = 10;
  const stars = new Float32Array(count * stride);
  for (let i = 0; i < count; i++) {
    const radius = 4.5 + Math.random() * 5.5;
    const theta = Math.random() * Math.PI * 2;
    const z = Math.random() * 2 - 1;
    const ring = radius * Math.sqrt(1 - z * z);
    const rgb = parseInt(starColor(i).slice(1), 16);
    stars.set([
      ring * Math.cos(theta), ring * Math.sin(theta), radius * z,
      Math.random(), 0.6 + Math.random() * 0.4,
      0.8 + Math.random() * 1.8, Math.random() * Math.PI * 2,
      (rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255,
    ], i * stride);
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, stars, gl.STATIC_DRAW);
  const bind = (name: string, size: number, offset: number) => {
    const index = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride * 4, offset * 4);
  };
  bind("position", 3, 0);
  bind("light", 4, 3);
  bind("star", 3, 7);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const aspect = gl.getUniformLocation(program, "aspect");
  const scale = gl.getUniformLocation(program, "scale");
  const time = gl.getUniformLocation(program, "time");
  return {
    resize(width: number, height: number) {
      gl.viewport(0, 0, width, height);
      gl.uniform1f(aspect, width / height);
      gl.uniform1f(scale, 0.034 * height * (844 / height) ** 0.6);
    },
    draw(seconds: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.POINTS, 0, gl.canvas.width < 768 ? count / 2 : count);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

// A WebGL-disabled browser still gets a rotating background. Paint one
// square star map and let CSS rotate it instead of running a CPU draw loop.
function paintFallback(el: HTMLCanvasElement) {
  const ctx = el.getContext("2d");
  if (!ctx) return;
  el.dataset.fallback = "";
  el.width = el.height = 1536;
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = starColor(i);
    ctx.globalAlpha = 0.22 + Math.random() * 0.6;
    const size = 0.6 + Math.random() ** 3 * 2;
    ctx.fillRect(Math.random() * el.width, Math.random() * el.height, size, size);
  }
  return () => {
    delete el.dataset.fallback;
    ctx.clearRect(0, 0, el.width, el.height);
  };
}

export default function ParticleCanvas({ active, reduced }: { active: boolean; reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const start = useRef<(() => void) | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const wanted = useRef(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    wanted.current = active && !reduced;
    let cleanup = () => {};
    const measure = () => ({
      width: Math.max(1, el.clientWidth),
      height: Math.max(1, el.clientHeight),
    });

    // Fallback renderer on this thread, used when a worker cannot own the
    // canvas or WebGL is unavailable.
    const setupMain = () => {
      const gl = el.getContext("webgl", { antialias: false, depth: false });
      if (!gl) {
        const clear = paintFallback(el);
        cleanup = () => clear?.();
        return;
      }

      let field = createField(gl);
      let raf = 0;
      let elapsed = 0;
      let last = 0;
      let running = false;
      const resize = () => {
        el.width = Math.max(1, el.clientWidth);
        el.height = Math.max(1, el.clientHeight);
        field?.resize(el.width, el.height);
        field?.draw(elapsed);
      };
      const tick = (now: number) => {
        elapsed += Math.min((now - last) / 1000, 0.05);
        last = now;
        field?.draw(elapsed);
        raf = requestAnimationFrame(tick);
      };
      const resume = () => {
        cancelAnimationFrame(raf);
        if (!running || document.hidden || !field || gl.isContextLost()) return;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };
      const lost = (event: Event) => {
        event.preventDefault();
        cancelAnimationFrame(raf);
      };
      const restore = () => {
        field = createField(gl);
        resize();
        resume();
      };
      // Paint once under the opaque signature and reuse that frame during
      // the dissolve. No continuous GPU work while the intro covers the page.
      resize();
      start.current = () => {
        running = true;
        resume();
      };
      stop.current = () => {
        running = false;
        cancelAnimationFrame(raf);
      };
      window.addEventListener("resize", resize);
      document.addEventListener("visibilitychange", resume);
      el.addEventListener("webglcontextlost", lost);
      el.addEventListener("webglcontextrestored", restore);
      cleanup = () => {
        start.current = stop.current = null;
        window.removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", resume);
        el.removeEventListener("webglcontextlost", lost);
        el.removeEventListener("webglcontextrestored", restore);
        cancelAnimationFrame(raf);
        field?.dispose();
      };
      if (wanted.current) start.current?.();
    };

    // A dedicated worker owns the WebGL context when the browser allows it,
    // so context creation and shader setup never block the page. The worker
    // probes support before the canvas is transferred.
    if (
      typeof Worker !== "undefined" &&
      typeof OffscreenCanvas !== "undefined" &&
      "transferControlToOffscreen" in el
    ) {
      const worker = new Worker(new URL("../star-worker.ts", import.meta.url), {
        type: "module",
      });
      let disposed = false;
      let live = false;
      const onResize = () => {
        if (live) worker.postMessage({ type: "resize", ...measure() });
      };
      const endWorker = () => {
        disposed = true;
        window.removeEventListener("resize", onResize);
        worker.terminate();
        start.current = stop.current = null;
      };
      const fallback = () => {
        if (disposed || live) return;
        endWorker();
        setupMain();
      };
      worker.onmessage = (event: MessageEvent) => {
        const type = event.data?.type;
        if (type === "painted") {
          // The first frame is on screen before the signature lifts.
          if (document.querySelector(".signature-intro")) el.dataset.painted = "1";
          return;
        }
        if (disposed) return;
        if (type === "unsupported") return fallback();
        if (type !== "ready") return;
        try {
          const surface = el.transferControlToOffscreen();
          live = true;
          worker.postMessage({ type: "init", canvas: surface, ...measure() }, [surface]);
          if (wanted.current) worker.postMessage({ type: "start" });
          window.addEventListener("resize", onResize);
          start.current = () => worker.postMessage({ type: "start" });
          stop.current = () => worker.postMessage({ type: "stop" });
        } catch {
          fallback();
        }
      };
      worker.onerror = fallback;
      cleanup = endWorker;
      worker.postMessage({ type: "probe" });
      return () => cleanup();
    }

    setupMain();
    return () => cleanup();
  }, []);

  useEffect(() => {
    wanted.current = active && !reduced;
    if (wanted.current) start.current?.();
    else stop.current?.();
  }, [active, reduced]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvas} className="star-field h-full w-full" data-active={active} />
    </div>
  );
}
