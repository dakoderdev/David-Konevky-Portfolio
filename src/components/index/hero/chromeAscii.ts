/**
 * Hero background: liquid-chrome metaballs (raymarched, WebGL2) rendered
 * through an ASCII pass, then fully inverted. Ported from the effect playground.
 */
const S = {
  count: 7, size: 0.88, smooth: 0.63, speed: 0.3, follow: true,
  sky: "#3a4256", floor: "#000000", light: "#ffffff",
  bands: 0.52, gloss: 0.91, bgA: "#000000", bgB: "#ffffff", shadow: 0.35,
} as const;

const ASCII = {
  cell: 6, contrast: 1.44, bright: 0.5, chars: " ./\\|X#",
  /** how dark the characters are in shaded areas, 0 to 1: higher = more solid */ ink: 0.9,
  invert: true, /** flips the whole final image (white page, dark glyphs) */ invertOutput: true,
};

/** Scene samples per ASCII cell, per axis. The ASCII pass averages them, so keep it at 2. */
const SAMPLES = 2;
const MAX_BALLS = S.count + 1; // + the one that follows the cursor

const float = (n: number) => n.toFixed(5);
const vec3 = (h: string) => `vec3(${[1, 3, 5].map((i) => float(parseInt(h.slice(i, i + 2), 16) / 255)).join()})`;

// Settings are baked in as constants. Ball positions are computed once per frame in JS.
const FRAG = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 u_res;uniform float u_px;
uniform vec4 u_balls[${MAX_BALLS}];uniform int u_n; // xyz = center, w = radius
const float SMOOTH=${float(S.smooth)},BANDS=${float(S.bands)},GLOSS=${float(S.gloss)},SHADOW=${float(S.shadow)};
const vec3 SKY=${vec3(S.sky)},FLOOR=${vec3(S.floor)},LIGHT=${vec3(S.light)},BG_A=${vec3(S.bgA)},BG_B=${vec3(S.bgB)};
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float map(vec3 p){float d=1e5;for(int i=0;i<u_n;i++)d=smin(d,length(p-u_balls[i].xyz)-u_balls[i].w,SMOOTH);return d;}
vec3 nrm(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 env(vec3 r){vec3 c=mix(FLOOR,SKY,smoothstep(-.35,.5,r.y));
 c+=LIGHT*1.6*smoothstep(.08,0.,abs(r.x-.35)-.12)*smoothstep(-.1,.5,r.y)*BANDS;
 c+=LIGHT*1.2*smoothstep(.08,0.,abs(r.x+.7)-.05)*smoothstep(0.,.6,r.y)*BANDS;
 c+=LIGHT*smoothstep(.8,.97,r.y)*1.4;
 c+=LIGHT*exp(-abs(r.y+.05)*25.)*.5*BANDS;return c;}
void main(){vec2 fc=gl_FragCoord.xy*u_px,p=(fc-.5*u_res)/u_res.y;
 vec3 ro=vec3(0,0,8.),rd=normalize(vec3(p,-2.2));
 // every ball lives within |z| < 2.3, so only march through that slab
 float t=5.7/-rd.z,tEnd=10.3/-rd.z,mind=1e5;bool hit=false;
 for(int i=0;i<48;i++){float d=map(ro+rd*t);mind=min(mind,d);if(d<.005){hit=true;break;}t+=d;if(t>tEnd)break;}
 vec3 col;
 if(!hit){col=mix(BG_B,BG_A,fc.y/u_res.y)*(1.-.25*length(p*vec2(.6,.9)));col*=1.-SHADOW*exp(-max(mind,0.)*3.);}
 else{vec3 N=nrm(ro+rd*t),R=reflect(rd,N);float fr=pow(1.-max(dot(N,-rd),0.),3.);
  col=env(R)*.25*(.3+fr);
  col+=smoothstep(.35,.55,R.y)*smoothstep(-.9,-.2,R.x)*smoothstep(.95,.7,R.y)*GLOSS*.5;
  col+=pow(max(dot(R,normalize(vec3(-.55,.85,.6))),0.),120.)*2.5*GLOSS;}
 o=vec4(mix(clamp(col,0.,1.),1.-exp(-col*1.25),.6),1);}`;
const QUAD = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const ASCII_FRAG = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D uS,uA;uniform vec2 uG;uniform float uC,uN,uInk,uCon,uBr,uInv,uOut;
void main(){vec2 fc=gl_FragCoord.xy;vec2 cell=floor(fc/uC);
 // four taps on the cell's corners: a soft blur a bit wider than the cell, which keeps outlines solid
 vec2 q=cell+.5;vec3 c=.25*(texture(uS,(q+vec2(-.5,-.5))/uG).rgb+texture(uS,(q+vec2(.5,-.5))/uG).rgb+texture(uS,(q+vec2(-.5,.5))/uG).rgb+texture(uS,(q+vec2(.5,.5))/uG).rgb);
 float l=dot(c,vec3(.299,.587,.114));l=clamp((l-.5)*uCon+.5+uBr,0.,1.);if(uInv>.5)l=1.-l;
 float idx=floor(l*(uN-1.)+.5);vec2 g=fract(fc/uC);g.y=1.-g.y;
 float m=texture(uA,vec2((idx+g.x)/uN,g.y)).r;
 vec3 r=c/max(max(max(c.r,c.g),c.b),max(1.-uInk,.004))*m;if(uOut>.5)r=1.-r;o=vec4(r,1);}`;

export function initChromeAscii(canvas: HTMLCanvasElement, host: HTMLElement): (() => void) | null {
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
    scene = prog(FRAG);
    ascii = prog(ASCII_FRAG);
  } catch (e) {
    console.warn("[hero] WebGL effect unavailable:", e);
    return null;
  }
  const vao = gl.createVertexArray();

  // glyph atlas
  const glyphs = [...ASCII.chars];
  const atlas = gl.createTexture();
  {
    const G = 48, c = document.createElement("canvas");
    c.width = G * glyphs.length; c.height = G;
    const x = c.getContext("2d")!;
    x.fillStyle = "#000"; x.fillRect(0, 0, c.width, G);
    x.fillStyle = "#fff"; x.font = `bold ${G * 0.82}px ui-monospace,Menlo,Consolas,monospace`;
    x.textAlign = "center"; x.textBaseline = "middle";
    glyphs.forEach((ch, i) => x.fillText(ch, i * G + G / 2, G / 2 + 2));
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  }

  // offscreen target for the scene: only SAMPLES x SAMPLES pixels per ASCII cell
  const fbo = gl.createFramebuffer(), tex = gl.createTexture();
  let W = 0, H = 0, cell = 0, cols = 0, rows = 0;
  const fit = () => {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    const c = Math.round(ASCII.cell * dpr);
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

  // no cursor (touch screens) means no follower ball
  const cursor = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let clock = 0, last: number | null = null, raf = 0, visible = true;

  const balls = new Float32Array(MAX_BALLS * 4);
  const placeBalls = () => {
    const t = clock * S.speed * 0.35, asp = W / H;
    // narrow screens: tighter sideways orbits, taller vertical ones, smaller balls
    const k = Math.min(asp / 1.4, 1), ax = Math.min(2.2, asp * 1.36), ay = 1.75 - 0.45 * k, rs = 0.7 + 0.3 * k;
    for (let i = 0; i < S.count; i++) {
      const h = Math.sin(i * 12.9) * 43758.5; // pseudo-random size per ball
      balls.set([
        Math.sin(t * (0.7 + i * 0.13) + i * 2.1) * ax,
        Math.cos(t * (0.5 + i * 0.11) + i * 1.3) * ay,
        Math.sin(t * (0.6 + i * 0.07) + i) * 0.9,
        S.size * rs * (0.55 + 0.35 * (h - Math.floor(h))),
      ], i * 4);
    }
    if (!S.follow || !cursor.matches) return S.count;
    balls.set([sx.v * 3.4, sy.v * 2, 0.6, S.size * 0.6], S.count * 4);
    return S.count + 1;
  };

  const render = () => {
    fit();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, cols * SAMPLES, rows * SAMPLES);
    gl.useProgram(scene.p);
    const u = scene.u;
    gl.uniform2f(u.u_res, W, H);
    gl.uniform1f(u.u_px, cell / SAMPLES);
    gl.uniform1i(u.u_n, placeBalls());
    gl.uniform4fv(u.u_balls, balls);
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
    gl.uniform1f(a.uN, glyphs.length);
    gl.uniform1f(a.uInk, ASCII.ink);
    gl.uniform1f(a.uCon, ASCII.contrast);
    gl.uniform1f(a.uBr, ASCII.bright);
    gl.uniform1f(a.uInv, ASCII.invert ? 1 : 0);
    gl.uniform1f(a.uOut, ASCII.invertOutput ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (t: number) => {
    const dt = last === null ? 0 : Math.min((t - last) / 1000, 0.1);
    last = t;
    if (!reduced.matches) clock += dt;
    spring(sx, ptr.x, 3, dt);
    spring(sy, ptr.y, 3, dt);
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
