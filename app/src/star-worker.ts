import { starColor } from "./stars";

// The star field runs on its own thread through OffscreenCanvas so context
// creation and drawing never block the page. The shader math matches the
// original main-thread renderer.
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
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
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
    stars.set(
      [
        ring * Math.cos(theta),
        ring * Math.sin(theta),
        radius * z,
        Math.random(),
        0.6 + Math.random() * 0.4,
        0.8 + Math.random() * 1.8,
        Math.random() * Math.PI * 2,
        (rgb >> 16) / 255,
        ((rgb >> 8) & 255) / 255,
        (rgb & 255) / 255,
      ],
      i * stride,
    );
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

type Renderer = ReturnType<typeof createField>;
let surface: OffscreenCanvas;
let gl: WebGLRenderingContext;
let field: Renderer;
let width = 1;
let height = 1;
let raf = 0;
let elapsed = 0;
let last = 0;
let running = false;

function paint() {
  surface.width = Math.max(1, width);
  surface.height = Math.max(1, height);
  field?.resize(surface.width, surface.height);
  field?.draw(elapsed);
}

function tick(now: number) {
  elapsed += Math.min((now - last) / 1000, 0.05);
  last = now;
  field?.draw(elapsed);
  raf = requestAnimationFrame(tick);
}

function resume() {
  cancelAnimationFrame(raf);
  if (!running || !field || !gl || gl.isContextLost()) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

self.onmessage = (event: MessageEvent) => {
  const message = event.data;
  if (message.type === "probe") {
    try {
      const probe = new OffscreenCanvas(1, 1).getContext("webgl", {
        antialias: false,
        depth: false,
      });
      self.postMessage({ type: probe ? "ready" : "unsupported" });
      probe?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      self.postMessage({ type: "unsupported" });
    }
    return;
  }
  if (message.type === "init") {
    surface = message.canvas;
    width = message.width;
    height = message.height;
    gl = surface.getContext("webgl", { antialias: false, depth: false })!;
    field = createField(gl);
    surface.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
    });
    surface.addEventListener("webglcontextrestored", () => {
      field = createField(gl);
      paint();
      resume();
    });
    paint();
    self.postMessage({ type: "painted" });
    return;
  }
  if (message.type === "resize") {
    width = message.width;
    height = message.height;
    if (surface && field) paint();
    return;
  }
  if (message.type === "start") {
    if (running) return;
    running = true;
    resume();
    return;
  }
  if (message.type === "stop") {
    running = false;
    cancelAnimationFrame(raf);
  }
};
