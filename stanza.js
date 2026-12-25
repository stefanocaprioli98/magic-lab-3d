import * as T from 'three';
import { GLTFLoader } from './lib/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from './lib/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './lib/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './lib/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './lib/jsm/postprocessing/OutputPass.js';

const $ = i => document.getElementById(i), PI = Math.PI, V3 = T.Vector3;
const url = n => 'assets/' + n;
const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('mlab-calmo') == 'true', GRAF = (localStorage.getItem('mlab-grafica') || '').replaceAll('"', ''), mobile = matchMedia('(pointer:coarse)').matches;
const PORTALI = [
  { n: 'Ravnica', a: 'ravnica', f: 'pianura', c: '#ffd98a', m: 0 }, { n: 'Kamigawa', a: 'kamigawa', f: 'isola', c: '#4fb2ff', m: 1 }, { n: 'Innistrad', a: 'innistrad', f: 'palude', c: '#a77bff', m: 2 },
  { n: 'Tarkir', a: 'tarkir', f: 'montagna', c: '#ff5a24', m: 3 }, { n: 'Zendikar', a: 'zendikar', f: 'foresta', c: '#7ddc4a', m: 4 }];
const RAGGIO = 8.7, PASSO = 0.49, ang = i => (i - 2) * PASSO, sulCerchio = (a, r, y = 0) => new V3(Math.sin(a) * r, y, -Math.cos(a) * r);
let sel = Math.max(0, PORTALI.findIndex(p => p.a == (localStorage.getItem('mlab-arena') || '"ravnica"').replaceAll('"', ''))); const act = [0, 0, 0, 0, 0]; act[sel] = 1;

const R = new T.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
const S = new T.Scene(); S.background = new T.Color('#04040a'); S.fog = new T.FogExp2('#0b0a16', 0.022);
const cam = new T.PerspectiveCamera(40, 1, 0.05, 120), tempo = { value: 0 }, anim = [];

/* ---------- casualità ripetibile, texture ---------- */
let seme = 11; const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647, tra = (a, b) => a + rnd() * (b - a);
const TL = new T.TextureLoader(), attese = [];
function carica(n, srgb, rx = 1, ry = rx) { let t; attese.push(new Promise(r => { t = TL.load(url(n), r, undefined, r); })); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
const pietra = (b, rx, ry, o = {}) => { const arm = carica(b + '_arm.webp', 0, rx, ry); return new T.MeshStandardMaterial({ map: carica(b + '_Diffuse.webp', 1, rx, ry), normalMap: carica(b + '_nor_gl.webp', 0, rx, ry), roughnessMap: arm, aoMap: arm, ...o }); };
const tela = (w, h, f, srgb = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const oro = new T.MeshStandardMaterial({ color: '#c9973f', metalness: 1, roughness: 0.32 }), ferro = new T.MeshStandardMaterial({ color: '#3a3836', metalness: 0.9, roughness: 0.5 });
const M = (g, m, p = S, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
const RUMORE = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}`;

/* ---------- emblemi disegnati da noi (non i simboli ufficiali) ---------- */
const emblema = i => tela(256, 256, g => {
  g.translate(128, 128); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.stroke(); g.lineWidth = 9;
  if (i == 0) { g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); for (let k = 0; k < 12; k++) { g.rotate(PI / 6); g.beginPath(); g.moveTo(-7, 42); g.lineTo(0, k % 2 ? 66 : 82); g.lineTo(7, 42); g.fill(); } }
  if (i == 1) for (let k = -1; k < 2; k++) { g.beginPath(); for (let x = -66; x <= 66; x += 3) g.lineTo(x, k * 34 + Math.sin(x / 13) * 11); g.stroke(); }
  if (i == 2) { g.beginPath(); g.arc(0, 0, 64, 0.6, 5.7); g.arc(28, 0, 46, 5.4, 0.9, true); g.fill(); g.beginPath(); g.arc(36, 0, 11, 0, 7); g.fill(); }
  if (i == 3) { g.beginPath(); g.moveTo(-78, 52); g.lineTo(-26, -40); g.lineTo(-4, -6); g.lineTo(22, -64); g.lineTo(78, 52); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(22, -40); g.lineTo(8, 8); g.lineTo(26, 18); g.lineTo(12, 52); g.stroke(); }
  if (i == 4) { g.beginPath(); g.moveTo(0, -80); g.bezierCurveTo(62, -34, 58, 34, 0, 58); g.bezierCurveTo(-58, 34, -62, -34, 0, -80); g.fill(); g.beginPath(); g.moveTo(0, 50); g.lineTo(0, 84); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -56); g.lineTo(0, 60); for (const y of [-20, 6, 32]) { g.moveTo(-26, y - 18); g.lineTo(0, y); g.lineTo(26, y - 18); } g.stroke(); }
});
const EMB = PORTALI.map((_, i) => emblema(i));
const rune = tela(2048, 64, (g, w) => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; for (let x = 24; x < w - 20; x += 46) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 54); const n = 1 + (rnd() * 3 | 0); for (let k = 0; k < n; k++) { const y = tra(10, 38), s = rnd() < 0.5 ? -1 : 1; g.moveTo(x, y); g.lineTo(x + s * 14, y + tra(-10, 14)); } g.stroke(); } });
rune.wrapS = T.RepeatWrapping;
const alone = tela(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(0.25, '#ffffff88'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
const add = (o = {}) => ({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, ...o });

/* ---------- la sala ---------- */
const blocchi = pietra('medieval_blocks_03', 0.42, 0.42, { color: '#b9b0a8' }), blocchiScuri = blocchi.clone(); blocchiScuri.color.set('#80776f');
const tornito = pietra('medieval_blocks_03', 2, 1, { color: '#a89f97' });
const muro = pietra('castle_wall_slates', 20, 2.6, { side: T.BackSide, color: '#8d8790' });
M(new T.CylinderGeometry(10.3, 10.3, 8, 80, 1, true), muro, S, 0, 4);
const volta = M(new T.SphereGeometry(10.3, 64, 24, 0, PI * 2, 0.27, PI / 2 - 0.27), pietra('castle_wall_slates', 20, 5, { side: T.BackSide, color: '#77727c' }), S, 0, 8); volta.scale.y = 0.42;
const pavG = new T.CircleGeometry(10.4, 80); pavG.rotateX(-PI / 2); { const p = pavG.attributes.position, u = pavG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 4.2, p.getZ(i) / 4.2); }
const pavM = pietra('monastery_stone_floor', 1, 1, { color: '#a39a98' }), pav = new T.Mesh(pavG, pavM); pav.receiveShadow = true; S.add(pav);
const lathe = (pts, seg = 28) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
const COL = lathe([[0.62, 0], [0.62, 0.18], [0.54, 0.24], [0.5, 0.4], [0.42, 0.46], [0.36, 0.52], [0.33, 0.7], [0.31, 5.5], [0.35, 5.56], [0.38, 5.62], [0.33, 5.68], [0.4, 5.9], [0.56, 6.12], [0.6, 6.2], [0.6, 6.42], [0, 6.42]]);
const SOTTILE = new T.CylinderGeometry(0.1, 0.1, 5, 12);
for (let k = 0; k < 13; k++) {
  const a = (k - 2.5) * PASSO, p = sulCerchio(a, 9.55), g = new T.Group(); g.position.copy(p); g.rotation.y = -a; S.add(g);
  M(COL, tornito, g); for (const s of [-1, 1]) M(SOTTILE, tornito, g, s * 0.36, 3, 0.18);
  const c = new T.CatmullRomCurve3([sulCerchio(a, 9.5, 6.3), sulCerchio(a, 9.2, 8.3), sulCerchio(a, 7.6, 10.2), sulCerchio(a, 5, 11.6), sulCerchio(a, 2.7, 12.15)]);
  M(new T.TubeGeometry(c, 24, 0.2, 7), blocchiScuri).castShadow = false;
}
const anello = M(new T.TorusGeometry(2.75, 0.3, 10, 48), blocchiScuri, S, 0, 12.15); anello.rotation.x = PI / 2;
const cielo = M(new T.CircleGeometry(6, 32), new T.MeshBasicMaterial({ map: tela(512, 512, g => { const q = g.createRadialGradient(256, 256, 20, 256, 256, 256); q.addColorStop(0, '#6d86c8'); q.addColorStop(1, '#0a1030'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; for (let i = 0; i < 300; i++) { g.globalAlpha = rnd(); g.fillRect(rnd() * 512, rnd() * 512, 1.6, 1.6); } }), fog: false }), S, 0, 15); cielo.rotation.x = PI / 2; cielo.castShadow = false;

/* ---------- portali ---------- */
const SPR = 2.25, A0 = 1;
function profilo(d, n = 22) { const r = 2 * A0 + d, P = [[-(A0 + d), 0]], fin = Math.acos(-A0 / r); for (let k = 0; k <= n; k++) { const t = PI + (fin - PI) * k / n; P.push([A0 + r * Math.cos(t), SPR + r * Math.sin(t)]); } const D = P.slice(0, -1).reverse().map(([x, y]) => [-x, y]); return P.concat(D); }
function fascia(d1, d2, prof, bev = 0.03) { const s = new T.Shape(); profilo(d2).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); profilo(d1).reverse().forEach(([x, y]) => s.lineTo(x, y)); return new T.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 1 }); }
function nastro(d1, d2) { const a = profilo(d1, 40), b = profilo(d2, 40), v = [], u = [], ix = []; let L = 0; a.forEach((p, i) => { if (i) L += Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]); v.push(p[0], p[1], 0, b[i][0], b[i][1], 0); u.push(L / 8, 0, L / 8, 1); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; }
const F1 = fascia(0, 0.12, 0.18), F2 = fascia(0.15, 0.42, 0.42), F3 = fascia(0.46, 0.76, 0.72, 0.05), F4 = fascia(0.8, 0.9, 0.8, 0.02), NAS = nastro(0.19, 0.38), VETRO = (() => { const s = new T.Shape(); profilo(0.04, 40).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new T.ShapeGeometry(s); })();
const BASE = new T.BoxGeometry(0.62, 0.42, 0.98), GRAD = lathe([[0, 0], [2.35, 0], [2.35, 0.1], [2.3, 0.13], [0, 0.13]], 40);
const PV = `varying vec2 vP;varying vec3 vL;void main(){vP=position.xy;vec3 c=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vL=position-c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const PF = `uniform sampler2D map;uniform float t,on;uniform vec3 col;varying vec2 vP;varying vec3 vL;${RUMORE}
vec3 im(vec2 u){return pow(texture2D(map,clamp(u,.004,.996)).rgb,vec3(1.));}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){
 vec2 q=vP+vL.xy/max(.3,-vL.z)*2.6; vec2 u=vec2(.5,.4)+(q-vec2(0.,1.25))/vec2(5.4,6.75);
 float s=vP.y>${SPR}?min(2.-distance(vP,vec2(-1.,${SPR})),2.-distance(vP,vec2(1.,${SPR}))):1.-abs(vP.x);
 float bordo=1.-smoothstep(0.,.34,s+.1*(fb(vP*3.+vec2(0.,-t*.5))-.5));
 u+=bordo*.05*vec2(fb(vP*4.+t*.4)-.5,fb(vP*4.-t*.4)-.5);
 vec3 c; float h=.4;
#if MODO==0
 u.x+=.0025*sin(u.y*60.+t*1.6)*smoothstep(.42,.2,u.y); c=im(u); c=pow(c,vec3(1.35))*vec3(1.05,.88,.64); float r=fb(vec2(atan(u.x-.5,u.y-.44)*5.,t*.08)); c+=vec3(1.,.72,.3)*r*.35*smoothstep(.55,.0,distance(u,vec2(.5,.45)));
#elif MODO==1
 h=.405; if(u.y>h){c=im(u+vec2(t*.0012,0.));c=pow(c,vec3(1.35))*vec3(.8,.95,1.15);}
 else{float d=h-u.y,z=.09/(d+.006);vec2 w=vec2((u.x-.5)*z*26.,z*13.);float a=fb(w+vec2(t*.35,t*1.1)),b=fb(w*2.3+vec2(-t*.5,t*1.5));float n=(a-.47)+.5*(b-.47);
  c=im(vec2(u.x+n*.12*min(1.,d*14.),h+d*1.2+abs(n)*.32+.01));c=pow(c,vec3(1.3))*vec3(.42,.68,.95);c+=vec3(.75,.95,1.)*smoothstep(.17,.36,n)*.75*smoothstep(0.,.05,d);c=mix(im(vec2(u.x,h+.005)),c,smoothstep(0.,.02,d));}
#elif MODO==2
 h=.3; float f; if(u.y>h){c=im(u);f=1.;}else{float d=h-u.y;float n=fb(vec2((u.x-.5)*30.,8./(d+.05)+t*.5))-.5;c=im(vec2(u.x+n*.05*min(1.,d*10.),h+d*.95+n*.02))*.55;f=.6;}
 float l=lum(c);c=mix(vec3(.018,.012,.045),vec3(.55,.42,.95),pow(l,1.7));float neb=fb(vec2(u.x*5.+t*.12,u.y*9.-t*.04));c=mix(c,vec3(.30,.36,.42),neb*.75*smoothstep(.62,.28,u.y)*smoothstep(.05,.3,u.y));
 for(int i=0;i<4;i++){float k=float(i);vec2 p=vec2(.5+.17*sin(t*.21+k*2.4),.37+.05*sin(t*.5+k*1.7));float d=distance(u*vec2(.8,1.),p*vec2(.8,1.));c+=vec3(.35,1.,.62)*.00045/(d*d+.0002)*(.6+.4*sin(t*2.+k*4.));}
#elif MODO==3
 c=im(u);float l=lum(c);float fumo=fb(vec2(u.x*4.+t*.05,u.y*5.-t*.16));vec3 ciel=mix(vec3(.05,.008,.008),vec3(1.25,.3,.045),pow(l,1.5)*1.25);c=mix(ciel,vec3(.035,.02,.025),smoothstep(.45,.78,fumo)*smoothstep(.42,.6,u.y));
 float ter=smoothstep(.425,.405,u.y);float d=max(.004,.43-u.y);vec2 w=vec2((u.x-.5)*.9/d,.42/d);float a=fb(w*2.2+vec2(0.,t*.10)),b=fb(w*4.4-vec2(t*.05,0.));float cr=1.-smoothstep(0.,.085,abs(a-.5+.35*(b-.5)));
 vec3 lava=vec3(.03,.012,.012)+l*vec3(.22,.05,.02)+vec3(1.,.22,.02)*cr*1.9+vec3(1.,.75,.25)*pow(cr,5.)*1.5;c=mix(c,lava,ter);
 vec2 vc=vec2((u.x-.42)/.21,(u.y-.4)/.235);float ax=abs(vc.x+.05*(vn(vec2(u.y*22.,3.))-.5));float prof=.93*pow(max(0.,1.-ax),1.75)+.07*(1.-ax)+.055*(fb(vec2(u.x*42.,2.))-.5);prof=min(prof,.80+.03*vn(vec2(u.x*120.,5.)));
 float cono=smoothstep(-.006,.012,prof-vc.y)*step(0.,vc.y)*step(ax,1.);
 float cost=fb(vec2(vc.x*7./(1.12-vc.y),vc.y*3.5)+4.);float lato=smoothstep(-.35,.35,vc.x+.5*(cost-.5));vec3 mo=mix(vec3(.11,.035,.028),vec3(.012,.006,.01),lato)*(.45+1.3*cost);
 float ve=0.;for(int k=0;k<4;k++){float f=float(k);float x0=(f-1.5)*.11;float px=x0*(1.+(.8-vc.y)*2.6)+.10*(fb(vec2(vc.y*4.5+f*9.,f))-.5)*(1.1-vc.y);float w=mix(.045,.012,vc.y)*(.6+.5*hs(vec2(f,2.)));float len=.05+.4*hs(vec2(f,7.));ve+=smoothstep(w,0.,abs(vc.x-px))*smoothstep(len,len+.25,vc.y)*(.65+.35*vn(vec2(f*5.,vc.y*16.+t*1.1)));}
 mo+=vec3(1.7,.36,.03)*ve+vec3(1.3,.9,.35)*pow(min(ve,1.),4.);mo+=vec3(.9,.16,.02)*smoothstep(.6,.82,vc.y)*.55;mo=mix(mo,vec3(.32,.07,.03),.55*smoothstep(.35,0.,vc.y));c=mix(c,mo,cono);
 vec2 pl=vec2(u.x-.42-.09*(u.y-.59)*3.,u.y-.58);float lar=.03+max(0.,pl.y)*.42;float pen=smoothstep(lar,lar*.25,abs(pl.x+.05*(fb(vec2(u.y*9.-t*.22,1.))-.5)))*smoothstep(-.005,.03,pl.y);float gn=fb(vec2(pl.x*17.,pl.y*13.-t*.32));vec3 fu=mix(vec3(.05,.025,.03),vec3(.42,.13,.05),gn)+vec3(1.5,.35,.04)*exp(-max(0.,pl.y)*20.)*(.5+gn);c=mix(c,fu,pen*smoothstep(.18,.5,gn+.18)*.95*(1.-cono));
 float er=length((u-vec2(.42,.59))*vec2(1.,.7));c+=vec3(1.2,.3,.04)*.0011/(er*er+.0012)*(.8+.2*sin(t*3.));
#else
 u.x+=.002*sin(u.y*30.+t*1.2)*smoothstep(.35,.7,u.y);c=im(u);c=pow(c,vec3(1.75))*vec3(.72,1.1,.55)*1.15;float r=smoothstep(.5,.8,vn(vec2((u.x-u.y*.45)*13.+t*.05,t*.05)));c+=vec3(.75,.9,.35)*r*.32*smoothstep(.2,.7,u.y);c=mix(c,vec3(.2,.32,.16),.25*smoothstep(.5,.3,u.y)*fb(vec2(u.x*5.+t*.1,u.y*8.)));
#endif
 float vel=fb(vP*1.6+vec2(t*.07,-t*.12));vec3 spento=mix(c*.2,col*lum(c)*.35,.5)*(.55+.7*vel);
 vec3 acc=pow(max(c,0.),vec3(1.22));acc=max(vec3(0.),mix(vec3(lum(acc)),acc,1.3))*.66;c=mix(spento,acc,on);
 float orlo=pow(bordo,2.2);c+=col*orlo*mix(.3,1.05,on)*(.7+.6*fb(vP*5.+vec2(t*.3,-t)));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
PORTALI.forEach((P, i) => {
  const a = ang(i), g = new T.Group(); g.position.copy(sulCerchio(a, RAGGIO)); g.rotation.y = -a; S.add(g); P.g = g; const c = P.col = new T.Color(P.c);
  M(F1, oro, g, 0, 0.13, 0); M(F2, blocchi, g, 0, 0.13, -0.1); M(F3, blocchiScuri, g, 0, 0.13, -0.15); M(F4, blocchi, g, 0, 0.13, -0.15); M(GRAD, tornito, g, 0, 0, 0.1);
  for (const s of [-1, 1]) { M(BASE, blocchi, g, s * 1.56, 0.3, 0.2); M(new T.CylinderGeometry(0.085, 0.085, 2.2, 14), tornito, g, s * 1.44, 1.45, 0.52); M(lathe([[0.1, 0], [0.17, 0.12], [0.19, 0.2], [0, 0.2]], 14), oro, g, s * 1.44, 2.44, 0.52); }
  P.u = { map: { value: carica(P.f + '.webp', 1) }, t: tempo, on: { value: act[i] }, col: { value: c } };
  P.vetro = M(VETRO, new T.ShaderMaterial({ uniforms: P.u, vertexShader: PV, fragmentShader: PF, defines: { MODO: P.m } }), g, 0, 0.13, 0.02); P.vetro.castShadow = false; P.vetro.userData.i = i;
  P.rune = M(NAS, new T.MeshBasicMaterial(add({ map: rune, color: c.clone() })), g, 0, 0.13, 0.365); P.rune.castShadow = false;
  const m = M(new T.CylinderGeometry(0.36, 0.42, 0.22, 24), oro, g, 0, 4.72, 0.55); m.rotation.x = PI / 2; const mm = M(new T.CylinderGeometry(0.31, 0.31, 0.02, 24), ferro, g, 0, 4.72, 0.665); mm.rotation.x = PI / 2;
  P.emb = M(new T.PlaneGeometry(0.58, 0.58), new T.MeshBasicMaterial(add({ map: EMB[i], color: c.clone() })), g, 0, 4.72, 0.69); P.emb.castShadow = false;
  P.luce = new T.PointLight(c, 0, 13, 1.7); P.luce.position.set(0, 1.9, 1.5); g.add(P.luce);
  P.raggi = []; for (let k = 0; k < 9; k++) { const q = M(VETRO, new T.MeshBasicMaterial(add({ color: c, opacity: 0, side: T.DoubleSide })), g, 0, 0.13 - k * 0.05, 0.3 + k * 0.33); q.scale.set(1 + k * 0.055, 1, 1); q.castShadow = q.receiveShadow = false; P.raggi.push(q); }
});

/* ---------- tavolo ---------- */
const tav = new T.Group(); tav.position.set(0, 0, 2.35); S.add(tav);
const ott = (r1, r2, h) => { const g = new T.CylinderGeometry(r1, r2, h, 8, 1); g.rotateY(PI / 8); return g; };
M(ott(1.25, 1.4, 0.2), blocchi, tav, 0, 0.1); M(ott(0.78, 1.2, 0.18), blocchiScuri, tav, 0, 0.29); M(ott(0.62, 0.72, 0.5), blocchi, tav, 0, 0.62); M(ott(1.5, 0.7, 0.26), blocchiScuri, tav, 0, 0.92); M(ott(1.86, 1.62, 0.1), blocchi, tav, 0, 1.08);
M(ott(1.9, 1.9, 0.035), oro, tav, 0, 1.14); const lastra = pietra('slab_tiles', 1, 1, { roughness: 0.55, envMapIntensity: 1.3 }); M(ott(1.84, 1.84, 0.05), lastra, tav, 0, 1.155);
const TOP = 1.182; for (const r of [0.93, 0.56]) { const q = M(new T.TorusGeometry(r, 0.011, 6, 90), oro, tav, 0, TOP); q.rotation.x = PI / 2; q.scale.z = 0.5; }
PORTALI.forEach((P, i) => { const a = -PI / 2 + (i - 2) * 0.52, x = Math.cos(a) * -1.42, z = -Math.sin(a) * 1.42; const o = M(new T.CylinderGeometry(0.2, 0.2, 0.012, 32), oro, tav, -x, TOP, z); const f = M(new T.CylinderGeometry(0.175, 0.175, 0.014, 32), ferro, tav, -x, TOP + 0.001, z); P.sig = M(new T.PlaneGeometry(0.33, 0.33), new T.MeshBasicMaterial(add({ map: EMB[i], color: P.col.clone() })), tav, -x, TOP + 0.012, z); P.sig.rotation.x = -PI / 2; P.sig.castShadow = false; });
const cuoio = pietra('brown_leather', 0.9, 0.9), rrect = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; };
const EX = (s, d, b = 0.012) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 });
function cornice(w, h, sp) { const s = rrect(w, h, 0.05); s.holes.push(rrect(w - sp * 2, h - sp * 2, 0.035)); return EX(s, 0.022, 0.006); }
const box = (x, ry, tinta) => {
  const g = new T.Group(); g.position.set(x, TOP + 0.01, 0.12); g.rotation.y = ry; tav.add(g); const W = 0.86, H = 1.16, m = cuoio.clone(); m.color.set(tinta);
  M(EX(rrect(W, H * 0.8, 0.045), 0.38), m, g, 0, H * 0.4 + 0.02, -0.4); M(EX(rrect(W + 0.03, H * 0.2, 0.045), 0.41), m, g, 0, H * 0.9 + 0.03, -0.415); const b = M(new T.BoxGeometry(W + 0.05, 0.028, 0.45), oro, g, 0, H * 0.8 + 0.025, -0.21);
  M(cornice(0.86, 1.14, 0.045), oro, g, 0, H / 2 + 0.03, 0.02); for (const s of [-1, 1]) for (const y of [0.055, H + 0.005]) { M(new T.SphereGeometry(0.032, 14, 10), oro, g, s * 0.41, y, 0.035); }
  const cg = new T.ShapeGeometry(rrect(0.755, 1.045, 0.035)), p = cg.attributes.position, u = cg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 0.755 + 0.5, p.getY(i) / 1.045 + 0.5);
  const k = M(cg, new T.MeshStandardMaterial({ color: '#241a12', roughness: 0.42, metalness: 0 }), g, 0, H / 2 + 0.03, 0.03); return k;
};
const carte = [box(-0.52, 0.16, '#8a3a2a'), box(0.52, -0.16, '#3a4a7a')];
///cards/collection', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifiers: [{ name: "Phlage, Titan of Fire's Fury" }, { name: 'Murktide Regent' }] }) }).then(r => r.json()).then(d => d.data.forEach((c, i) => new T.TextureLoader().setCrossOrigin('anonymous').load(c.image_uris.large, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; const m = carte[i].material; m.map = t; m.color.set('#fff'); m.emissive.set('#fff'); m.emissiveMap = t; m.emissiveIntensity = 0.16; m.needsUpdate = true; }))).catch(() => {});

/* ---------- fuoco ---------- */
const fiamme = [], FF = `uniform float t,s;varying vec2 v;${RUMORE}
void main(){vec2 p=v;p.x=(p.x-.5)*2.;float y=p.y;p.x+=(fb(vec2(v.x*2.+s,y*2.2-t*1.7))-.47)*1.5*y;float n=fb(vec2(p.x*2.6+s*3.,y*2.6-t*2.5));
float f=1.-abs(p.x)*(1.25+y*2.1)-y*.95+n*.85-.18;f*=smoothstep(0.,.09,y);f=smoothstep(.12,1.,f);vec3 c=mix(vec3(1.,.13,.01),vec3(1.,.5,.08),smoothstep(.05,.45,f));c=mix(c,vec3(1.,.9,.55),smoothstep(.4,.85,f));gl_FragColor=vec4(c*f*1.25,1.);}`;
function fiamma(x, y, z, w, h) { const g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0); for (let k = 0; k < 2; k++) { const q = M(g, new T.ShaderMaterial({ uniforms: { t: tempo, s: { value: rnd() * 9 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FF, ...add({ side: T.DoubleSide }) }), S, x, y, z + k * 0.05); q.castShadow = q.receiveShadow = false; q.renderOrder = 5; fiamme.push(q); } }
const PIED = lathe([[0.5, 0], [0.5, 0.14], [0.42, 0.2], [0.3, 0.3], [0.22, 0.5], [0.2, 0.85], [0.28, 1], [0.42, 1.1], [0.46, 1.16], [0, 1.16]], 24), bracieri = [];
for (const [x, z] of [[-4.5, 1.6], [4.5, 1.6]]) { M(PIED, tornito, S, x, 0, z); M(new T.SphereGeometry(0.36, 20, 12), new T.MeshBasicMaterial({ color: new T.Color(2.2, 0.55, 0.08) }), S, x, 1.18, z).scale.y = 0.3; fiamma(x, 1.24, z, 0.85, 1.25); const l = new T.PointLight('#ff8a3c', 30, 15, 1.8); l.position.set(x, 2.1, z + 0.1); S.add(l); const h = new T.Sprite(new T.SpriteMaterial(add({ map: alone, color: '#ff7a2a', opacity: 0.1 }))); h.scale.setScalar(3.2); h.position.set(x, 1.8, z); S.add(h); bracieri.push({ l, h, x }); }

/* ---------- modelli CC0 ---------- */
const GL = new GLTFLoader(), mod = (n, f) => attese.push(GL.loadAsync(url(n + '.glb')).then(g => { g.scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); f(g.scene, k => { const o = g.scene.getObjectByName(k).clone(); o.position.set(0, 0, 0); return o; }); }));
const metti = (o, x, y, z, s = 1, ry = 0, p = S) => { const g = new T.Group(); g.add(o); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; p.add(g); return g; };
const PIL = lathe([[0.6, 0], [0.6, 0.12], [0.5, 0.18], [0.46, 0.26], [0.46, 0.78], [0.52, 0.84], [0.58, 0.92], [0.58, 1], [0, 1]], 8);
mod('gothic_statue', s => { for (const k of [-1.5, -0.5, 0.5, 1.5]) { const a = k * PASSO, p = sulCerchio(a, 8.15); const b = M(PIL, blocchi, S, p.x, 0, p.z); b.rotation.y = -a + PI / 8; metti(s.clone(), p.x, 1, p.z, 0.98, -a); } });
mod('stone_fire_pit', s => { for (const b of bracieri) metti(s.clone(), b.x, 1.22, 1.6, 0.66, b.x); });
mod('lion_head', s => { for (const k of [-1, 0, 1]) { const a = k * PI / 4; metti(s.clone(), Math.sin(a) * 0.88, 0.2, Math.cos(a) * 0.88, 1.3, a, tav); } });
mod('brass_candleholders', (s, g) => { s.traverse(o => { if (o.isMesh && /flame/.test(o.material.name)) { o.material = new T.MeshBasicMaterial({ color: new T.Color(5, 2.3, 0.6) }); o.castShadow = false; } }); for (const k of [-1, 1]) { metti(g('brass_candleholder_03'), k * 1.28, TOP, -0.42, 1.15, k, tav); metti(g('brass_candleholder_01'), k * 1.12, TOP, 0.62, 0.8, 0, tav); } });
mod('brass_goblets', (s, g) => { metti(g('brass_goblet_01'), 1.44, TOP, 0.12, 1.1, 0, tav); metti(g('brass_goblet_02'), -1.46, TOP, 0.06, 1.1, 0, tav); });
mod('ornate_medieval_dagger', (s, g) => { const d = g('ornate_medieval_dagger'); d.rotation.set(PI / 2, 0, 0); const q = metti(d, 0.12, TOP + 0.025, 0.86, 1.25, 1.95, tav); });
mod('treasure_chest', s => { metti(s, 6.2, 0, -0.4, 1.05, -1.0); });
mod('rock_moss_set_01', (s, g) => { const N = ['01', '02', '03', '04', '05', '06']; for (const [a, r, k, sc] of [[1.27, 7.6, 0, 0.5], [1.38, 8.1, 3, 0.62], [0.74, 7.9, 4, 0.33], [1.2, 6.9, 5, 0.25], [-1.3, 7.9, 1, 0.55], [-1.42, 7.3, 2, 0.4], [-0.73, 7.8, 5, 0.28]]) { const p = sulCerchio(a, r); metti(g('rock_moss_set_01_rock' + N[k]), p.x, 0.12, p.z, sc, a * 7); } });
mod('fern_02', (s, g) => { s.traverse(o => { if (o.isMesh) { o.material.side = T.DoubleSide; o.material.alphaTest = 0.4; o.material.transparent = false; } }); const L = 'abcd'; for (let k = 0; k < 13; k++) { const a = tra(0.72, 1.45), p = sulCerchio(a, tra(6.9, 8)); metti(g('fern_02_' + L[k % 4]), p.x, 0.02, p.z, tra(0.9, 1.7), rnd() * 6); } });

/* ---------- luci ---------- */
for (const k of [-1, 1]) { const l = new T.SpotLight('#ffc28a', 60, 13, 0.5, 0.8, 1.6); l.position.set(k * 2.4, 4.6, -1.5); l.target.position.copy(sulCerchio(k * PASSO, 8.1, 1.8)); S.add(l, l.target); }
S.add(new T.HemisphereLight('#7a8cc8', '#2a1c18', 0.38));
const luna = new T.SpotLight('#a9c0ff', 520, 30, 0.42, 0.7, 1.7); luna.position.set(1.4, 14, -1.5); luna.target.position.set(0, 0, 1.8); luna.castShadow = true; luna.shadow.mapSize.setScalar(mobile ? 1024 : 2048); luna.shadow.bias = -0.0004; luna.shadow.normalBias = 0.03; S.add(luna, luna.target);
const caldo = new T.SpotLight('#ff9a4e', 90, 22, 0.95, 0.8, 1.6); caldo.position.set(-4.4, 3.2, 3.4); caldo.target.position.set(1.2, 1, 0); caldo.castShadow = true; caldo.shadow.mapSize.setScalar(1024); caldo.shadow.bias = -0.0006; caldo.shadow.normalBias = 0.04; S.add(caldo, caldo.target);
const fronte = new T.SpotLight('#ffd9b0', 34, 14, 0.42, 0.9, 1.5); fronte.position.set(0.6, 5.2, 8.2); fronte.target.position.set(0, 1.5, 2.3); S.add(fronte, fronte.target);
{ const g = new T.CylinderGeometry(1.3, 3.2, 13, 40, 1, true), q = M(g, new T.ShaderMaterial({ uniforms: { t: tempo }, vertexShader: 'varying vec2 v;varying vec3 n,e;void main(){v=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=-normalize(m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: `uniform float t;varying vec2 v;varying vec3 n,e;${RUMORE}void main(){float a=pow(abs(dot(normalize(n),e)),2.2);float r=.45+.75*fb(vec2(v.x*26.,t*.06));gl_FragColor=vec4(vec3(.42,.56,1.)*a*r*.085*smoothstep(0.,.35,v.y),1.);}`, ...add({ side: T.DoubleSide }) }), S, 0.6, 6.4, 0.6); q.rotation.z = -0.06; q.castShadow = q.receiveShadow = false; }

/* ---------- particelle: polvere, scintille, lucciole, spruzzi ---------- */
{ const p = [], c = [], d = [], s = [], put = (P, col, tipo, size) => { p.push(P.x, P.y, P.z); c.push(col.r, col.g, col.b); d.push(tipo, rnd(), rnd()); s.push(size); };
  for (let i = 0; i < 260; i++) put(new V3(tra(-7, 7), tra(0.2, 7), tra(-7, 6)), new T.Color('#8a94b8'), 0, tra(2, 5));
  for (const b of bracieri) for (let i = 0; i < 34; i++) put(new V3(b.x + tra(-0.25, 0.25), 1.35, 1.6 + tra(-0.25, 0.25)), new T.Color(2, 0.7, 0.14), 1, tra(3, 7));
  PORTALI.forEach((P, k) => { const a = ang(k); for (let i = 0; i < 56; i++) { const q = sulCerchio(a, RAGGIO - tra(0.2, 3)); q.x += tra(-1, 1) * Math.cos(a); q.z += tra(-1, 1) * Math.sin(a); q.y = tra(0.2, 3.4); put(q, P.col.clone().multiplyScalar(1.5), 10 + k, tra(4, 10)); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('d', new T.Float32BufferAttribute(d, 3)); g.setAttribute('s', new T.Float32BufferAttribute(s, 1));
  const q = new T.Points(g, new T.ShaderMaterial({ uniforms: { t: tempo, on: { value: act }, map: { value: alone }, k: { value: 1 } }, vertexShader: `attribute vec3 color,d;attribute float s;uniform float t,k,on[5];varying vec3 c;void main(){vec3 p=position;float f=1.;if(d.x<.5){p+=vec3(sin(t*.13+d.y*40.),sin(t*.1+d.z*40.)*.6,cos(t*.11+d.y*30.))*.6;f=.35+.3*sin(t+d.y*50.);}else if(d.x<1.5){float l=fract(t*(.25+d.y*.3)+d.z);p.y+=l*3.2;p.x+=sin(l*7.+d.y*20.)*.3*l;p.z+=cos(l*6.+d.z*20.)*.3*l;f=(1.-l)*smoothstep(0.,.08,l);}else{int i=int(d.x-9.5);float a=i==0?on[0]:i==1?on[1]:i==2?on[2]:i==3?on[3]:on[4];if(i==3){float l=fract(t*(.12+d.y*.14)+d.z);p.y=.2+l*4.4;p.x+=sin(l*8.+d.y*30.)*.4;f=(1.-l)*1.5;}else if(i==4){p+=vec3(sin(t*.5+d.y*60.),sin(t*.7+d.z*60.)*.5,cos(t*.4+d.y*50.))*.7;f=max(0.,sin(t*1.7+d.z*80.));}else{p+=vec3(sin(t*.3+d.y*60.),sin(t*.35+d.z*60.),cos(t*.3+d.y*50.))*.45;f=.5+.4*sin(t*1.3+d.z*70.);}f*=.05+a;}c=color*f;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=s*k/-m.z;gl_Position=projectionMatrix*m;}`, fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){gl_FragColor=vec4(c*texture2D(map,gl_PointCoord).a,1.);}', ...add() })); q.frustumCulled = false; S.add(q); S.userData.pt = q.material.uniforms.k; }
const fumo = tela(256, 256, g => { for (let i = 0; i < 46; i++) { const x = tra(60, 196), y = tra(80, 176), r = tra(24, 60), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#ffffff14'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); } });
for (let i = 0; i < 20; i++) { const a = tra(-1.4, 1.4), p = sulCerchio(a, tra(4, 8.2)), k = Math.max(0, Math.min(4, Math.round(a / PASSO + 2))), q = new T.Sprite(new T.SpriteMaterial({ map: fumo, transparent: true, depthWrite: false, opacity: 0.5 })); q.scale.set(tra(4, 6.5), tra(1.3, 2.2), 1); q.position.set(p.x, tra(0.25, 0.65), p.z); S.add(q); const x0 = q.position.x, f = rnd() * 9, base = new T.Color('#4a4e68'); anim.push(t => { q.position.x = x0 + Math.sin(t * 0.12 + f) * 0.8; q.material.color.copy(base).lerp(PORTALI[k].col, act[k] * 0.3); q.material.opacity = 0.2 + 0.12 * Math.sin(t * 0.3 + f); }); }

/* ---------- pavimento bagnato con riflessi veri ---------- */
const RT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: false }), specchio = new T.PerspectiveCamera(), piano = [new T.Plane(new V3(0, 1, 0), -0.005)], uP = { uR: { value: RT.texture }, uRes: { value: new T.Vector2() }, uT: tempo };
pavM.onBeforeCompile = s => { Object.assign(s.uniforms, uP);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform sampler2D uR;uniform vec2 uRes;uniform float uT;${RUMORE}`)
    .replace('#include <map_fragment>', '#include <map_fragment>\nfloat poz=smoothstep(.47,.6,fb(vW.xz*.42+3.));diffuseColor.rgb*=mix(.85,.4,poz);')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(max(.5,roughnessFactor*.85),.42,poz);')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,poz*.93));')
    .replace('#include <opaque_fragment>', `vec2 su=gl_FragCoord.xy/uRes;su.y=1.-su.y;su+=(normal-nonPerturbedNormal).xy*vec2(.05,.09)+poz*.0025*vec2(vn(vW.xz*7.+uT*.6)-.5,vn(vW.xz*7.-uT*.6)-.5);
float br=mix(.016,.0015,poz);vec3 rf=vec3(0.);for(int i=0;i<9;i++){float k=float(i);vec2 o=vec2(cos(k*2.4),sin(k*2.4)*2.2)*sqrt(k/9.)*br;rf+=min(texture2D(uR,su+o).rgb,vec3(3.));}rf/=9.;
float fr=mix(.07,1.,pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.6));outgoingLight+=rf*fr*mix(.42,1.05,poz);\n#include <opaque_fragment>`); };
const mira = new V3();
function riflessi() { specchio.copy(cam, false); specchio.position.set(cam.position.x, -cam.position.y, cam.position.z); specchio.up.set(0, 1, 0); specchio.lookAt(mira.x, -mira.y, mira.z); specchio.updateMatrixWorld(); pav.visible = false; R.clippingPlanes = piano; const a = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(RT); R.clear(); R.render(S, specchio); R.setRenderTarget(null); R.clippingPlanes = []; R.shadowMap.autoUpdate = a; pav.visible = true; }

/* ---------- immagine finale ---------- */
const comp = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: mobile ? 2 : 4 })); comp.addPass(new RenderPass(S, cam)); const bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.2, 0.5, 1.15); comp.addPass(bloom); comp.addPass(new OutputPass());
let qual = GRAF == 'alta' ? 1 : GRAF == 'leggera' ? 0.55 : mobile ? 0.8 : 1, W = 1, H = 1, vert = false;
function misura() { W = innerWidth; H = innerHeight; vert = W < H; const pr = Math.min(devicePixelRatio, mobile ? 1.75 : 1.5) * qual; R.setPixelRatio(pr); R.setSize(W, H, false); comp.setPixelRatio(pr); comp.setSize(W, H); uP.uRes.value.set(Math.floor(W * pr), Math.floor(H * pr)); RT.setSize(W * pr * (mobile ? 0.35 : 0.5) | 0, H * pr * (mobile ? 0.35 : 0.5) | 0); cam.aspect = W / H; cam.fov = vert ? 58 : Math.min(58, Math.max(38, 2 * Math.atan(0.655 / cam.aspect) * 180 / PI)); cam.updateProjectionMatrix(); S.userData.pt.value = H * pr * 0.0125; }
addEventListener('resize', misura);

/* ---------- comandi ---------- */
const punt = { x: 0, y: 0 }, liscio = { x: 0, y: 0 }, posa = { p: new V3(0, 2.75, 9.1), m: new V3(0, 2.05, 0) }; let vista = 0, volo = -1, giro = 0;
const ray = new T.Raycaster(); let giu = null;
$('c').addEventListener('pointerdown', e => { giu = [e.clientX, e.clientY]; });
$('c').addEventListener('pointerup', e => { if (!giu) return; const dx = e.clientX - giu[0]; giu = null; if (vista ? Math.abs(dx) > 45 : false) return; if (Math.abs(dx) > 45) return scegli(Math.max(0, Math.min(4, sel - Math.sign(dx)))); ray.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); if (volo >= 0 || toccaMazzi() || vista) return; const h = ray.intersectObjects(PORTALI.map(p => p.vetro))[0]; if (h) scegli(h.object.userData.i); });
addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { punt.x = e.clientX / W * 2 - 1; punt.y = e.clientY / H * 2 - 1; } });
addEventListener('keydown', e => { if (vista) return; if (e.key == 'ArrowRight') scegli(Math.min(4, sel + 1)); if (e.key == 'ArrowLeft') scegli(Math.max(0, sel - 1)); });
const { max, min, floor } = Math;
const leggi = (k, d) => { try { return JSON.parse(localStorage.getItem('mlab-' + k)) ?? d; } catch { return d; } }, salva = (k, v) => { try { localStorage.setItem('mlab-' + k, JSON.stringify(v)); return true; } catch { return false; } };
let UID = leggi('uid', ''), MIEI = [], VIA = {}; const cassetto = () => 'mazzi' + (UID ? '-' + UID : '');
function apriCassetto() { const c = leggi(cassetto(), {}); MIEI = c.mazzi || []; VIA = c.via || {}; } apriCassetto();
function chiudiCassetto(daNuvola) { if (!salva(cassetto(), { mazzi: MIEI, via: VIA })) avviso('Spazio pieno: non riesco a salvare il mazzo su questo dispositivo'); if (!daNuvola) nuvolaTraPoco(); }
const FIREBASE = { apiKey: 'AIzaSyApGlnUewfuf1BqRR9e6qvwy7XxhxeXHYA', authDomain: 'combo--lab.firebaseapp.com', projectId: 'combo--lab', storageBucket: 'combo--lab.firebasestorage.app', messagingSenderId: '343425631690', appId: '1:343425631690:web:9df781cee2c2fca0da7b33' };
let FB = null, UT = null, NUV = { s: 'off', m: '' }, nuvT = 0, nuvQ = null;
const firebase = () => FB ??= Promise.all([import('./lib/firebase/firebase-app.js'), import('./lib/firebase/firebase-auth.js'), import('./lib/firebase/firebase-firestore-lite.js')]).then(async ([A0, A, F]) => { const app = A0.initializeApp(FIREBASE, 'mlab'), auth = A.getAuth(app); await auth.authStateReady(); return { A, F, auth, db: F.getFirestore(app) }; }).catch(e => { FB = null; throw e; });
const nuv = (s, m = '') => { NUV = { s, m }; disegnaAccount(); };
/* email mai per intero sullo schermo: st***@gmail.com */
const censura = e => (e || '').replace(/^([^@]{1,2})[^@]*/, '$1***');
const ERR = { 'auth/invalid-credential': 'Email o password sbagliate', 'auth/wrong-password': 'Email o password sbagliate', 'auth/user-not-found': 'Email o password sbagliate', 'auth/invalid-email': 'L’email non è scritta bene', 'auth/email-already-in-use': 'Questa email ha già un account: usa «Accedi»', 'auth/weak-password': 'La password deve avere almeno 6 caratteri', 'auth/missing-password': 'Scrivi la password', 'auth/too-many-requests': 'Troppi tentativi: aspetta qualche minuto', 'auth/network-request-failed': 'Sembra che tu sia offline' }, errore = e => ERR[e.code] || (navigator.onLine ? 'Non riuscito: ' + (e.code || e.message) : 'Sembra che tu sia offline');
/* unione di due elenchi: di ogni mazzo vince la versione più recente; un mazzo eliminato resta eliminato, a meno che sia stato modificato dopo */
function unisci(a, b) { const via = { ...a.via }; for (const k in b.via) via[k] = max(via[k] || 0, b.via[k]); const M = new Map(); for (const m of [...a.mazzi, ...b.mazzi]) { const o = M.get(m.id); if (!o || m.agg > o.agg) M.set(m.id, m); } return { mazzi: [...M.values()].filter(m => !(via[m.id] >= m.agg)).sort((x, y) => y.agg - x.agg || (x.id < y.id ? -1 : 1)), via: Object.fromEntries(Object.entries(via).sort((x, y) => y[1] - x[1]).slice(0, 300)) }; }
function nuvolaTraPoco(ms = 1500) { if (!UT) return; clearTimeout(nuvT); nuvT = setTimeout(sincronizza, ms); }
async function sincronizza() { if (!UT) return; if (nuvQ) { await nuvQ; return nuvolaTraPoco(200); } nuv('sync'); const io = UT.uid; nuvQ = (async () => { try { const { F, db } = await firebase(), rif = F.doc(db, 'users', io, 'mlab', 'mazzi'), d = await F.getDoc(rif), su = d.exists() ? JSON.parse(d.data().json) : { mazzi: [], via: {} }; if (!UT || UT.uid != io) return; const u = unisci({ mazzi: MIEI, via: VIA }, su), testo = JSON.stringify(u); if (testo != JSON.stringify({ mazzi: MIEI, via: VIA })) { MIEI = u.mazzi; VIA = u.via; chiudiCassetto(true); aggiornaMazzi(); } if (testo != JSON.stringify(su)) await F.setDoc(rif, { json: testo, agg: Date.now() }); nuv('ok'); } catch (e) { console.warn('sincronizzazione', e.code || e.message); nuv('err', e.code == 'permission-denied' ? 'L’account non permette ancora di salvare i mazzi di Magic Lab' : errore(e)); } })(); await nuvQ; nuvQ = null; }
function entra(u) { const ospite = UID ? null : { mazzi: MIEI, via: {} }; UT = u; UID = u.uid; salva('uid', UID); apriCassetto(); if (ospite && ospite.mazzi.length) { const x = unisci(ospite, { mazzi: MIEI, via: VIA }); MIEI = x.mazzi; VIA = x.via; chiudiCassetto(true); try { localStorage.removeItem('mlab-mazzi'); } catch { /* resta la copia */ } } aggiornaMazzi(); return sincronizza(); }
function esci_() { UT = null; UID = ''; salva('uid', ''); apriCassetto(); nuv('off'); aggiornaMazzi(); }
const avviaConto = () => firebase().then(({ auth }) => auth.currentUser ? entra(auth.currentUser) : esci_()).catch(() => nuv('err', 'Sei offline: i mazzi si salvano qui e vanno nell’account appena torna la rete'));
addEventListener('online', () => { if (UID && !UT) firebase().then(({ auth }) => auth.currentUser && entra(auth.currentUser)).catch(() => { }); else nuvolaTraPoco(500); }); document.addEventListener('visibilitychange', () => { if (document.visibilityState == 'visible') nuvolaTraPoco(400); else if (nuvT && UT) { clearTimeout(nuvT); nuvT = 0; sincronizza(); } });
/* ogni portale porta a un'arena */
function scegli(i) { sel = (i + 5) % 5; const P = PORTALI[sel]; $('piano').textContent = P.n; $('piano').style.color = P.c; }
let meta = '', andato = false; const vaiA = u => { if (!andato) { andato = true; location.href = u; } }, arrivato = () => vaiA(meta), ricorda = salva;
function varca() { const P = PORTALI[sel]; if (volo >= 0 || andato) return; ricorda('arena', P.a); meta = 'gioca.html?arena=' + P.a + (scelta_.lui == 'caso' && SORTE ? '&lui=' + encodeURIComponent(SORTE) : ''); $('lampo').style.background = P.c; if (fermo) return arrivato(); if (vista) { vista = 0; document.body.classList.remove('vicino'); } volo = 0; setTimeout(arrivato, 4200); }
$('gioca').onclick = $('sfDuella').onclick = varca;
const alTavolo = q => { if (volo >= 0 || andato) return; const l = $('lampo'); l.style.background = '#050409'; l.style.transition = 'opacity .35s'; l.style.opacity = 1; setTimeout(() => vaiA(`gioca.html?arena=${PORTALI[sel].a}&${q}`), fermo ? 50 : 360); };

/* ---------- la sfida: ci si avvicina al tavolo, i due mazzi si aprono e si vede chi gioca contro chi ---------- */
let PRONTI = {}, SORTE = ''; const scelta_ = leggi('scelta', { io: 'boros', lui: 'caso' }), CHI = ['io', 'lui'];
const crea_ = (t, x = '', c = '') => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; return e; }, conta_ = l => l.reduce((a, [n]) => a + n, 0);
const mazzoDi = k => { const id = k == 'lui' && scelta_.lui == 'caso' ? SORTE : scelta_[k]; return PRONTI[id] || MIEI.find(m => m.id == id) || PRONTI[k == 'io' ? 'boros' : SORTE]; };
/* dati delle carte: immagini, tipi e rarità, chiesti una volta per mazzo */
const SCHEDE = new Map(), primaFaccia = n => n.split(' // ')[0], infoDi = m => { const no = [...new Set(m.lista.map(e => primaFaccia(e[1])))].filter(n => !SCHEDE.has(n)).slice(0, 75); return no.length ? fetch('https://api.scryfall.com/cards/collection', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifiers: no.map(name => ({ name })) }) }).then(r => r.json()).then(d => d.data.forEach(c => SCHEDE.set(primaFaccia(c.name), c))) : Promise.resolve(); };
const spicco = m => m.lista.map(([n, c]) => { const x = SCHEDE.get(primaFaccia(c)); return !x || /Land/.test(x.type_line) ? null : [x, ({ mythic: 40, rare: 25, uncommon: 10 }[x.rarity] || 0) + n * 3 + x.cmc + (/Creature|Planeswalker/.test(x.type_line) ? 12 : 0)]; }).filter(Boolean).sort((a, b) => b[1] - a[1]).map(e => e[0]);
const TEX = new Map(), figura_ = (c, grande) => { const u = (c.image_uris || c.card_faces[0].image_uris)[grande && !mobile ? 'large' : 'normal']; if (!TEX.has(u)) TEX.set(u, new Promise(ok => new T.TextureLoader().setCrossOrigin('anonymous').load(u, async t => { try { await t.image.decode(); } catch { /* si decodifica al volo */ } t.colorSpace = T.SRGBColorSpace; t.anisotropy = mobile ? 4 : 16; R.initTexture(t); ok(t); }, undefined, () => { TEX.delete(u); ok(null); }))); return TEX.get(u); };
const vesti = (m, t) => { m.map = m.emissiveMap = t; m.color.set('#fff'); m.emissive.set('#fff'); m.emissiveIntensity = 0.16; m.needsUpdate = true; };
/* cinque carte di spicco salgono da ogni scatola e si aprono a ventaglio */
const FAN = carte.map(k => [0, 1, 2, 3, 4].map(() => { const q = M(k.geometry, new T.MeshStandardMaterial({ color: '#241a12', roughness: 0.42, side: T.DoubleSide }), k.parent, 0, 0.6, -0.2); q.castShadow = false; q.visible = false; q.userData.piena = false; return q; }));
let aperto = 0, apreT = performance.now(), giroM = 0; anim.push(() => { const ora = performance.now(), dt = Math.min(0.05, (ora - apreT) / 1000); apreT = ora; const v = vista ? 1 : 0; if (aperto == v) return; aperto = fermo ? v : v ? Math.min(1, aperto + dt / 1.1) : Math.max(0, aperto - dt / 0.6); RIT.ombre = 2;
  FAN.forEach((F, s) => { const g = carte[s].parent, l = s ? 1 : -1, e = liscia(aperto); g.position.x = l * (0.52 + 0.12 * e); F.forEach((q, i) => { const k = liscia(Math.max(0, Math.min(1, aperto * 1.5 - i * 0.1))), a = (i - 2) * 0.21 * k; q.visible = q.userData.piena && aperto > 0.02; q.position.set(Math.sin(a) * 1.05, 0.62 + k * 1.0 + (Math.cos(a) - 1) * 1.05, -0.2 + i * 0.014 + k * 0.1); q.rotation.set(-0.08 * k, 0, -a); q.scale.setScalar(0.62); }); }); });
async function mostraSfida() { const g = ++giroM; CHI.forEach((k, s) => { const m = mazzoDi(k), b = $('sf-' + k); if (!m) return; b.querySelector('b').textContent = m.nome; b.querySelector('em').textContent = conta_(m.lista) + ' carte'; b.querySelector('small').textContent = s ? scelta_.lui == 'caso' ? 'Avversario, a caso' : 'Avversario' : 'Tu'; });
  await Promise.all(CHI.map(async (k, s) => { const m = mazzoDi(k); if (!m) return; try { await infoDi(m); if (g != giroM) return; const L = spicco(m); if (!L.length) return; const t = await figura_(L[0], 1); if (g != giroM) return; if (t) vesti(carte[s].material, t); if (!vista) return; for (let i = 0; i < 5; i++) { const q = FAN[s][i], c = L[(i + 3) % 5] || L[i % L.length], x = await figura_(c); if (g != giroM) return; if (x) { vesti(q.material, x); q.userData.piena = true; q.visible = aperto > 0.02; } } } catch { /* senza rete restano le scatole */ } })); }
const mazziPronti = fetch('mazzi.json').then(r => r.json()).then(d => { for (const k in d) PRONTI[k] = { ...d[k], id: k }; const F = Object.values(PRONTI).filter(m => !/Storm|Amulet|Goryo/.test(m.nome) && m.id != scelta_.io); SORTE = F[Math.floor(Math.random() * F.length)].id; return mostraSfida(); }).catch(e => console.warn('mazzi', e));
const daHash = () => { const v = location.hash == '#sfida' ? 1 : 0; if (volo >= 0 || v == vista) return; vista = v; document.body.classList.toggle('vicino', !!v); if (v) mostraSfida(); else $('elenco').classList.remove('si'); };
addEventListener('hashchange', daHash); const apriSfida = () => { if (volo < 0 && !andato) location.hash = 'sfida'; }, chiudiSfida = () => { history.replaceState(null, '', location.pathname + location.search); daHash(); };
$('deck').onclick = apriSfida; $('sfIndietro').onclick = chiudiSfida; $('sfSala').onclick = () => alTavolo('sala'); $('conto').onclick = $('stato').onclick = () => { $('opzioni').classList.remove('si'); alTavolo('conto'); };
/* elenco completo di un mazzo, e da lì si cambia */
const foglio = (...x) => { $('elenco').replaceChildren(...x); $('elenco').classList.add('si'); $('elenco').scrollTop = 0; }, bott = (t, f, c = '') => { const b = crea_('button', t, c); b.onclick = f; return b; }, viaElenco = () => $('elenco').classList.remove('si');
function apriMazzo(k) { const m = mazzoDi(k); if (!m) return; const G = { Creature: [], Magie: [], Terre: [] }; let noti = 0; for (const e of m.lista) { const t = SCHEDE.get(primaFaccia(e[1]))?.type_line.split(' // ')[0]; if (t) noti++; G[/Land/.test(t) ? 'Terre' : /Creature/.test(t) ? 'Creature' : 'Magie'].push(e); } const c = crea_('div', '', 'cat'); for (const [t, L] of noti ? Object.entries(G) : [['Carte', m.lista]]) { if (!L.length) continue; const d = crea_('div'), u = crea_('ul'); d.append(crea_('h3', `${t} (${conta_(L)})`), u); for (const [n, x] of L) u.append(crea_('li', `${n} ${x}`)); c.append(d); } const f = crea_('div', '', 'fila'); f.append(bott('← Indietro', viaElenco), bott('Cambia mazzo', () => cambia(k), 'p')); foglio(crea_('h2', m.nome), f, c); }
function cambia(k) { const c = crea_('div', '', 'scelte'), prendi = id => { scelta_[k] = id; salva('scelta', scelta_); viaElenco(); FAN[CHI.indexOf(k)].forEach(q => { q.userData.piena = q.visible = false; }); mostraSfida(); }; if (k == 'lui') { const b = bott('A caso', () => { const F = Object.keys(PRONTI).filter(i => i != SORTE && i != scelta_.io && !/storm|amulet|goryo/.test(i)); SORTE = F[Math.floor(Math.random() * F.length)]; prendi('caso'); }); b.append(crea_('small', 'Uno dei mazzi pronti')); c.append(b); } for (const m of [...MIEI, ...Object.values(PRONTI)]) { const n = conta_(m.lista), b = bott(m.nome, () => prendi(m.id)); b.append(crea_('small', n < 60 ? `Mancano ${60 - n} carte` : `${MIEI.includes(m) ? 'Tuo, ' : ''}${n} carte`)); b.disabled = n < 60; b.setAttribute('aria-pressed', scelta_[k] == m.id); c.append(b); } const f = crea_('div', '', 'fila'); f.append(bott('← Indietro', () => apriMazzo(k))); foglio(crea_('h2', k == 'io' ? 'Con quale mazzo giochi?' : 'Contro quale mazzo?'), f, c); }
$('sf-io').onclick = () => apriMazzo('io'); $('sf-lui').onclick = () => apriMazzo('lui');
/* tocco sulle scatole dei mazzi: dalla stanza apre la sfida, da vicino apre l'elenco */
function toccaMazzi() { const h = ray.intersectObjects(carte.map(k => k.parent), true).find(h => h.object.visible); if (!h) return false; if (!vista) apriSfida(); else apriMazzo(CHI[carte.findIndex(k => k.parent == h.object.parent)]); return true; }

/* ---------- account: si vede in alto se i mazzi sono sincronizzati ---------- */
function disegnaAccount() { const [s, t, g] = !UID ? ['off', 'Non connesso', ''] : NUV.s == 'ok' ? ['ok', 'Sincronizzato', '✓'] : NUV.s == 'err' ? ['err', 'Non sincronizzato', '!'] : ['sync', 'Sincronizzo…', ''], b = $('stato'); if (UT) salva('chi', censura(UT.email)); else if (!UID) localStorage.removeItem('mlab-chi'); b.dataset.s = s; b.firstChild.textContent = UID ? leggi('chi', '') || 'Account' : 'Accedi'; b.querySelector('i').textContent = g; b.querySelector('em').textContent = t; b.title = NUV.m || (UID ? 'Apri il tuo account' : 'Accedi per ritrovare i mazzi su ogni dispositivo'); }
const aggiornaMazzi = () => mostraSfida(), avviso = t => console.warn(t); disegnaAccount();
/* impostazioni: valgono per la stanza e per le arene */
const mostraOpz = () => { document.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g == (GRAF || 'auto'))); document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m == 1) == fermo)); };
$('opz').onclick = () => { mostraOpz(); $('opzioni').classList.add('si'); $('chiudi').focus(); }; $('chiudi').onclick = () => $('opzioni').classList.remove('si'); addEventListener('keydown', e => { if (e.key != 'Escape') return; if ($('opzioni').classList.contains('si')) $('chiudi').click(); else if ($('elenco').classList.contains('si')) viaElenco(); else if (vista) chiudiSfida(); });
document.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { ricorda('grafica', b.dataset.g); location.reload(); }; }); document.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { ricorda('calmo', b.dataset.m == 1); location.reload(); }; });
/* se si torna qui con «indietro» la pagina può riapparire com'era: la si rimette a posto */
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
/* mentre si guarda la stanza si scarica già il motore di gioco */
function prepara() { if (navigator.connection?.saveData) return; for (const f of ['motore.wasm.gz', 'indice.json.gz', PORTALI[sel].a + '.js']) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = f; document.head.append(l); } }
/* è un gioco, non una pagina: tenendo premuto niente testo evidenziato né menu del browser (tranne nei campi di testo) */
for (const n of ['selectstart', 'contextmenu', 'dragstart']) document.addEventListener(n, e => { if (!e.target.closest?.('input,textarea,select')) e.preventDefault(); });
function inVerticale(a, p, m) { const P = sulCerchio(a, RAGGIO), d = new V3(-P.x, 0, 2.35 - P.z).normalize(); p.set(d.x * 6.3, 3.0, 2.35 + d.z * 6.3); m.set(P.x * 0.5, 1.55, (P.z + 2.35) * 0.5); }
const liscia = k => k * k * (3 - 2 * k);
function telecamera(dt, t) {
  const k = 1 - Math.exp(-dt * 2.6); liscio.x += (punt.x - liscio.x) * k; liscio.y += (punt.y - liscio.y) * k; giro += ((vert ? ang(sel) : ang(sel) * 0.07) - giro) * k;
  const p = new V3(), m = new V3();
  if (vista) { p.set(0, vert ? 2.9 : 2.6, vert ? 8.1 : 6.5); m.set(0, vert ? 1.75 : 1.85, 2.3); } else if (vert) inVerticale(giro, p, m); else { p.set(0, 2.75, 9.1); m.set(Math.sin(giro) * 8, 1.95, -2); }
  posa.p.lerp(p, k); posa.m.lerp(m, k); cam.position.copy(posa.p); mira.copy(posa.m);
  if (!fermo) { cam.position.x += liscio.x * 0.55 + Math.sin(t * 0.21) * 0.1; cam.position.y += -liscio.y * 0.22 + Math.sin(t * 0.27) * 0.04; }
  if (volo >= 0) { volo += dt / 2.6; const f = liscia(Math.min(1, volo)) ** 1.6, a = ang(sel), d = sulCerchio(a, RAGGIO - 0.35, 1.75), c = new V3(d.x * 0.35 + (a >= 0 ? 2.4 : -2.4) * Math.sin(f * PI), 2.4, 1), u = cam.position.clone(); cam.position.set(0, 0, 0).addScaledVector(u, (1 - f) ** 2).addScaledVector(c, 2 * f * (1 - f)).addScaledVector(d, f * f); mira.lerp(sulCerchio(a, RAGGIO + 2, 1.75), Math.min(1, f * 1.7)); $('lampo').style.opacity = volo < 1 ? Math.max(0, (f - 0.8) / 0.2) : Math.max(0, 1 - (volo - 1) * 2.2); if (volo >= 1) { $('lampo').style.opacity = 1; arrivato(); } }
  cam.lookAt(mira);
}
/* ---------- fluidità: ombre e riflessi meno spesso sul telefono, risoluzione che si adatta, niente scatti al primo uso ---------- */
const AUTO_ = !GRAF || GRAF == 'auto', SNELLO = GRAF == 'leggera' || (mobile && GRAF != 'alta'), CH_ = 'mlab-ritmo-' + (window.ARENA || 'stanza');
const RIT = { n: 0, ombre: 3, lieve: 0, c: [], prima: 0, buona: 0, fatto: !AUTO_, salta: 40 };
if (SNELLO) { const b = comp.passes[1], f = b.setSize; b.setSize = (w, h) => f.call(b, w * 0.5, h * 0.5); R.shadowMap.autoUpdate = false; }
/* quello che questo dispositivo ha retto l'ultima volta; ogni volta si riprova un filo più su */
if (AUTO_) try { const v = JSON.parse(localStorage.getItem(CH_)); if (v && v.q > 0.4 && v.q < 1) { qual = Math.min(qual, v.q + 0.05); RIT.lieve = v.l ? 1 : 0; } } catch { /* si parte da capo */ }
function ombre(moto) { RIT.n++; if (!SNELLO) return; if (moto == null) { if (RIT.ombre > 0) { RIT.ombre--; R.shadowMap.needsUpdate = true; } return; } const p = (moto ? 2 : 6) * (RIT.lieve ? 2 : 1); if (RIT.n % p == 1 || RIT.ombre-- > 0) R.shadowMap.needsUpdate = true; }
function ritmo(vero) { if (document.visibilityState != 'visible' || vero > 0.5) return; if (RIT.salta-- > 0) return; const C = RIT.c; C.push(vero); if (C.length < 60) return; const m = C.sort((a, b) => a - b)[30]; RIT.c = []; window.fps = 1 / m; if (RIT.fatto || m < 1 / 52) return; const tieni = () => { try { localStorage.setItem(CH_, JSON.stringify({ q: +qual.toFixed(2), l: RIT.lieve })); } catch { /* pazienza */ } };
  if (!RIT.lieve && SNELLO) { RIT.lieve = 1; RIT.salta = 10; return tieni(); }
  if (RIT.prima && m > RIT.prima * 0.95) { qual = RIT.buona; RIT.fatto = true; } else if (qual > 0.5) { RIT.buona = qual; RIT.prima = m; qual = Math.max(0.5, qual * Math.max(0.75, Math.min(0.92, Math.sqrt(0.018 / m)))); } else { RIT.fatto = true; return; }
  RIT.salta = 10; misura(); tieni(); }
/* sul telefono le texture più grandi del necessario si rimpiccioliscono prima di mandarle alla scheda grafica */
function snellisci() { if (!SNELLO) return; const viste = new Set(); S.traverse(o => { for (const m of [o.material].flat()) if (m) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) { const t = m[k]; if (!t?.isTexture || !t.image) continue; t.anisotropy = Math.min(t.anisotropy, 4); const im = t.image, w = im.width, h = im.height, lim = /map|normal/.test(k) && k != 'roughnessMap' ? 1024 : 512; if (viste.has(t.source) || m.alphaTest || m.transparent || t.isDataTexture || t.isCompressedTexture || !w || Math.max(w, h) <= lim) continue; viste.add(t.source); const f = lim / Math.max(w, h), c = document.createElement('canvas'); c.width = w * f; c.height = h * f; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; im.close?.(); } }); }
/* programmi e texture si preparano dietro la schermata di caricamento, anche per ciò che compare più tardi */
async function scalda() { try { R.setRenderTarget(comp.renderTarget1); const p = R.compileAsync(S, cam); R.setRenderTarget(null); await Promise.race([p, new Promise(r => setTimeout(r, 8000))]); const V = new Set(); S.traverse(o => { for (const m of [o.material].flat()) if (m) for (const k in m) if (m[k]?.isTexture && m[k].image) V.add(m[k]); }); let t0 = performance.now(); for (const t of V) { R.initTexture(t); if (performance.now() - t0 > 30) { await new Promise(r => setTimeout(r)); t0 = performance.now(); } } } catch (e) { R.setRenderTarget(null); console.warn('preparazione', e); } }
let prima = performance.now(), campioni = [], ambiente = false;
const luceP = PORTALI[sel].luce.clone(); if (SNELLO) { PORTALI.forEach(P => { P.luce.visible = false; }); PORTALI[0].luce.parent.add(luceP); }
function aggiorna(dt, t) {
  tempo.value = t; const k = 1 - Math.exp(-dt * 2.4);
  PORTALI.forEach((P, i) => { act[i] += ((i == sel ? 1 : 0) - act[i]) * k; const a = act[i], pulsa = 1 + 0.08 * Math.sin(t * 1.7 + i); P.u.on.value = a; P.luce.intensity = (2.2 + 26 * a) * pulsa; P.rune.material.color.copy(P.col).multiplyScalar((0.2 + 1.5 * a) * pulsa); P.emb.material.color.copy(P.col).multiplyScalar((0.3 + 1.3 * a) * pulsa); P.sig.material.color.copy(P.col).multiplyScalar(0.35 + 2 * a); P.raggi.forEach((q, j) => { q.visible = a > 0.02; q.material.opacity = a * 0.011 * (1 - j / 9); }); });
  const tr = Math.sin(t * 11) * 0.06 + Math.sin(t * 17.3) * 0.05 + Math.sin(t * 5.1) * 0.06; bracieri.forEach((b, i) => { b.l.intensity = 30 * (1 + (i ? -tr : tr)); b.h.material.opacity = 0.09 + tr * 0.1; }); caldo.intensity = 90 * (1 + tr); caldo.position.x = -4.4 + tr * 0.35; caldo.position.y = 3.2 + Math.sin(t * 7.7) * 0.03;
  fiamme.forEach(f => { f.rotation.y = Math.atan2(cam.position.x - f.position.x, cam.position.z - f.position.z); }); if (SNELLO) { const P = PORTALI[sel]; luceP.position.lerp(P.luce.position, k); luceP.color.lerp(P.luce.color, k); luceP.intensity = 28 * (1 + 0.08 * Math.sin(t * 1.7)); caldo.position.set(-4.4, 3.2, 3.4); } anim.forEach(f => f(t)); telecamera(dt, t);
}
function disegna() { riflessi(); comp.render(); }
function ciclo(ora) {
  requestAnimationFrame(ciclo); if (mobile && ora - prima < 10) return; const vero = (ora - prima) / 1000; prima = ora; aggiorna(Math.min(0.05, Math.max(0, vero)), fermo ? 12 : ora / 1000);
  if ((RIT.n & 1) == 0 || !mobile) riflessi(); ombre(null); comp.render(); ritmo(vero);
}
misura(); scegli(sel); aggiorna(0.016, 1); if (vert) { giro = ang(sel); inVerticale(giro, posa.p, posa.m); }
Promise.all(attese).then(async () => { snellisci();
  const pm = new T.PMREMGenerator(R), oc = S.fog; const e = pm.fromScene(S, 0.02, 0.1, 60, { position: new V3(0, 2.4, 3.4) }); S.environment = e.texture; S.environmentIntensity = 0.5; pm.dispose();
  window.LAB = { scegli, vista: v => { vista = v; }, volo: v => { volo = v; }, S, cam, R, PORTALI }; await scalda(); window.pronto = true; prepara(); daHash(); if (UID) setTimeout(avviaConto, 1200); $('carico').style.opacity = 0; requestAnimationFrame(ciclo);
}).catch(e => { console.error(e); $('carico').textContent = 'Non riesco a caricare la stanza: ' + e.message; });
