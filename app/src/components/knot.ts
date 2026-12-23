// A trefoil swept by a circular profile. The shader derives its moving frame
// from the curve, so dragging changes the actual surface normals and reflections.
const vertex = `#version 300 es
uniform vec3 angles;
out vec3 normal, tangent;
out float phase, depth;
vec3 curve(float t){
  return vec3(sin(t) + 2.*sin(2.*t), cos(t) - 2.*cos(2.*t), -1.1*sin(3.*t));
}
mat2 rotation(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 orient(vec3 p){
  p.yz = rotation(angles.x)*p.yz;
  p.xz = rotation(angles.y)*p.xz;
  p.xy = rotation(angles.z)*p.xy;
  return p;
}
void main(){
  float u = float(gl_VertexID / 97) / 576.;
  float v = float(gl_VertexID % 97) / 96.;
  float t = 6.2831853*u;
  vec3 center = curve(t);
  vec3 T = normalize(curve(t+.001)-curve(t-.001));
  vec3 B = normalize(cross(T,vec3(0.,0.,1.)));
  vec3 N = cos(v*6.2831853)*B + sin(v*6.2831853)*cross(B,T);
  vec3 p = orient(center + N*.77);
  normal = orient(N);
  tangent = orient(T);
  phase = u*312.;
  depth = p.z;
  gl_Position = vec4(p.xy/4.14, -p.z/5., 1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal, tangent;
in float phase, depth;
out vec4 color;
float strip(float x, float width){
  return exp(-x*x/(width*width));
}
void main(){
  vec3 n = normalize(normal);
  // Fade grooves below pixel resolution so the far edge never aliases.
  float detail = 1.-smoothstep(.28,.7,fwidth(phase));
  float rib = sin(6.2831853*phase);
  vec3 ns = normalize(n + tangent*.083*rib*detail);
  vec3 r = reflect(vec3(0,0,-1),ns);
  float band = dot(r,vec3(-.38,.87,.31));
  float soft = dot(n,vec3(-.45,.79,.36));
  float rim = pow(1.-abs(n.z),2.);
  vec3 base = mix(vec3(.085,.053,.21),vec3(.48,.39,.92),.5+.48*soft);
  base += vec3(.19,.13,.22)*sin(5.*band+.4);
  base += vec3(.18,.32,.48)*strip(band+.68,.23);
  base += vec3(.52,.42,.56)*strip(band-.6,.42);
  base += vec3(.39,.49,.39)*strip(band-.61,.12);
  base += vec3(.57,.47,.5)*strip(band+.94,.065);
  base += vec3(.24,.22,.55)*strip(r.x-.9,.12);
  base += vec3(.47,.32,.36)*strip(r.x+.95,.10);
  base += vec3(.69,.65,.88)*rim;
  base *= .50+.50*smoothstep(-1.6,1.3,depth);
  base *= 1.-.29*detail*pow(.5+.5*cos(phase*6.2831853),3.);
  color = vec4(base,1.);
}`;

export function knotRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: true });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return;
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
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const angles = gl.getUniformLocation(program, "angles");
  const index = gl.createBuffer();
  const triangles = new Uint16Array(576 * 96 * 6);
  for (let row = 0, i = 0; row < 576; row++) {
    for (let col = 0; col < 96; col++) {
      const a = row * 97 + col;
      triangles.set([a, a + 1, a + 97, a + 97, a + 1, a + 98], i);
      i += 6;
    }
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
  return {
    draw(x: number, y: number, z: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angles, x, y, z);
      gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(index);
      gl.deleteProgram(program);
    },
  };
}
