import { createGlyphAtlas, float, STROKES } from "../asciiRenderer";

/**
 * Project screenshots: printed with the hero's characters first, then liquid
 * blobs melt them into the real image. Hovering turns it all back into ASCII,
 * except for a liquid window that follows the pointer.
 * The canvas is an overlay, so the plain <img> is always there underneath.
 */
const S = {
  cell: 6, // px, character size (same as the hero)
  narrowCell: 5, // px, on images thinner than `narrow`
  narrow: 500,
  levels: 4, // tone steps the image is reduced to, so flat areas print flat (0 = off)
  solid: 0.15, // share of the dark blocks that print as black squares
  darkest: 0.75, // same, for the very darkest tone: big dark areas fill in instead of staying speckled
  threshold: true, // solid squares wherever the tone passes `solidFrom`, no dice: dark areas fill in cleanly (false = random, see solid / darkest)
  solidFrom: 0.75, // tone from which a block is a solid square
  edges: true, // strokes inside the squares follow the screenshot's edges instead of being random
  negatives: false, // print dark screenshots inverted so the page stays white (false = dark stays dark)
  windowShape: "blob" as "blob" | "square" | "round", // hover window: a shapeshifting blob, a square on the character grid, or a plain circle
  windowRim: "background" as "background" | "solid", // window edge: just where the ASCII stops, drawn like the rest of it, or a forced ring of black squares
  windowSpeckles: 0.14, // with a "background" rim: share of the edge cells that print as solid squares, to keep it readable on light images
  wobble: 0.28, // how far the blob's edge moves in and out, relative to its radius
  wobbleSpeed: 0.9, // how fast it changes shape
  group: 1, // characters per side of one tone block in the background, like the hand's dots per pixel (1 = off)
  print: 0.7, // s, characters appearing from top to bottom
  hold: 0.35, // s, the full ASCII image stays
  melt: 1.5, // s, blobs uncovering the image
  startRatio: 0.35, // visible fraction of the image that starts it
  pointerSize: 0.35, // window radius, relative to the image height
  pointerGrow: 0.18, // s, ASCII and window growing and shrinking on enter / leave
} as const;

const BLOBS = 5; // melt seeds
const TRAIL = 4; // pointer blobs, each one lagging more than the previous

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

// Distances are in image heights. The canvas is transparent wherever the real image shows.
const FRAG = `#version 300 es
precision highp float;out vec4 o;
uniform sampler2D uI,uA;uniform vec2 uR,uFit;uniform float uC,uN,uPrint,uMelt,uLod,uHover,uTime;
uniform vec3 uTrail[${TRAIL}];
const float GRP=${float(S.group)},LEV=${float(S.levels)},SOLID=${float(S.solid)},DARKEST=${float(S.darkest)},THR=${float(S.threshold ? 1 : 0)},FROM=${float(S.solidFrom)},EDGE=${float(S.edges ? 1 : 0)},NEG=${float(S.negatives ? 1 : 0)},SHAPE=${float(S.windowShape === "blob" ? 2 : S.windowShape === "square" ? 1 : 0)},WOB=${float(S.wobble)},RIMBG=${float(S.windowRim === "background" ? 1 : 0)},SPECK=${float(S.windowSpeckles)};
const vec3 SEED[${BLOBS}]=vec3[](vec3(.16,.3,1.),vec3(.5,.72,.85),vec3(.86,.25,1.1),vec3(.35,.05,.7),vec3(.72,.95,.8));
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
${STROKES}
void main(){
 vec2 fc=gl_FragCoord.xy;fc.y=uR.y-fc.y;
 vec2 id=floor(fc/uC),c=(id+.5)*uC,bid=floor(id/GRP),bc=(bid+.5)*GRP*uC;
 float asp=uR.x/uR.y;
 // The background works in blocks of GRP x GRP characters (one tone, one fate, like the hand's pixels).
 // Only the hover window keeps single characters.
 vec2 uv=bc/uR,p=bc/uR.y;
 float melt=0.;
 for(int i=0;i<${BLOBS};i++){vec2 q=p-SEED[i].xy*vec2(asp,1);
  q+=.05*sin(q.yx*9.+float(i)*2.);float r=uMelt*SEED[i].z*.75;melt+=r*r/max(dot(q,q),1e-4);}
 float ptr=0.;
 for(int i=0;i<${TRAIL};i++){vec2 q=c/uR.y-uTrail[i].xy;float d2=dot(q,q);
  if(SHAPE>1.5){ // the edge breathes by angle, each trail blob out of step with the others
   float a=atan(q.y,q.x),f=float(i),t=uTime;
   float m=1.+WOB*(.5*sin(2.*a+t*1.3+f*1.9)+.35*sin(3.*a-t*1.7+f*3.1)+.25*sin(5.*a+t*.9+f));
   d2/=m*m;}
  else if(SHAPE>.5)d2=pow(max(abs(q.x),abs(q.y)),2.);
  ptr+=uTrail[i].z*uTrail[i].z/max(d2,1e-4);}
 bool open=melt>1.&&uMelt>0.;
 // hovering scatters the characters back over the whole image, minus the window
 bool covered=!open||hash(bid+5.)<uHover;
 if(!covered||(uHover>0.&&ptr>=1.)){o=vec4(0);return;}

 // dark screenshots are printed as negatives, so the page stays white
 vec3 W=vec3(.299,.587,.114);
 float l=dot(textureLod(uI,(uv-.5)*uFit+.5,uLod).rgb,W),mean=dot(textureLod(uI,vec2(.5),20.).rgb,W);
 float ink=NEG>.5&&mean<.4?l:1.-l;
 ink=pow(clamp(ink*1.15,0.,1.),.8);
 if(LEV>0.)ink=floor(ink*LEV+.5)/LEV;
 // solid rim on the liquid's edge
 float sp=RIMBG>.5&&uHover*smoothstep(.72,1.,ptr)>.5&&hash(id+31.)<SPECK?1.:0.;
 float pr=RIMBG>.5?0.:uHover*smoothstep(.72,1.,ptr),rim=max(pr,!open&&uMelt>0.?smoothstep(.72,1.,melt):0.);
 ink=max(ink,max(rim,sp));
 ink*=step(uv.y+hash(bid)*.25,uPrint*1.25);
 vec2 g=fract(fc/uC);
 // like the rest of the page: some of the darkest cells, and of the liquid's edge, are solid squares
 bool sq=sp>.5||(rim>.5?hash(id+17.)<.55:THR>.5?ink>=FROM-.01:hash(bid+17.)<mix(SOLID,DARKEST,smoothstep(.8,1.,ink)));
 if(ink>.7&&sq){
  int k=int(hash(id+7.)*4.);
  if(EDGE>.5&&rim<.5){
   // the stroke runs along the edge: perpendicular to the tone's gradient
   vec2 e=1.5*uC/uR,t=vec2(0);
   vec2 u0=(uv-.5)*uFit+.5,ex=vec2(e.x,0)*uFit,ey=vec2(0,e.y)*uFit;
   t=vec2(dot(textureLod(uI,u0+ex,uLod).rgb-textureLod(uI,u0-ex,uLod).rgb,W),dot(textureLod(uI,u0+ey,uLod).rgb-textureLod(uI,u0-ey,uLod).rgb,W));
   float a=mod(atan(t.x,-t.y),3.14159);// edge angle: the gradient turned a quarter
   k=length(t)<.03?2:a<.3927||a>=2.7489?3:a<1.1781?1:a<1.9635?2:0;}
  float line=clamp((.065-stroke(k,g))*uC+.5,0.,1.);
  o=vec4(vec3(line),1);return;}
 float idx=floor(ink*(uN-1.)+.5);
 float m=texture(uA,vec2((idx+g.x)/uN,g.y)).r;
 // lighter areas print grey, as in the hero
 o=vec4(vec3(1.-m*mix(.3,${float(0.95)},ink)),1);}`;

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

// Easter egg: the barcode on every project toggles a mode where all screenshots stay pixelated.
let locked = false;
const lockListeners = new Set<() => void>();
export function toggleAsciiLock() {
  locked = !locked;
  lockListeners.forEach((fn) => fn());
}

export async function initAsciiReveal(host: HTMLElement) {
  const img = host.querySelector("img"), canvas = host.querySelector("canvas");
  if (!img || !canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl) return;

  // The image is lazy: wait for it, or leave it alone if it fails.
  if (!img.complete) await new Promise((done) => ["load", "error"].forEach((e) => img.addEventListener(e, done, { once: true })));
  if (!img.naturalWidth) return;

  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[ascii] project reveal unavailable:", gl.getProgramInfoLog(prog));
    return;
  }
  gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const at = { R: u("uR"), fit: u("uFit"), C: u("uC"), print: u("uPrint"), melt: u("uMelt"), lod: u("uLod"), hover: u("uHover"), time: u("uTime"), trail: u("uTrail") };

  gl.activeTexture(gl.TEXTURE1);
  const atlas = createGlyphAtlas(gl);
  gl.uniform1i(u("uA"), 1);
  gl.uniform1f(u("uN"), atlas.count);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D); // a cell reads one blurred texel; the last level is the average
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(u("uI"), 0);

  const trail = new Float32Array(TRAIL * 3);
  const ptr = { x: 0, y: 0, over: false, size: 0, win: 0 }; // size: ASCII over the image, win: the liquid window
  let clock = 0, wob = 0, last: number | null = null, raf = 0, started = false;
  const END = S.print + S.hold + S.melt;

  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = host.clientWidth;
    const w = Math.max(1, Math.round(cssW * dpr)), h = Math.max(1, Math.round(host.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const cell = Math.round((cssW < S.narrow ? S.narrowCell : S.cell) * dpr);
    // same crop as object-fit: cover
    const k = (w / h) / (img.naturalWidth / img.naturalHeight);
    const fx = Math.min(1, k), fy = Math.min(1, 1 / k);
    gl.viewport(0, 0, w, h);
    gl.uniform2f(at.R, w, h);
    gl.uniform2f(at.fit, fx, fy);
    gl.uniform1f(at.C, cell);
    gl.uniform1f(at.lod, Math.max(0, Math.log2((img.naturalWidth * fx * cell * S.group) / w)));
  };

  const render = () => {
    fit();
    gl.uniform1f(at.print, clamp01(clock / S.print));
    gl.uniform1f(at.melt, clock >= END ? 10 : easeInOut(clamp01((clock - S.print - S.hold) / S.melt)));
    gl.uniform3fv(at.trail, trail);
    gl.uniform1f(at.hover, ptr.size);
    gl.uniform1f(at.time, wob);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (t: number) => {
    const dt = last === null ? 0 : Math.min((t - last) / 1000, 0.1);
    last = t;
    if (started) clock = Math.min(clock + dt, END);
    if (ptr.over || ptr.win > 0) wob += dt * S.wobbleSpeed;
    const k0 = 1 - Math.exp(-dt / S.pointerGrow), pixelated = ptr.over || locked, windowed = ptr.over && !locked;
    ptr.size += ((pixelated ? 1 : 0) - ptr.size) * k0;
    ptr.win += ((windowed ? 1 : 0) - ptr.win) * k0;
    if (!pixelated && ptr.size < 0.01) ptr.size = 0;
    if (!windowed && ptr.win < 0.01) ptr.win = 0;
    for (let i = 0; i < TRAIL; i++) {
      const k = 1 - Math.exp(-dt / (0.05 + i * 0.09));
      trail[i * 3] += (ptr.x - trail[i * 3]) * k;
      trail[i * 3 + 1] += (ptr.y - trail[i * 3 + 1]) * k;
      trail[i * 3 + 2] = ptr.win * S.pointerSize * (0.62 - i * 0.1);
    }
    if (pixelated && ptr.size > 0.99) ptr.size = 1;
    if (windowed && ptr.win > 0.99) ptr.win = 1;
    render();
    // idle unless something is moving
    raf = clock < END || ptr.size > 0 || ptr.win > 0 || ptr.over ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => { if (!raf) { last = null; raf = requestAnimationFrame(loop); } };

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = host.getBoundingClientRect();
    ptr.x = (e.clientX - r.left) / r.height;
    ptr.y = (e.clientY - r.top) / r.height;
    if (!ptr.over && ptr.size === 0) for (let i = 0; i < TRAIL; i++) trail.set([ptr.x, ptr.y], i * 3);
    ptr.over = true;
    if (started) wake();
  };
  const onLock = () => { if (started) wake(); };
  lockListeners.add(onLock);
  host.addEventListener("pointermove", move, { passive: true });
  host.addEventListener("pointerleave", () => { ptr.over = false; });

  render(); // blank page until it scrolls into view
  new ResizeObserver(() => { if (!raf) render(); }).observe(host);
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    started = true;
    wake();
  }, { threshold: S.startRatio });
  io.observe(host);
}
