/**
 * Liquid-chrome look shared by the hero and the intro icon: a raymarched scene
 * (WebGL2) rendered through an ASCII pass, then fully inverted.
 */
const CHROME = {
  sky: "#3a4256", floor: "#000000", light: "#ffffff", bands: 0.52, gloss: 0.91,
} as const;

const ASCII = {
  cell: 6, contrast: 1.44, bright: 0.5, chars: " ./\\|X#",
  /** how dark the characters are in shaded areas, 0 to 1: higher = more solid */ ink: 0.9,
  invert: true, /** flips the whole final image (white page, dark glyphs) */ invertOutput: true,
};

/** Scene samples per ASCII cell, per axis. The ASCII pass averages them, so keep it at 2. */
const SAMPLES = 2;

export const float = (n: number) => n.toFixed(5);
export const vec3 = (h: string) => `vec3(${[1, 3, 5].map((i) => float(parseInt(h.slice(i, i + 2), 16) / 255)).join()})`;


export interface AsciiFrame {
  /** seconds of visible animation; stays still under reduced motion */ clock: number;
  aspect: number;
  /** smoothed pointer relative to the host, -1 to 1 inside it */ x: number; y: number;
  reduced: boolean;
}

export interface AsciiScene {
  /** scene fragment shader, see SCENE_HEAD, CHROME_GLSL and TONEMAP */ frag: string;
  /** sets the scene's own uniforms, once per frame */
  frame(gl: WebGL2RenderingContext, u: Record<string, WebGLUniformLocation | null>, f: AsciiFrame): void;
  /** from the host width; lower = denser characters */ bright?(width: number): number;
  /** 0 to 1, higher = darker characters in shaded areas */ ink?: number;
  /** pointer smoothing time, in seconds */ follow?: number;
  /** character cell size in CSS px, from the host width */ cell?(width: number): number;
  /** black squares on parts of the background */ squares?: boolean;
  /** print the fine linework as black squares */ darkLines?: boolean;
}

export const SCENE_HEAD = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 u_res;uniform float u_px;
const float BANDS=${float(CHROME.bands)},GLOSS=${float(CHROME.gloss)};
const vec3 SKY=${vec3(CHROME.sky)},FLOOR=${vec3(CHROME.floor)},LIGHT=${vec3(CHROME.light)};
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}`;

/** Include after defining `float map(vec3 p)`. */
export const CHROME_GLSL = `
vec3 nrm(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 env(vec3 r){vec3 c=mix(FLOOR,SKY,smoothstep(-.35,.5,r.y));
 c+=LIGHT*1.6*smoothstep(.08,0.,abs(r.x-.35)-.12)*smoothstep(-.1,.5,r.y)*BANDS;
 c+=LIGHT*1.2*smoothstep(.08,0.,abs(r.x+.7)-.05)*smoothstep(0.,.6,r.y)*BANDS;
 c+=LIGHT*smoothstep(.8,.97,r.y)*1.4;
 c+=LIGHT*exp(-abs(r.y+.05)*25.)*.5*BANDS;return c;}
vec3 chrome(vec3 N,vec3 rd){vec3 R=reflect(rd,N);float fr=pow(1.-max(dot(N,-rd),0.),3.);
 vec3 col=env(R)*.25*(.3+fr);
 col+=smoothstep(.35,.55,R.y)*smoothstep(-.9,-.2,R.x)*smoothstep(.95,.7,R.y)*GLOSS*.5;
 col+=pow(max(dot(R,normalize(vec3(-.55,.85,.6))),0.),120.)*2.5*GLOSS;return col;}`;
export const TONEMAP = `o=vec4(mix(clamp(col,0.,1.),1.-exp(-col*1.25),.6),1);`;

const QUAD = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
/** GLSL `stroke(k, p)`: distance to a character drawn inside a black square. */
export const STROKES = `// the hand's characters as strokes, same shapes as asciiDots.ts (y goes down)
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float stroke(int k,vec2 p){
 if(k==0)return seg(p,vec2(.28,.86),vec2(.72,.14));
 if(k==1)return seg(p,vec2(.28,.14),vec2(.72,.86));
 if(k==2)return seg(p,vec2(.5,.1),vec2(.5,.9));
 if(k==3)return min(seg(p,vec2(.22,.16),vec2(.78,.84)),seg(p,vec2(.78,.16),vec2(.22,.84)));
 vec2 q=abs(p-.5);return min(max(abs(q.x-.14),q.y-.38),max(abs(q.y-.12),q.x-.36));}`;
const ASCII_FRAG = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D uS,uA;uniform vec2 uG;uniform float uC,uN,uInk,uCon,uBr,uInv,uOut,uSq,uMany;
// integer hash: the usual sin() one is too coarse on the GPU for small chances
float hash(vec2 p){highp uvec2 q=uvec2(p)*uvec2(1597334673u,3812015801u);return float((q.x^q.y)*1597334673u)/4294967295.;}
${STROKES}
void main(){vec2 fc=gl_FragCoord.xy;vec2 cell=floor(fc/uC);
 // four taps on the cell's corners: a soft blur a bit wider than the cell, which keeps outlines solid
 vec2 q=cell+.5;vec3 c=.25*(texture(uS,(q+vec2(-.5,-.5))/uG).rgb+texture(uS,(q+vec2(.5,-.5))/uG).rgb+texture(uS,(q+vec2(-.5,.5))/uG).rgb+texture(uS,(q+vec2(.5,.5))/uG).rgb);
 float l=dot(c,vec3(.299,.587,.114));l=clamp((l-.5)*uCon+.5+uBr,0.,1.);if(uInv>.5)l=1.-l;
 // alpha below 1 is fine linework: read unblurred, capped at the "|" glyph
 l=max(l,(1.-texture(uS,q/uG).a)*.67);
 float idx=floor(l*(uN-1.)+.5);vec2 g=fract(fc/uC);g.y=1.-g.y;
 float m=texture(uA,vec2((idx+g.x)/uN,g.y)).r;
 // black squares one character big, with a white character inside
 vec2 mid=(cell+.5)/uG;
 // anywhere on the background (orbs are in front), sparse, and fading out around the text in the middle
 float away=smoothstep(.28,.55,length((mid-.5)*vec2(1.,1.3)));
 // a few seeds also take the cell to their right or below, making clumps of 2 or 3
 float chance=.008*uMany*away;vec2 left=cell-vec2(1,0),above=cell+vec2(0,1),seed=vec2(-1);
 if(hash(cell)<chance)seed=cell;
 else if(hash(left)<chance&&hash(left+11.)<.3)seed=left;
 else if(hash(above)<chance&&hash(above+13.)<.3)seed=above;
 if(uSq>.5&&uSq<1.5&&texture(uS,mid).a>.995&&seed.x>=0.){
  // a black square with a white character, or for some a white cell with a black one
  bool white=hash(seed+3.)<.35; // the whole clump shares it
  float d=stroke(int(hash(cell+7.)*(white?5.:4.)),g); // # only on white: it would fill a black square
  float line=clamp(((white?.085:.065)-d)*uC+.5,0.,1.);
  o=vec4(vec3(white?1.-line:line),1);return;}
 // the falling icons (alpha below 1) print dark: mostly black squares, the rest black characters
 if(uSq>1.5&&texture(uS,(cell+.5)/uG).a<.5){
  bool solid=hash(cell)<.2;
  float line=clamp(((solid?.065:.085)-stroke(int(hash(cell+7.)*4.),g))*uC+.5,0.,1.);
  o=vec4(vec3(solid?line:1.-line),1);return;}
 vec3 r=vec3(dot(c,vec3(.299,.587,.114))/max(max(max(c.r,c.g),c.b),max(1.-uInk,.004))*m);if(uOut>.5)r=1.-r;o=vec4(r,1);}`;

/** The characters in a row, lightest first. Leaves the texture bound to the active unit. */
export function createGlyphAtlas(gl: WebGL2RenderingContext) {
  const glyphs = [...ASCII.chars], G = 48;
  const texture = gl.createTexture(), c = document.createElement("canvas");
  c.width = G * glyphs.length; c.height = G;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, G);
  x.fillStyle = "#fff"; x.font = `bold ${G * 0.82}px ui-monospace,Menlo,Consolas,monospace`;
  x.textAlign = "center"; x.textBaseline = "middle";
  glyphs.forEach((ch, i) => x.fillText(ch, i * G + G / 2, G / 2 + 2));
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  return { texture, count: glyphs.length };
}

export function createAsciiRenderer(canvas: HTMLCanvasElement, host: HTMLElement, def: AsciiScene): (() => void) | null {
  const ink = def.ink ?? ASCII.ink, follow = def.follow ?? 3;
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;

  const sh = (t: number, src: string) => {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, src);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o) || "shader");
    return o;
  };
  const prog = (f: string) => {
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, QUAD));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "link");
    const u: Record<string, WebGLUniformLocation | null> = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i)!.name.replace(/\[0\]$/, "");
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };

  let scene, ascii;
  try {
    scene = prog(def.frag);
    ascii = prog(ASCII_FRAG);
  } catch (e) {
    console.warn("[ascii] WebGL effect unavailable:", e);
    return null;
  }
  const vao = gl.createVertexArray();

  const { texture: atlas, count: glyphCount } = createGlyphAtlas(gl);

  // offscreen target for the scene: only SAMPLES x SAMPLES pixels per ASCII cell
  const fbo = gl.createFramebuffer(), tex = gl.createTexture();
  let W = 0, H = 0, cell = 0, cols = 0, rows = 0;
  const fit = () => {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    const c = Math.round((def.cell?.(r.width) ?? ASCII.cell) * dpr);
    if (w === W && h === H && c === cell) return;
    W = w; H = h; cell = c; canvas.width = W; canvas.height = H;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols * SAMPLES, rows * SAMPLES, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  };

  // pointer, smoothed with a critically damped spring
  const ptr = { x: 0, y: 0 }, sx = { v: 0, vel: 0 }, sy = { v: 0, vel: 0 };
  const spring = (e: { v: number; vel: number }, t: number, s: number, dt: number) => {
    if (dt <= 0) return;
    const a = 2 / s, r = a * dt, u = 1 / (1 + r + 0.48 * r * r + 0.235 * r * r * r), l = e.v - t, n = (e.vel + a * l) * dt;
    e.vel = (e.vel - a * n) * u; e.v = t + (l + n) * u;
  };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = 1 - ((e.clientY - r.top) / r.height) * 2;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let clock = 0, last: number | null = null, raf = 0, visible = true;

  const render = () => {
    fit();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, cols * SAMPLES, rows * SAMPLES);
    gl.useProgram(scene.p);
    const u = scene.u;
    gl.uniform2f(u.u_res, W, H);
    gl.uniform1f(u.u_px, cell / SAMPLES);
    def.frame(gl, u, { clock, aspect: W / H, x: sx.v, y: sy.v, reduced: reduced.matches });
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(ascii.p);
    const a = ascii.u;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(a.uS, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(a.uA, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(a.uG, cols, rows);
    gl.uniform1f(a.uC, cell);
    gl.uniform1f(a.uN, glyphCount);
    gl.uniform1f(a.uInk, ink);
    gl.uniform1f(a.uCon, ASCII.contrast);
    gl.uniform1f(a.uBr, def.bright?.(host.clientWidth) ?? ASCII.bright);
    gl.uniform1f(a.uInv, ASCII.invert ? 1 : 0);
    gl.uniform1f(a.uOut, ASCII.invertOutput ? 1 : 0);
    gl.uniform1f(a.uSq, def.darkLines ? 2 : def.squares ? 1 : 0);
    gl.uniform1f(a.uMany, host.clientWidth < 640 ? 3 : 1); // more squares on phones
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (t: number) => {
    const dt = last === null ? 0 : Math.min((t - last) / 1000, 0.1);
    last = t;
    if (!reduced.matches) clock += dt;
    spring(sx, ptr.x, follow, dt);
    spring(sy, ptr.y, follow, dt);
    render();
    raf = visible && !reduced.matches ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (!raf) { last = null; raf = requestAnimationFrame(loop); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
  io.observe(host);
  const ro = new ResizeObserver(() => { if (!raf) render(); });
  ro.observe(host);
  reduced.addEventListener("change", start);
  if (!reduced.matches) canvas.animate({ opacity: [0, 1] }, { duration: 750, easing: "ease-out" });
  start();

  return () => {
    stop(); io.disconnect(); ro.disconnect();
    reduced.removeEventListener("change", start);
    window.removeEventListener("pointermove", onMove);
  };
}
