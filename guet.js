/* « Un, deux, trois », le chapitre V de Ruins Wrath, à jouer dans la page.
   La course est filmée dans le moteur du jeu, deux fois : l'œil fermé et l'œil ouvert, l'un au-dessus de l'autre dans la même vidéo.
   Le nuanceur ouvre et ferme les paupières entre les deux. Maintenir fait courir le film, lâcher le fige. */
(() => {
  const guet = document.getElementById('guet'); if (!guet) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, t = guet.querySelector('canvas'), im = guet.querySelector('img'), mot = guet.querySelector('output'), boutons = guet.querySelectorAll('button'), MOTS = guet.dataset.mots.split('|');
  const g = calme ? null : t.getContext('webgl', { alpha: false, antialias: false }); if (!g) { guet.classList.add('fixe'); return; }
  const mix = (a, b, k) => a + (b - a) * k, borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), alea = (a, b) => a + Math.random() * (b - a);

  /* ---------- l'image ---------- */
  const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec4 Z,O;uniform float k,l,e,T,a;uniform vec2 R;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
  void main(){vec2 i=u*Z.xy+(1.-Z.xy)*Z.zw;i.x+=e*.004*sin(u.y*90.+T*40.);i=clamp(i,.002,.998);
   vec3 f=texture2D(t,i*vec2(1.,.5)).rgb,o=texture2D(t,i*vec2(1.,.5)+vec2(0.,.5)).rgb;
   /* les paupières : une amande qui s'écarte, un bord noir */
   vec2 q=(i-O.xy)*vec2(1.7778,1.)/O.z;float r=length(q),b=k*1.55*sqrt(max(0.,1.-q.x*q.x*.72))-abs(q.y+.10*q.x),s=smoothstep(-.012,.012,b)*step(.003,k),d=smoothstep(1.02,.98,r);
   vec3 c=mix(mix(f,o,l),mix(f,o,s),d);c*=1.-.85*d*(1.-smoothstep(.0,.05,abs(b)))*step(.01,k)*step(k,.96);
   /* prise : le monde devient encre et pierre */
   float y=dot(c,vec3(.3,.59,.11)),v=n(vec2(i.x*7.+i.y*3.2,i.y*60.-i.x*36.)*1.6);vec3 z=mix(vec3(.02),vec3(.96,.93,.87),smoothstep(.0,.05,y-.30-.34*(v-.5)));z=mix(z,vec3(.88,.04,.08),smoothstep(.22,.30,c.r-max(c.g,c.b)*1.25)*step(y,.62));c=mix(c,z,step(.002,e)*smoothstep(0.,.25,e));
   c=mix(c,vec3(.03,.02,.05),a*(1.-smoothstep(.10,.62,u.x))*.86);
   vec2 w=(u-.5)*1.6;c*=1.-.22*dot(w,w);gl_FragColor=vec4(c,1.);}`]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o); }
  g.linkProgram(p); g.useProgram(p); const U = n => g.getUniformLocation(p, n), Uu = {}; for (const n of ['Z', 'O', 'k', 'l', 'e', 'T', 'a', 'R']) Uu[n] = U(n);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
  const film = document.createElement('video'); film.muted = film.playsInline = true; film.setAttribute('muted', ''); film.setAttribute('playsinline', ''); film.preload = 'auto';

  /* ---------- la partie ---------- */
  const ŒIL = [.682, .226, .444], COURSE = 22.04, HALTES = [0, .25, .5, .75];
  let etat = 'attente', court = false, k = 0, but = 0, lum = 0, encre = 0, n = 0, fin = 0, debut = 0, repos = 0, image = -1, vu = false, avant = 0, ombre = 1;
  const dire = i => { mot.textContent = i < 0 ? '' : MOTS[i]; mot.classList.remove('la'); void mot.offsetWidth; if (i >= 0) mot.classList.add('la'); };
  const passer = e => { etat = e; guet.dataset.etat = e; };
  const compter = m => { passer('compte'); n = 0; but = .035; fin = m + alea(620, 1250); dire(0); };
  const commencer = () => { film.pause(); film.currentTime = 0; encre = 0; repos = performance.now(); compter(performance.now() + 250); guet.focus({ preventScroll: true }); };
  const quitter = () => { passer('attente'); court = false; but = 0; dire(-1); };
  boutons.forEach(b => b.addEventListener('click', e => { e.stopPropagation(); commencer(); }));
  const enJeu = () => etat === 'compte' || etat === 'ouvert' || etat === 'vu';
  const tenir = v => { if (v && !enJeu()) return; court = v; if (v) repos = performance.now(); };
  guet.addEventListener('pointerdown', e => { if (e.target.closest('a,button') || !enJeu()) return; e.preventDefault(); try { guet.setPointerCapture(e.pointerId); } catch {} tenir(true); });
  for (const q of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) guet.addEventListener(q, () => tenir(false));
  guet.addEventListener('contextmenu', e => { if (enJeu()) e.preventDefault(); });
  guet.addEventListener('keydown', e => { if (!enJeu()) return; if (e.key === 'Escape') { quitter(); return; } if ([' ', 'Enter', 'ArrowUp'].includes(e.key)) { e.preventDefault(); tenir(true); } });
  guet.addEventListener('keyup', e => { if ([' ', 'Enter', 'ArrowUp'].includes(e.key)) tenir(false); });
  const caler = () => { const D = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(t.clientWidth * D), H = Math.round(t.clientHeight * D); if (t.width !== W || t.height !== H) { t.width = W; t.height = H; } const s = Math.max(W / 1280, H / 720); g.viewport(0, 0, W, H); g.uniform4f(Uu.Z, W / 1280 / s, H / 720 / s, W < H * 1.2 ? .66 : .5, .42); };
  function pas(m) {
    if (!vu) return; requestAnimationFrame(pas); const dt = Math.min(.05, (m - avant) / 1000 || .016); avant = m;
    if (etat === 'compte' && m > fin) { n++; if (n < 3) { dire(n); but = [0, .10, .20][n]; fin = m + alea(330, 1050); } else { passer('ouvert'); dire(3); but = 1; debut = m; fin = m + alea(1250, 2100); } if (n === 2) fin = m + alea(300, 800); }
    else if (etat === 'ouvert') { if (court && m - debut > 340) { passer('vu'); encre = 1; dire(4); fin = m + 1500; const f = film.currentTime / COURSE; film.pause(); setTimeout(() => { film.currentTime = Math.max(...HALTES.filter(q => q <= f + .001)) * COURSE; }, 620); } else if (m > fin) compter(m); }
    else if (etat === 'vu' && m > fin) { encre = 0; compter(m); }
    if (enJeu() && !court && m - repos > 14000) quitter();
    /* le film suit la main */
    const joue = (etat === 'compte' || etat === 'ouvert') && court || etat === 'gagne'; if (etat === 'attente') { film.playbackRate = .7; if (film.paused && film.readyState > 2) film.play().catch(() => {}); if (film.currentTime > 6.4) film.currentTime = 0; } else { film.playbackRate = 1.12; if (joue && film.paused && !film.ended) film.play().catch(() => {}); else if (!joue && !film.paused) film.pause(); }
    if (enJeu() && film.currentTime >= COURSE - .25) { passer('gagne'); court = false; but = 0; dire(5); }
    if (etat === 'attente') but = Math.sin(m / 1700) > .93 ? .16 : 0;
    k = mix(k, but, 1 - Math.exp(-dt * (but > .5 ? 26 : but < k ? 20 : 9))); if (k < .004) k = 0; lum = mix(lum, etat === 'ouvert' || etat === 'vu' ? 1 : but * .5, 1 - Math.exp(-dt * 14)); ombre = mix(ombre, etat === 'attente' || etat === 'gagne' ? 1 : 0, 1 - Math.exp(-dt * 5));
    if (film.readyState > 1 && !film.seeking && film.currentTime !== image) { image = film.currentTime; g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, film); guet.style.setProperty('--a', borne(image / COURSE)); if (!guet.classList.contains('prete')) guet.classList.add('prete'); }
    if (image < 0) return; caler(); g.uniform4f(Uu.O, ...ŒIL, 0); g.uniform1f(Uu.k, k); g.uniform1f(Uu.l, lum); g.uniform1f(Uu.e, encre); g.uniform1f(Uu.T, m / 1000 % 100); g.uniform1f(Uu.a, ombre); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
  new IntersectionObserver(L => { const v = L[L.length - 1].isIntersecting; if (v && !film.src) film.src = guet.dataset.film; if (v && !vu) { vu = true; avant = performance.now(); requestAnimationFrame(pas); } vu = v; if (!v) { film.pause(); if (enJeu()) quitter(); } }).observe(guet);
  passer('attente');
})();
