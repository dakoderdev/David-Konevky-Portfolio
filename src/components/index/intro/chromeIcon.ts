import { CHROME_GLSL, SCENE_HEAD, TONEMAP, createAsciiRenderer } from "../asciiRenderer";

/**
 * Intro visual: the hero's liquid chrome condenses into an icon, holds, melts
 * back into metaballs and condenses into the next one.
 */
const S = {
  hold: 3.4, // s, time an icon stays in focus
  morph: 1.7, // s, melting + condensing
  startRatio: 0.35, // visible fraction of the host that triggers the first condensing
  ink: 1, // the icon is mostly dark chrome: print it solid, not grey
  follow: 0.3,
  narrow: 500, // px, hosts thinner than this get finer characters
  narrowCell: 4, // px, character size there (wide screens and the hero use 6)
  narrowBright: 0.3, // lets narrow screens reach the heavier X and # characters
} as const;

/** Order of appearance; the numbers are the branches of shape() and lines(). */
const ICONS = { bulb: 0, heart: 1, floppy: 2, face: 3 } as const;
const ORDER = Object.values(ICONS);
const BALLS = 5;

const FRAG = `${SCENE_HEAD}
uniform vec4 u_balls[${BALLS}];uniform mat3 u_rot;uniform float u_melt;uniform int u_icon;
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float box2(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float heart2(vec2 p){p.x=abs(p.x);
 if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.35355;
 vec2 a=p-vec2(0,1),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
// 2D outline swept by a sphere: puffy, balloon-like volume
float puff(float d,float z,float r){return length(vec2(max(d+r,0.),z))-r;}
float ring(vec3 p,float y,float r){vec2 q=vec2(length(p.xz)-r,p.y-y);return length(q)-.1;}

// engraved linework on the front of each icon
float lines(vec2 p){
 if(u_icon==${ICONS.bulb}){p.x=abs(p.x);return min(seg(p,vec2(0,-.3),vec2(0,.22)),seg(p,vec2(0,.22),vec2(.24,.5)));}
 if(u_icon==${ICONS.floppy}){vec2 m=vec2(abs(p.x),p.y);
  float s=min(seg(m,vec2(.42,.8),vec2(.42,.32)),seg(m,vec2(0,.32),vec2(.42,.32)));s=min(s,seg(p,vec2(.2,.52),vec2(.2,.76)));
  return min(s,min(seg(m,vec2(.6,-.8),vec2(.6,-.1)),seg(m,vec2(0,-.1),vec2(.6,-.1))));}
 if(u_icon==${ICONS.face}){p.x=abs(p.x);
  float e=min(seg(p,vec2(.2,.16),vec2(.4,.38)),seg(p,vec2(.4,.38),vec2(.6,.16)));
  return min(e,min(seg(p,vec2(0,-.2),vec2(.19,-.4)),seg(p,vec2(.19,-.4),vec2(.4,-.2))));}
 return 1e3;}
float shape(vec3 p){
 if(u_icon==${ICONS.bulb}){
  float d=smin(length(p-vec3(0,.34,0))-.76,length(vec3(p.x,max(abs(p.y+.35)-.15,0.),p.z))-.36,.3);
  d=min(d,min(ring(p,-.68,.28),min(ring(p,-.87,.26),ring(p,-1.06,.2))));
  return min(d,length(vec3(p.x,max(abs(p.y+.87)-.2,0.),p.z))-.2);}
 if(u_icon==${ICONS.heart})return puff(heart2((p.xy+vec2(0,.95))/1.75)*1.75,p.z,.42);
 if(u_icon==${ICONS.floppy}){float d=box2(p.xy,vec2(.9));d=max(d,(p.x+p.y-1.5)*.7071);
  vec2 w=vec2(d+.1,abs(p.z)-.1);return min(max(w.x,w.y),0.)+length(max(w,0.))-.1;}
 return puff(length(p.xy)-1.02,p.z,.5);}
float map(vec3 p){float d=1e5;
 if(u_melt>0.)for(int i=0;i<${BALLS};i++)d=smin(d,length(p-u_balls[i].xyz)-u_balls[i].w,.5);
 if(u_melt<1.){vec3 q=u_rot*p;float s=shape(q);
  if(q.z>0.)s+=.05*smoothstep(.1,0.,lines(q.xy));
  d=mix(s,d,u_melt);}
 return d;}${CHROME_GLSL}
void main(){vec2 fc=gl_FragCoord.xy*u_px,p=(fc-.5*u_res)/min(u_res.y,u_res.x*1.1);
 vec3 ro=vec3(0,0,7.),rd=normalize(vec3(p,-2.35));
 float t=5./-rd.z,tEnd=9./-rd.z,mind=1e5;bool hit=false;
 for(int i=0;i<72;i++){float d=map(ro+rd*t);mind=min(mind,d);if(d<.004){hit=true;break;}t+=d*.8;if(t>tEnd)break;}
 vec3 col=vec3(1); // blank page
 // even rim about one character wide, so bright sides of the chrome don't lose their edge
 float cellW=u_px*2.*3./min(u_res.y,u_res.x*1.1); // one cell, in scene units
 if(hit){vec3 P=ro+rd*t,N=nrm(P);col=chrome(N,rd);
  vec3 q=u_rot*P;
  if(q.z>0.)col=mix(col,vec3(.1),smoothstep(.075,.045,lines(q.xy))*smoothstep(.5,.1,u_melt));
  col=mix(col,vec3(.2),smoothstep(.45,.2,dot(N,-rd)));}
 else col=mix(col,vec3(.2),smoothstep(cellW,cellW*.5,mind));
 ${TONEMAP}}`;

const ease = (x: number) => { const t = Math.min(Math.max(x, 0), 1); return t * t * t * (t * (6 * t - 15) + 10); };
const clamp1 = (x: number) => Math.min(Math.max(x, -1), 1);

export function initChromeIcon(canvas: HTMLCanvasElement, host: HTMLElement): (() => void) | null {
  let inView = false, begin: number | null = null;
  const balls = new Float32Array(BALLS * 4);

  // First pass starts already melted, then: hold, melt, swap icon, condense.
  const stage = (clock: number) => {
    if (begin === null) return { icon: ORDER[0], melt: 1 };
    const period = S.hold + S.morph;
    const t = clock - begin + S.morph / 2; // begin in the middle of a morph
    const n = Math.floor(t / period), m = (t % period) / S.morph;
    const melt = m < 1 ? 1 - ease((m - 0.5) / 0.5) : 0;
    const out = ease((t % period - period + S.morph / 2) / (S.morph / 2));
    return { icon: ORDER[n % ORDER.length], melt: Math.max(m < 0.5 ? 1 : melt, out) };
  };

  const dispose = createAsciiRenderer(canvas, host, {
    frag: FRAG,
    ink: S.ink,
    bright: (width) => (width < S.narrow ? S.narrowBright : 0.5),
    follow: S.follow,
    cell: (width) => (width < S.narrow ? S.narrowCell : 6),
    frame(gl, u, f) {
      if (inView && begin === null) begin = f.clock;
      const { icon, melt } = f.reduced ? { icon: ORDER[0], melt: 0 } : stage(f.clock);
      const t = f.clock;
      for (let i = 0; i < BALLS; i++) {
        balls.set([
          Math.sin(t * (0.7 + i * 0.16) + i * 2.1) * 0.85,
          Math.cos(t * (0.6 + i * 0.13) + i * 1.3) * 0.75,
          Math.sin(t * (0.5 + i * 0.1) + i) * 0.35,
          0.34 + 0.06 * i,
        ], i * 4);
      }
      // gentle sway so the volume reads, plus a tilt towards the cursor
      const yaw = -0.3 + Math.sin(t * 0.7) * 0.28 + clamp1(f.x) * 0.4;
      const pitch = 0.1 + Math.sin(t * 0.5) * 0.08 - clamp1(f.y) * 0.3;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      // column-major world -> icon rotation
      gl.uniformMatrix3fv(u.u_rot, false, [cy, sp * sy, cp * sy, 0, cp, -sp, -sy, sp * cy, cp * cy]);
      gl.uniform4fv(u.u_balls, balls);
      gl.uniform1f(u.u_melt, melt);
      gl.uniform1i(u.u_icon, icon);
    },
  });
  if (!dispose) return null;

  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    inView = true;
    io.disconnect();
  }, { threshold: S.startRatio });
  io.observe(host);

  return () => { io.disconnect(); dispose(); };
}
