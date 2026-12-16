import { CHROME_GLSL, SCENE_HEAD, TONEMAP, createAsciiRenderer, float, vec3 } from "../asciiRenderer";

/** Hero background: liquid-chrome metaballs. Ported from the effect playground. */
const S = {
  count: 7, size: 0.88, smooth: 0.63, speed: 0.3, follow: true,
  bgA: "#000000", bgB: "#ffffff", shadow: 0.35,
} as const;

const MAX_BALLS = S.count + 1; // + the one that follows the cursor

// Settings are baked in as constants. Ball positions are computed once per frame in JS.
const FRAG = `${SCENE_HEAD}
uniform vec4 u_balls[${MAX_BALLS}];uniform int u_n; // xyz = center, w = radius
const float SMOOTH=${float(S.smooth)},SHADOW=${float(S.shadow)};
const vec3 BG_A=${vec3(S.bgA)},BG_B=${vec3(S.bgB)};
float map(vec3 p){float d=1e5;for(int i=0;i<u_n;i++)d=smin(d,length(p-u_balls[i].xyz)-u_balls[i].w,SMOOTH);return d;}${CHROME_GLSL}
void main(){vec2 fc=gl_FragCoord.xy*u_px,p=(fc-.5*u_res)/u_res.y;
 vec3 ro=vec3(0,0,8.),rd=normalize(vec3(p,-2.2));
 // every ball lives within |z| < 2.3, so only march through that slab
 float t=5.7/-rd.z,tEnd=10.3/-rd.z,mind=1e5;bool hit=false;
 for(int i=0;i<48;i++){float d=map(ro+rd*t);mind=min(mind,d);if(d<.005){hit=true;break;}t+=d;if(t>tEnd)break;}
 vec3 col;
 if(!hit){col=mix(BG_B,BG_A,fc.y/u_res.y)*(1.-.25*length(p*vec2(.6,.9)));col*=1.-SHADOW*exp(-max(mind,0.)*3.);}
 else col=chrome(nrm(ro+rd*t),rd);
 ${TONEMAP}
 o.a=hit?.97:1.;}`;

export function initChromeAscii(canvas: HTMLCanvasElement, host: HTMLElement): (() => void) | null {
  // no cursor (touch screens) means no follower ball
  const cursor = window.matchMedia("(hover: hover) and (pointer: fine)");
  const balls = new Float32Array(MAX_BALLS * 4);
  const placeBalls = (clock: number, asp: number, x: number, y: number) => {
    const t = clock * S.speed * 0.35;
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
    balls.set([x * 3.4, y * 2, 0.6, S.size * 0.6], S.count * 4);
    return S.count + 1;
  };

  return createAsciiRenderer(canvas, host, {
    frag: FRAG,
    squares: true,
    frame(gl, u, f) {
      gl.uniform1i(u.u_n, placeBalls(f.clock, f.aspect, f.x, f.y));
      gl.uniform4fv(u.u_balls, balls);
    },
  });
}
