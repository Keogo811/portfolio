/* Le miroir brisé. WebGL écrit à la main, sans bibliothèque.
   Chaque « vitre » de la page est une image peinte sur un canevas. Quand on descend, elle se fend
   à l'endroit du curseur, puis ses éclats tombent et laissent voir la page posée dessous.
   Tout dépend de la position de lecture : remonter recolle le verre.
   1. LA CASSE   : découpe de l'image en éclats (rayons et anneaux autour du choc)
   2. LE VERRE   : dessin des éclats, de leur tranche, de leur ombre et de la poussière
   3. LES PÉTALES: ils volent sur les vitres, et restent dans les marges pendant la lecture
   4. LE FIL     : relie la position de lecture à la casse */
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const passages = [...document.querySelectorAll('.passage')];
  if (calme || !passages.length) return;

  /* ---------- 1. la casse ---------- */
  const de = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function eclats(W, H, ix, iy, graine) {
    const r = de(graine), n = 13, T = Math.PI * 2, R = Math.hypot(Math.max(ix, W - ix), Math.max(iy, H - iy)) * 1.06;
    const anneaux = [0]; for (let k = Math.min(W, H) * .055; k < R * .8; k *= 1.6 + r() * .5) anneaux.push(k); anneaux.push(R * 1.12);
    const angle = Array.from({ length: n }, (_, i) => (i + (r() - .5) * .75) / n * T);
    const P = anneaux.map((k, j) => angle.map(a => { const b = a + (r() - .5) * .10, q = k * (j === anneaux.length - 1 ? 1.1 : 1 + (r() - .5) * .42); return [ix + Math.cos(b) * q, iy + Math.sin(b) * q]; }));
    const aire = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
    const dehors = p => p.every(a => a[0] < 0) || p.every(a => a[0] > W) || p.every(a => a[1] < 0) || p.every(a => a[1] > H);
    const sortie = [], max = W * H / 46;
    /* une plaque trop grande se fend depuis son côté le plus long vers le sommet d'en face */
    const fendre = (p, d) => {
      if (dehors(p)) return; if (aire(p) < max * (.55 + r() * .9) || d > 5) { sortie.push(p); return; }
      let m = 0, l = 0; const L = p.length; for (let i = 0; i < L; i++) { const a = p[i], b = p[(i + 1) % L], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (q > l) { l = q; m = i; } }
      const a = p[m], b = p[(m + 1) % L], t = .32 + r() * .36, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], f = (m + 1 + Math.max(1, Math.round((L - 1) / 2))) % L;
      const u = [q], v = [q]; for (let i = (m + 1) % L; ; i = (i + 1) % L) { u.push(p[i]); if (i === f) break; } for (let i = f; ; i = (i + 1) % L) { v.push(p[i]); if (i === m) break; }
      fendre(u, d + 1); fendre(v, d + 1);
    };
    for (let j = 0; j < anneaux.length - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; fendre(j ? [P[j][i], P[j][k], P[j + 1][k], P[j + 1][i]] : [[ix, iy], P[1][k], P[1][i]], 0); }
    return { sortie, R, r };
  }
  window.eclats = eclats;

  /* ---------- 2. le verre ---------- */
  const toile = document.createElement('canvas'); toile.id = 'verre'; toile.setAttribute('aria-hidden', 'true');
  const g = toile.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!g) return;
  document.body.append(toile); document.documentElement.classList.add('verre');

  const prog = (vs, fs) => { const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o); });
    g.linkProgram(p); const u = {}, a = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_ATTRIBUTES); i++) { const n = g.getActiveAttrib(p, i).name; a[n] = g.getAttribLocation(p, n); } return { p, u, a }; };

  /* chute commune aux éclats et à la poussière */
  const CHUTE = `
  uniform vec2 R,I; uniform float p,haut,M,V;
  float depart(float d,float h){return .23+.26*d+.13*h;}
  vec4 ecran(vec3 q){float k=1300./(1300.-q.z);vec2 c=R*.5;vec2 s=c+(q.xy-c)*k;s.y+=haut;return vec4(s.x/R.x*2.-1.,1.-s.y/V*2.,-q.z/3000.,1.);}`;
  const verre = prog(`attribute vec2 aP,aC;attribute vec4 aH;attribute float aB;${CHUTE}
  uniform float ombre;varying vec2 vP;varying float vB,vF,vQ;varying vec3 vN;varying vec4 vH;
  mat3 tour(vec3 a,float t){a=normalize(a);float s=sin(t),c=cos(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y-a.z*s,o*a.z*a.x+a.y*s,o*a.x*a.y+a.z*s,o*a.y*a.y+c,o*a.y*a.z-a.x*s,o*a.z*a.x-a.y*s,o*a.y*a.z+a.x*s,o*a.z*a.z+c);}
  void main(){
   float d=length(aC-I)/M,f=smoothstep(0.,.21,p)*1.25,fendu=clamp((f-d)/.06,0.,1.),t0=depart(d,aH.x),q=clamp((p-t0)/.36,0.,1.);
   vec3 axe=vec3(aH.z-.5,aH.w-.5,(aH.y-.5)*.8)+.001;mat3 m=tour(axe,q*(1.5+aH.x*3.4)+fendu*(aH.y-.5)*.05);
   vec3 o=m*vec3(aP-aC,0.);vec2 dir=normalize(aC-I+.001);
   vec3 c=vec3(aC,0.);c.xy+=dir*fendu*(1.-d)*2.5+dir*q*(1.-q*.35)*R.y*(.10+.26*aH.z);c.y+=q*q*R.y*(1.35+.5*aH.w)-sin(q*3.1416)*R.y*.05;c.z=q*(120.+aH.x*560.);
   vec3 w=c+o;if(ombre>.5){w.xy+=vec2(.45,1.)*(8.+c.z*.13);w.z=c.z*.2-40.;}
   vP=aP;vB=aB;vF=f;vQ=q;vH=aH;vN=m*vec3(0.,0.,1.);gl_Position=ecran(w);
  }`, `precision highp float;varying vec2 vP;varying float vB,vF,vQ;varying vec3 vN;varying vec4 vH;uniform vec2 R,I;uniform float M,ombre,p,T,K;uniform vec4 Z,B;uniform vec3 J;uniform sampler2D t,film,trace;
  /* l'image vit : le vent passe dans les fleurs, le phare tourne, la torche tremble */
  vec2 dansImage(vec2 u){return u*Z.xy+(1.-Z.xy)*Z.zw;}
  vec2 vent(vec2 u){vec2 i=dansImage(u);float k=smoothstep(B.x,B.y,i.y)*(1.-smoothstep(B.z,B.w,i.y));
   return vec2(.0034*sin(T*1.35+i.x*19.+i.y*5.)+.0019*sin(T*2.3+i.x*47.),.0010*sin(T*1.7+i.x*31.))*k;}
  vec3 lueur(vec3 c,vec2 u){vec2 i=dansImage(u);float l=dot(c,vec3(.3,.6,.1));
   if(K<1.5)return c;
   if(K<2.5){vec2 d=(i-vec2(.835,.165))*vec2(1.78,1.);float a=atan(d.y,-d.x),s=.72+.34*sin(T*.55);return c*(1.+smoothstep(.12,.5,l)*(.34*exp(-pow((a-s)/.13,2.))-.07));}
   if(K<3.5){float s=mod(T*.24,2.6)-.4;return c+vec3(1.,.97,.92)*.26*exp(-pow((i.x+i.y*.45-s)/.045,2.))*(.35+l)*(B.x>8.5?smoothstep(.36,.46,i.y):smoothstep(.42,.56,i.x));}
   if(K<4.5)return c;
   vec2 d=(i-(B.x>8.5?vec2(.659,.675):vec2(.549,.675)))*vec2(B.x>8.5?.5625:1.78,1.);float f=.62+.22*sin(T*9.)+.16*sin(T*14.7+1.);c+=vec3(1.,.48,.16)*.42*f*exp(-dot(d,d)/.0035);c+=vec3(.55,.25,.10)*.30*f*exp(-dot(d,d)/.05);
   float m=smoothstep(.12,.40,max(c.r,c.b)-c.g);return c*(1.+m*.16*sin(T*1.1+i.x*11.+i.y*7.));}
  /* l'accueil : le film en couleur, sa version à l'encre là où le pinceau est passé, et le titre par-dessus */
  float grain(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1.,0.),vec2(12.9,78.2)),dot(i+vec2(0.,1.),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
  vec3 vue(vec2 u){
   if(K>1.5)return texture2D(t,u).rgb;
   vec2 i=clamp(dansImage(u),.002,.998),a=i*(1.-J.xy);vec3 c=texture2D(film,a).rgb,e=texture2D(film,a+J.xy).rgb;
   vec2 q=vP/R.y*vec2(1.,1.);q=vec2(q.x+q.y*.6,q.y*1.0-q.x*.6);float m=texture2D(trace,u).a;m=smoothstep(.0,.10,m-.62*(.65*grain(q*vec2(9.,60.))+.35*grain(q*vec2(40.,170.))));
   c=mix(c,e,m);
   float o=J.z<.5?.90*(1.-smoothstep(.27,.62,u.x))+.30*(1.-smoothstep(.0,.22,u.y)):.78*(1.-smoothstep(.20,.46,u.y))+.92*smoothstep(.52,.76,u.y);
   c=mix(c,vec3(.050,.030,.075),clamp(o*(1.-.12*(1.-m)),0.,.94));
   vec4 x=texture2D(t,u);return c*(1.-x.a)+x.rgb;}
  void main(){
   vec2 u=vP/R;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;
   if(ombre>.5){float a=.34*smoothstep(0.,16.,vB)*smoothstep(0.,.10,vQ);gl_FragColor=vec4(0.,0.,0.,a);return;}
   float f=smoothstep(-.02,.02,vF-length(vP-I)/M);
   u+=vent(u);vec2 e=(vH.xy-.5)*.016*f;vec3 c=vue(clamp(u+e,0.,1.));
   if(f>0.){vec2 b=(vH.zw-.5)*.004*(1.-smoothstep(0.,26.,vB));c.r=vue(clamp(u+e+b,0.,1.)).r;c.b=vue(clamp(u+e-b,0.,1.)).b;}
   c=lueur(c,u);c*=1.+f*(vH.z-.5)*.26;
   vec3 n=normalize(vN);if(n.z<0.)c=mix(vec3(.055,.045,.05),c,.16);
   float s=pow(max(0.,dot(normalize(vec3(n.xy,abs(n.z))),normalize(vec3(.30,-.42,.86)))),46.)*smoothstep(0.,.12,vQ);c+=s*vec3(1.,.96,.90)*.75;
   c=mix(c,vec3(0.),f*.55*(1.-smoothstep(1.2,4.5,vB)));
   c=mix(c,vec3(1.,.98,.95),f*(.55+.45*vH.w)*(1.-smoothstep(.35,1.35,vB)));
   gl_FragColor=vec4(c,1.);
  }`);
  const poudre = prog(`attribute vec2 aP;attribute vec4 aH;${CHUTE}uniform float D;varying float vA;
  void main(){float d=length(aP-I)/M,t0=depart(d,aH.x)-.10,q=clamp((p-t0)/.5,0.,1.);vec2 v=normalize(aP-I+.001);
   vec3 w=vec3(aP+v*q*R.y*(.12+.5*aH.y)+vec2(0.,q*q*R.y*(.5+aH.z)),q*400.*aH.w);gl_Position=ecran(w);gl_PointSize=D*(1.+3.2*aH.w*aH.w)*(1.+.6*q);vA=step(.0001,q)*(1.-smoothstep(.55,1.,q))*(.35+.65*abs(sin(q*30.*aH.y+aH.x*6.)));}`,
  `precision mediump float;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float a=vA*(1.-smoothstep(.30,.5,abs(c.x)+abs(c.y)));gl_FragColor=vec4(vec3(1.,.97,.93)*a,a);}`);

  /* ---------- 3. les pétales ---------- */
  const petale = prog(`attribute vec4 aP;attribute vec4 aC;uniform vec2 E;uniform float D;varying vec4 vC;varying vec2 vR;void main(){gl_Position=vec4(aP.x/E.x*2.-1.,1.-aP.y/E.y*2.,0.,1.);gl_PointSize=aP.z*D;vC=aC;vR=vec2(cos(aP.w),sin(aP.w));}`,
  `precision mediump float;varying vec4 vC;varying vec2 vR;void main(){vec2 c=(gl_PointCoord-.5)*2.;c=vec2(c.x*vR.x+c.y*vR.y,c.y*vR.x-c.x*vR.y);c.y/=vC.w;
   float b=.30*(1.-c.x*c.x)*(1.+.35*c.x),x=abs(c.y+.16*c.x*c.x-.06)-b;float a=(1.-smoothstep(-.04,.05,x))*step(abs(c.x),.98)*vC.z;
   vec3 k=mix(vec3(.50,.02,.07),vec3(.93,.12,.20),clamp(vC.x+c.x*.35+.2,0.,1.));k=mix(k,vec3(1.,.55,.55),.35*(1.-smoothstep(.0,.05,abs(c.y+.16*c.x*c.x-.06))));k=mix(k,vec3(.86,.93,1.),vC.y);gl_FragColor=vec4(k*a,a);}`);
  let W, H, E, D, N = [];
  const semer = () => { const n = innerWidth < 800 ? 16 : 54; N = Array.from({ length: n }, (_, i) => N[i] || { x: Math.random() * innerWidth, y: Math.random() * innerHeight, z: .35 + Math.random() * .65, a: Math.random() * 6.3, w: (Math.random() - .5) * 1.4, vx: 0, vy: 0, c: Math.random(), v: Math.random() < .22 ? 1 : 0, f: Math.random() * 6.3 }); };
  const tp = g.createBuffer(), dp = new Float32Array(54 * 8);

  /* ---------- 4. le fil ---------- */
  const nav = () => E - H;
  const V = passages.map((e, i) => ({ e, i, vitre: e.querySelector('.vitre'), page: e.querySelector('.page'), fin: e.querySelector('.fil'), p: 0, vu: 0, cible: 0, tx: null, version: -1, nb: 0, np: 0, buf: g.createBuffer(), bp: g.createBuffer() }));
  let accueil = false, souris = null, vent = 0, fort = 0;
  addEventListener('pointermove', e => { if (souris) { const dx = e.clientX - souris.x, dy = e.clientY - souris.y; for (const q of N) { const d = Math.hypot(q.x - e.clientX, q.y + nav() - e.clientY); if (d < 150) { const k = (1 - d / 150) * .9; q.vx += dx * k; q.vy += dy * k; } } } souris = { x: e.clientX, y: e.clientY }; }, { passive: true });

  let lw = 0;
  function taille() {
    const neuf = lw !== innerWidth; lw = innerWidth; W = document.documentElement.clientWidth; H = toile.clientHeight; D = Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.6); toile.width = Math.round(W * D); toile.height = Math.round(H * D); E = H + document.querySelector('.chemin').offsetHeight; semer();
    for (const v of V) { v.page.style.setProperty('--h', v.fin.offsetHeight + 'px'); if (neuf) v.nb = 0; }
  }
  function briser(v) { /* le choc part du curseur s'il est sur la vitre */
    const w = v.vitre.clientWidth, h = v.vitre.clientHeight, r = v.vitre.getBoundingClientRect(), d = (v.vitre.dataset.choc || '.6 .5').split(' ').map(Number);
    let x = d[0] * w, y = d[1] * h; if (souris && matchMedia('(hover: hover)').matches && souris.y > r.top + 10) { x = Math.min(w * .92, Math.max(w * .08, souris.x)); y = Math.min(h * .88, Math.max(h * .12, souris.y - r.top)); }
    const { sortie, R, r: al } = eclats(w, h, x, y, (Math.random() * 1e9) | 0), S = [], Q = [];
    for (const p of sortie) { let cx = 0, cy = 0; for (const a of p) { cx += a[0]; cy += a[1]; } cx /= p.length; cy /= p.length; const k = [al(), al(), al(), al()];
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = Math.abs((b[0] - a[0]) * (a[1] - cy) - (a[0] - cx) * (b[1] - a[1])) / l;
        S.push(cx, cy, cx, cy, ...k, e, a[0], a[1], cx, cy, ...k, 0, b[0], b[1], cx, cy, ...k, 0); if (Q.length < 2400 && al() < .55) { const t = al(); Q.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, al(), al(), al(), al()); } } }
    g.bindBuffer(g.ARRAY_BUFFER, v.buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array(S), g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, v.bp); g.bufferData(g.ARRAY_BUFFER, new Float32Array(Q), g.STATIC_DRAW);
    Object.assign(v, { nb: S.length / 9, np: Q.length / 6, x, y, w, h, R });
  }
  const verser = (tx, src, fond) => { tx = tx || g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !fond); const f = fond ? g.RGB : g.RGBA; g.texImage2D(g.TEXTURE_2D, 0, f, f, g.UNSIGNED_BYTE, src);
    for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); return tx; };
  function image(v) { const c = v.vitre.querySelector('canvas'); if (!c || !c.version) return false; const s = c.scene;
    if (s) { s.avancer(temps); if (s.neuve) { v.film = verser(v.film, s.source(), true); s.neuve = false; } if (s.traces) { v.trace = verser(v.trace, s.masque); s.traces = false; } if (!v.film || !v.trace) return false; }
    if (!v.tx || v.version !== c.version) { v.tx = verser(v.tx, c, !s); v.version = c.version; } return true; }
  /* les trois images de l'accueil, chacune sur son unité */
  const poser = v => { g.useProgram(verre.p); g.uniform1i(verre.u.film, 1); g.uniform1i(verre.u.trace, 2); if (v.film) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, v.film); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, v.trace); g.activeTexture(g.TEXTURE0); const j = v.vitre.querySelector('canvas').scene.sens; g.uniform3f(verre.u.J, j ? .5 : 0, j ? 0 : .5, j ? 1 : 0); } g.bindTexture(g.TEXTURE_2D, v.tx); };
  const attr = (P, pas, L) => { for (const [n, t, o] of L) if (P.a[n] !== undefined) { g.enableVertexAttribArray(P.a[n]); g.vertexAttribPointer(P.a[n], t, g.FLOAT, false, pas * 4, o * 4); } };
  const libre = P => { for (const n in P.a) g.disableVertexAttribArray(P.a[n]); };

  /* une vitre intacte : la même image, sans une fente */
  const plein = g.createBuffer(); let temps = 0;
  const VENT = { accueil: [1, [8, 9, 10, 11], [8, 9, 10, 11]], ia: [2, [.47, .56, 2, 3], [.40, .55, 2, 3]], web: [3, [8, 9, 10, 11], [9, 10, 11, 12]], ecriture: [4, [.66, .78, 2, 3], [.60, .75, 2, 3]], jeux: [5, [8, 9, 10, 11], [9, 10, 11, 12]] };
  function vivre(v) { const c = v.vitre.querySelector('canvas'), q = c.vue || [1, 1, .5, .5], n = VENT[v.vitre.dataset.large] || VENT.web, h = matchMedia('(max-aspect-ratio: 1/1)').matches; g.useProgram(verre.p); g.uniform4f(verre.u.Z, ...q); g.uniform4f(verre.u.B, ...n[h ? 2 : 1]); g.uniform1f(verre.u.K, h && n[0] !== 4 && n[0] !== 1 ? (n[0] === 3 ? 3 : 1) : n[0]); g.uniform1f(verre.u.T, temps); }
  function reposer(v, haut) {
    const w = v.vitre.clientWidth, h = v.vitre.clientHeight, S = []; for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) S.push(x, y, w / 2, h / 2, .5, .5, .5, .5, 999);
    g.useProgram(verre.p); g.uniform2f(verre.u.R, w, h); g.uniform2f(verre.u.I, -1e4, -1e4); g.uniform1f(verre.u.p, 0); g.uniform1f(verre.u.haut, haut); g.uniform1f(verre.u.M, 1); g.uniform1f(verre.u.V, H); g.uniform1f(verre.u.ombre, 0); vivre(v);
    poser(v); g.bindBuffer(g.ARRAY_BUFFER, plein); g.bufferData(g.ARRAY_BUFFER, new Float32Array(S), g.DYNAMIC_DRAW); attr(verre, 9, [['aP', 2, 0], ['aC', 2, 2], ['aH', 4, 4], ['aB', 1, 8]]); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); libre(verre);
  }
  function dessiner(v, haut) {
    for (const P of [verre, poudre]) { g.useProgram(P.p); g.uniform2f(P.u.R, v.w, v.h); g.uniform2f(P.u.I, v.x, v.y); g.uniform1f(P.u.p, v.p); g.uniform1f(P.u.haut, haut); g.uniform1f(P.u.M, v.R); g.uniform1f(P.u.V, H); }
    vivre(v);
    poser(v); g.bindBuffer(g.ARRAY_BUFFER, v.buf); attr(verre, 9, [['aP', 2, 0], ['aC', 2, 2], ['aH', 4, 4], ['aB', 1, 8]]);
    if (v.p > .2) { g.depthMask(false); g.uniform1f(verre.u.ombre, 1); g.drawArrays(g.TRIANGLES, 0, v.nb); g.depthMask(true); }
    g.uniform1f(verre.u.ombre, 0); g.enable(g.DEPTH_TEST); g.drawArrays(g.TRIANGLES, 0, v.nb); g.disable(g.DEPTH_TEST); libre(verre);
    g.useProgram(poudre.p); g.uniform1f(poudre.u.D, D); g.bindBuffer(g.ARRAY_BUFFER, v.bp); attr(poudre, 6, [['aP', 2, 0], ['aH', 4, 2]]); g.drawArrays(g.POINTS, 0, v.np); libre(poudre);
  }
  function petales(dt, t) {
    const marge = (W - Math.min(W * .88, 1216)) / 2 - 12, n = N.length; let k = 0;
    for (const q of N) { const s = q.z; q.vx += (Math.sin(t * .4 + q.f) * 16 + 12 - q.vx) * dt * 1.6; q.vy += ((26 + 34 * s) - q.vy) * dt * 1.6; q.x += q.vx * dt * s; q.y += (q.vy - vent * (.10 + .28 * s)) * dt; q.a += (q.w + q.vx * .012) * dt;
      if (q.y > H + 30) { q.y = -28; q.x = Math.random() * W; } else if (q.y < -30) { q.y = H + 28; q.x = Math.random() * W; } if (q.x > W + 30) q.x = -28; else if (q.x < -30) q.x = W + 28;
      const bord = Math.min(1, Math.max(0, (marge - Math.min(q.x, W - q.x)) / 40)), a = Math.max(bord * .85, fort) * (.45 + .55 * s) * (accueil && q.x < W * .54 && q.y > H * .18 && q.y < H * .84 ? .22 : 1);
      dp.set([q.x, q.y, 9 + 17 * s, q.a, q.c, q.v, a, .35 + .65 * Math.abs(Math.sin(t * (.7 + q.c) + q.f))], k); k += 8; }
    g.useProgram(petale.p); g.uniform2f(petale.u.E, W, H); g.uniform1f(petale.u.D, D); g.bindBuffer(g.ARRAY_BUFFER, tp); g.bufferData(g.ARRAY_BUFFER, dp.subarray(0, k), g.DYNAMIC_DRAW); attr(petale, 8, [['aP', 4, 0], ['aC', 4, 4]]); g.drawArrays(g.POINTS, 0, n); libre(petale);
  }

  let avant = 0, ay = scrollY, course = 1;
  function boucle(t) {
    requestAnimationFrame(boucle); const dt = Math.min(.05, (t - avant) / 1000) || .016; avant = t;
    vent += ((scrollY - ay) / dt - vent) * Math.min(1, dt * 7); ay = scrollY; vent = Math.max(-2600, Math.min(2600, vent));
    const n = nav(); let actif = null, repos = null, sur = 0; temps = t / 1000; course = E * 1.2;
    for (const v of V) { const r = v.e.getBoundingClientRect(); if (r.top > E || r.bottom < 0) { v.p = v.cible = r.top > E ? 0 : 1; montrer(v); continue; }
      v.cible = Math.min(1, Math.max(0, (n - r.top) / course)); if (Math.abs(v.cible - v.p) > .0004) v.p += (v.cible - v.p) * (1 - Math.exp(-dt * 11)); else v.p = v.cible;
      if (r.top < H * .3 && v.cible < .98) sur = 1; if (v.p > .0005 && v.p < .996) actif = v; else if (v.p <= .0005) repos = v; montrer(v); }
    fort += (sur * .9 - fort) * Math.min(1, dt * 3);
    g.viewport(0, 0, toile.width, toile.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    for (const v of V) if (v !== actif && v !== repos) v.vitre.querySelector('canvas')?.scene?.dormir();
    if (repos && image(repos)) reposer(repos, Math.max(0, repos.e.getBoundingClientRect().top - n));
    if (actif && image(actif)) { if (!actif.nb) briser(actif); dessiner(actif, Math.max(0, actif.e.getBoundingClientRect().top - n)); }
    accueil = repos === V[0]; petales(dt, t / 1000);
  }
  function montrer(v) { /* la vraie vitre s'efface dès que la casse prend le relais */
    const cache = v.p > .0005 && !!v.vitre.querySelector('canvas')?.version; if (cache !== v.cache) { v.cache = cache; v.vitre.classList.toggle('brisee', cache); if (!cache) v.nb = 0; } }

  /* un lien du menu arrive devant la vitre, qui se casse toute seule */
  let anim = 0; const stop = () => { cancelAnimationFrame(anim); anim = 0; document.documentElement.style.scrollBehavior = ''; };
  function aller(id, doux, repris) {
    const c = document.getElementById(id); if (!c) return false; const e = c.closest('.passage'); if (!e) return false; stop();
    const n = nav(), v = V.find(q => q.e === e), haut = scrollY + e.getBoundingClientRect().top - n, dans = c === e ? 0 : c.getBoundingClientRect().top - v.fin.getBoundingClientRect().top, but = Math.round(haut + E * 1.2 + (dans > 40 ? dans - 24 : 0));
    document.documentElement.style.scrollBehavior = 'auto'; if (!doux) { scrollTo(0, but); stop(); return true; }
    if (dans > 40) { scrollTo(0, but); stop(); if (!repris) { let moi = true; for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(n, () => { moi = false; }, { once: true, passive: true }); for (const t of [250, 800, 1600]) setTimeout(() => moi && aller(id, true, true), t); } return true; }
    const fait = Math.abs(scrollY - but) < E * 1.3 && scrollY > haut ? scrollY : haut; scrollTo(0, fait); let t0 = 0; const pas = t => { t0 = t0 || t + 260; const k = Math.min(1, Math.max(0, (t - t0) / 2100)); scrollTo(0, fait + (but - fait) * (k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2)); if (k < 1) anim = requestAnimationFrame(pas); else stop(); }; anim = requestAnimationFrame(pas); return true;
  }
  for (const n of ['wheel', 'touchstart', 'keydown']) addEventListener(n, () => { if (anim) stop(); }, { passive: true });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return; const id = a.getAttribute('href').slice(1); if (id === 'haut') { stop(); scrollTo(0, 0); e.preventDefault(); return; } if (aller(id, true)) { e.preventDefault(); history.replaceState(null, '', '#' + id); } });

  let att; const refaire = () => { clearTimeout(att); att = setTimeout(taille, 120); };
  addEventListener('resize', refaire); new ResizeObserver(refaire).observe(document.querySelector('main')); taille();
  toile.addEventListener('webglcontextlost', () => { document.documentElement.classList.remove('verre'); toile.remove(); });
  requestAnimationFrame(boucle);
  if (location.hash.length > 1 && location.hash !== '#haut') addEventListener('load', () => { const id = location.hash.slice(1); let libre = true; for (const n of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(n, () => { libre = false; }, { once: true, passive: true }); for (const t of [60, 700, 1500]) setTimeout(() => libre && aller(id, false), t); });
})();
