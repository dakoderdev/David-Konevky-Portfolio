/**
 * Hero background: liquid-chrome metaballs (raymarched, WebGL2) rendered
 * through an ASCII pass, then fully inverted. Ported from the effect playground.
 */
const S = {
  count: 7, size: 0.88, smooth: 0.63, speed: 0.3, follow: true,
  env: 0 /* Studio */, envSpin: 0, envBright: 1,
  tint: "#000000", sky: "#3a4256", floor: "#000000", light: "#ffffff",
  bands: 0.52, irid: 1, jelly: 1, deep: "#000000", density: 0.35,
  rim: 0, glow: "#000000", gloss: 0.91, halo: 2, haloSize: 2.54,
  bgA: "#000000", bgB: "#ffffff", bgGlow: "#ffffff", bgGlowAmt: 0,
  cloud: "#ffffff", clouds: 0, cloudSpeed: 1, sparkles: 0, shadow: 0.35, grain: 0.019,
} as const;

const ASCII = {
  cell: 6, mix: 0, contrast: 1.44, bright: 0.5, chars: " ./\\|X#",
  invert: true, /** flips the whole final image (white page, dark glyphs) */ invertOutput: true,
};

const COMMON = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 u_res;uniform float u_time;uniform vec2 u_mouse;
float h12(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 grainDither(vec3 c,float g){vec2 f=gl_FragCoord.xy;float n=h12(f+fract(u_time)*91.)-.5;return c+n*g+(h12(f*1.7)-.5)/255.;}
`;
const FRAG = COMMON + `
uniform float u_env,u_envSpin,u_envBright,u_count,u_size,u_smooth,u_speed,u_bands,u_irid,u_grain,u_follow,u_jelly,u_density,u_rim,u_gloss,u_halo,u_haloSize,u_bgGlowAmt,u_clouds,u_cloudSpeed,u_sparkles,u_shadow;
uniform vec3 u_tint,u_sky,u_floor,u_light,u_bgA,u_bgB,u_deep,u_glow,u_bgGlow,u_cloud;
float map(vec3 p){float d=1e5;float t=u_time*u_speed*.35;
 // narrow screens: tighter sideways orbits, taller vertical ones, smaller balls
 float asp=u_res.x/u_res.y,k=clamp(asp/1.4,0.,1.),ax=min(2.2,asp*1.36),ay=mix(1.75,1.3,k),rs=mix(.7,1.,k);
 for(int i=0;i<7;i++){if(float(i)>=u_count)break;float fi=float(i);
  vec3 c=vec3(sin(t*(.7+fi*.13)+fi*2.1)*ax,cos(t*(.5+fi*.11)+fi*1.3)*ay,sin(t*(.6+fi*.07)+fi)*.9);
  float r=u_size*rs*(.55+.35*fract(sin(fi*12.9)*43758.5));d=smin(d,length(p-c)-r,u_smooth);}
 if(u_follow>.5)d=smin(d,length(p-vec3(u_mouse*vec2(3.4,2.),.6))-.6*u_size,u_smooth);
 return d;}
vec3 nrm(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
vec3 env0(vec3 r);
vec3 env(vec3 r){float a=u_time*u_envSpin*.3;r.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*r.xz;int m=int(u_env+.5);vec3 c;
 vec2 sp=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)));
 vec3 L1=u_light,L2=u_light;vec3 F=u_floor,S=u_sky;float boxes=0.;
 if(m==1){F=vec3(.22,.36,.3);S=vec3(.45,.68,1.);L1=vec3(1.,.97,.9);L2=vec3(.85,.93,1.);}
 else if(m==2){F=vec3(.12,.04,.16);S=vec3(1.,.5,.38);L1=vec3(1.,.82,.6);L2=vec3(1.,.55,.65);}
 else if(m==3){F=vec3(.02,.01,.04);S=vec3(.16,.04,.24);L1=vec3(1.,.2,.75);L2=vec3(.15,.85,1.);}
 else if(m==4){F=vec3(.1);S=vec3(.55);}
 else if(m==5){F=vec3(.02,.025,.035);S=vec3(.12,.14,.18);boxes=1.;}
 else if(m==6){float h=sp.x/6.2832+r.y*.3+u_time*.03;S=.55+.45*cos(6.2832*(h+vec3(0,.33,.67)));F=S*.15;L1=.6+.4*cos(6.2832*(h+.5+vec3(0,.33,.67)));L2=L1.zxy;}
 if(m>=1&&m<=6){c=mix(F,S,smoothstep(-.35,.5,r.y));
  if(m==4&&r.y<0.){vec2 g=r.xz/(-r.y+.02);c*=mix(.75,1.15,mod(floor(g.x)+floor(g.y),2.))*1.;}
  if(boxes>.5){vec2 w=vec2(sp.x+.3,r.y-.3);float pane=step(abs(w.x),.42)*step(abs(w.y),.3)*step(.03,abs(w.x))*step(.025,abs(w.y));c+=u_light*pane*1.8*u_bands;c+=u_light*smoothstep(.08,0.,abs(r.x+.75)-.04)*smoothstep(0.,.6,r.y)*.9*u_bands;}
  else{c+=L1*1.6*smoothstep(.08,0.,abs(r.x-.35)-.12)*smoothstep(-.1,.5,r.y)*u_bands;
   c+=L2*1.2*smoothstep(.08,0.,abs(r.x+.7)-.05)*smoothstep(0.,.6,r.y)*u_bands;}
  c+=L1*smoothstep(.8,.97,r.y)*1.4;
  c+=L2*exp(-abs(r.y+.05)*25.)*.5*u_bands;}
 else if(m==7){c=mix(vec3(.01,.01,.04),vec3(.05,.08,.2),smoothstep(-.2,.8,r.y));vec2 g=sp*40.;vec2 id=floor(g);float st=step(.985,h12(id))*smoothstep(.3,0.,length(fract(g)-.5));c+=vec3(1)*st*1.5;
  vec3 md=normalize(vec3(.5,.5,.7));c+=vec3(.9,.95,1.)*smoothstep(.9985,.999,dot(r,md))*2.;}
 else c=env0(r);
 return c*u_envBright;}
vec3 env0(vec3 r){vec3 c=mix(u_floor,u_sky,smoothstep(-.35,.5,r.y));
 c+=u_light*1.6*smoothstep(.08,0.,abs(r.x-.35)-.12)*smoothstep(-.1,.5,r.y)*u_bands;
 c+=u_light*1.2*smoothstep(.08,0.,abs(r.x+.7)-.05)*smoothstep(0.,.6,r.y)*u_bands;
 c+=u_light*smoothstep(.8,.97,r.y)*1.4;
 c+=u_light*exp(-abs(r.y+.05)*25.)*.5*u_bands;return c;}
vec3 backdrop(vec2 uv,vec2 p){vec3 c=mix(u_bgB,u_bgA,uv.y);c*=1.-.25*length(p*vec2(.6,.9));
 c+=u_bgGlow*u_bgGlowAmt*.5*exp(-dot(p-vec2(-.2,.15),p-vec2(-.2,.15))*1.5);
 if(u_clouds>0.){float t=u_time*.015*u_cloudSpeed;
  for(int k=0;k<2;k++){vec2 cc=k==0?vec2(.1,-.25):vec2(-1.,.55);float sc=k==0?1.:.6;vec2 q=(p-cc)/sc;vec2 o2=vec2(t*(1.+float(k)),float(k)*7.);
   float n=fbm(q*1.5+o2);float m=smoothstep(.46,.6,n+.5-length(q*vec2(1.,2.4)));float up=fbm(q*1.5+o2+vec2(0,.09));
   float lit=clamp((n-up)*9.+.55+q.y*1.2,0.,1.);c=mix(c,mix(mix(u_cloud,u_bgB,.45)*.9,u_cloud,lit),m*min(u_clouds,1.));}}
 return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*u_res)/u_res.y;vec2 uv=gl_FragCoord.xy/u_res;
 vec3 ro=vec3(0,0,8.),rd=normalize(vec3(p,-2.2));
 float t=0.;bool hit=false;float mind=1e5;
 for(int i=0;i<100;i++){float d=map(ro+rd*t);mind=min(mind,d);if(d<.001){hit=true;break;}t+=d;if(t>20.)break;}
 vec3 col=backdrop(uv,p);
 if(!hit){float a=exp(-max(mind,0.)*3.);col*=1.-u_shadow*a;col+=u_glow*u_halo*.7*exp(-max(mind,0.)*7./u_haloSize);}
 else{vec3 pos=ro+rd*t;vec3 N=nrm(pos);vec3 R=reflect(rd,N);float ndv=max(dot(N,-rd),0.);float fr=pow(1.-ndv,3.);
  vec3 c=env(R)*u_tint;
  vec3 film=.5+.5*cos(6.2832*(fr*1.6+dot(N,vec3(.3,.5,.2))+vec3(0,.33,.67)));
  c=mix(c,c*film*1.6,u_irid*(.3+fr));c+=fr*u_light*.3;
  if(u_jelly>0.){float th=0.;vec3 pi=pos-N*.01;for(int i=0;i<24;i++){float d=-map(pi+rd*th);if(d<.002)break;th+=max(d,.03);}
   float tr=exp(-th*u_density);vec3 L=normalize(vec3(-.55,.85,.6));float dif=.55+.45*dot(N,L);
   vec3 body=mix(u_deep,u_tint,clamp(tr*1.15,0.,1.))*dif+u_tint*.3*pow(ndv,3.)*tr;
   body+=env(R)*.25*(.3+fr);
   c=mix(c,body,u_jelly);}
  c+=u_glow*pow(1.-ndv,2.5)*u_rim*.9;
  float win=smoothstep(.35,.55,R.y)*smoothstep(-.9,-.2,R.x)*smoothstep(.95,.7,R.y);
  c+=vec3(1)*win*u_gloss*.5;
  c+=vec3(1)*pow(max(dot(R,normalize(vec3(-.55,.85,.6))),0.),120.)*2.5*u_gloss;
  col=c;}
 if(u_sparkles>0.){vec2 g=p*7.;vec2 id=floor(g),f=fract(g)-.5;float r=h12(id);if(r>.86){vec2 o2=vec2(h12(id+3.),h12(id+7.))-.5;vec2 d=f-o2*.6;
  float tw=.5+.5*sin(u_time*(1.5+r*3.)+r*40.);float s=(.0025/(abs(d.x*d.y)+.0006))*exp(-dot(d,d)*90.);col+=vec3(1)*min(s,2.)*tw*u_sparkles*.35;}}
 col=mix(clamp(col,0.,1.),1.-exp(-col*1.25),.6);
 o=vec4(grainDither(col,u_grain),1);}`;
const QUAD = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const ASCII_FRAG = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D uS,uA;uniform vec2 uR;uniform float uC,uN,uMix,uCon,uBr,uInv,uOut;
void main(){vec2 fc=gl_FragCoord.xy;vec2 cell=floor(fc/uC);vec2 cuv=(cell+.5)*uC/uR;
 vec3 c=textureLod(uS,cuv,log2(uC)).rgb;vec3 img=texture(uS,fc/uR).rgb;
 float l=dot(c,vec3(.299,.587,.114));l=clamp((l-.5)*uCon+.5+uBr,0.,1.);if(uInv>.5)l=1.-l;
 float idx=floor(l*(uN-1.)+.5);vec2 g=fract(fc/uC);g.y=1.-g.y;
 float m=texture(uA,vec2((idx+g.x)/uN,g.y)).r;
 vec3 gc=c/max(max(max(c.r,c.g),c.b),.25);
 vec3 r=img*uMix+gc*m;if(uOut>.5)r=1.-r;o=vec4(r,1);}`;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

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

  // offscreen target for the scene
  const fbo = gl.createFramebuffer(), tex = gl.createTexture();
  let W = 0, H = 0, dpr = 1;
  const fit = () => {
    const r = host.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (w === W && h === H) return;
    W = w; H = h; canvas.width = W; canvas.height = H;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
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

  const render = () => {
    fit();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, W, H);
    gl.useProgram(scene.p);
    const u = scene.u;
    gl.uniform2f(u.u_res, W, H);
    gl.uniform1f(u.u_time, clock);
    gl.uniform2f(u.u_mouse, sx.v, sy.v);
    for (const [k, v] of Object.entries(S)) {
      const loc = u["u_" + k];
      if (!loc) continue;
      if (typeof v === "string") gl.uniform3fv(loc, hex(v));
      else gl.uniform1f(loc, typeof v === "boolean" ? (v ? 1 : 0) : v);
    }
    gl.uniform1f(u.u_follow, S.follow && cursor.matches ? 1 : 0);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(ascii.p);
    const a = ascii.u;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(a.uS, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(a.uA, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(a.uR, W, H);
    gl.uniform1f(a.uC, Math.round(ASCII.cell * dpr));
    gl.uniform1f(a.uN, glyphs.length);
    gl.uniform1f(a.uMix, ASCII.mix);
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
  start();

  return () => {
    stop(); io.disconnect(); ro.disconnect();
    reduced.removeEventListener("change", start);
    window.removeEventListener("pointermove", onMove);
  };
}
