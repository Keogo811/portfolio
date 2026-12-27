/* L'encre et les fleurs. Aucun framework.
   1. VITRES    : chaque partie s'ouvre sur une image. La première est filmée dans Ruins Wrath, en couleur et à l'encre : le pinceau (souris ou doigt) passe de l'une à l'autre.
   2. CASES     : chaque image arrive à l'encre, puis se peint quand on la voit.
   3. LYCORIS   : les fleurs de Ruins Wrath poussent devant toi et tombent en poussière derrière.
   4. MUSIQUE   : coupée au départ. */
(() => {
  const racine = document.currentScript.src.replace(/encre\.js.*$/, '') + 'images/';
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const charger = nom => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = racine + nom; });
  const pinceau = charger('pinceau.webp');

  /* un coup de pinceau : de (x1,y1) à (x2,y2), avancé de p (0 à 1) */
  function coup(c, b, x1, y1, x2, y2, larg, p) {
    const l = Math.hypot(x2 - x1, y2 - y1); if (l * p < 2) return;
    c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1)); c.drawImage(b, -larg * .2, -larg / 2, l * p + larg * .4, larg); c.restore();
  }

  /* ---------- 1. les vitres ---------- */
  /* image, ombre et texte sont peints sur un seul canevas : c'est lui que verre.js casse */
  const haute = () => matchMedia('(max-aspect-ratio: 1/1)').matches;
  let brosse = null; pinceau.then(b => { brosse = document.createElement('canvas'); brosse.width = b.naturalWidth; brosse.height = b.naturalHeight; const c = brosse.getContext('2d'); c.drawImage(b, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#c51524'; c.fillRect(0, 0, brosse.width, brosse.height); });
  function ecrire(c, zone, e) {
    const r0 = zone.getBoundingClientRect(), g = document.createRange();
    /* les boutons : leur trait de pinceau, leur cadre ou leur soulignement */
    for (const a of zone.querySelectorAll('a')) { const r = a.getBoundingClientRect(), x = r.left - r0.left, y = r.top - r0.top, w = r.width, h = r.height, vif = a.matches(':hover'), s = getComputedStyle(a); if (!w) continue; c.save(); c.scale(e, e); c.strokeStyle = s.color; c.fillStyle = s.color;
      if (a.classList.contains('trait')) { if (brosse) { const k = vif ? 1.08 : 1, m = vif ? 1.14 : 1; c.drawImage(brosse, x, y - h * (m - 1) / 2, w * k, h * m); } }
      else if (a.classList.contains('jeu')) { c.fillStyle = vif ? '#c51524' : '#0e0b0ccc'; c.fillRect(x, y, w, h); c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1); }
      else c.fillRect(x, y + h - 2, w, vif ? 2.5 : 1);
      if (a.matches(':focus-visible')) { c.strokeStyle = '#ff7a80'; c.lineWidth = 3; c.strokeRect(x - 5, y - 5, w + 10, h + 10); } c.restore(); }
    for (const n of zone.querySelectorAll('h1,h2,p')) {
      const marche = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t;
      while ((t = marche.nextNode())) {
        const s = getComputedStyle(t.parentElement); c.save(); c.scale(e, e); c.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.fillStyle = s.color; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
        if (s.getPropertyValue('--halo').trim()) { c.shadowColor = s.getPropertyValue('--halo').trim(); c.shadowBlur = 14 * e; }
        for (const m of t.data.matchAll(/\S+/g)) { g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); const r = g.getClientRects()[0]; if (!r) continue; const q = c.measureText(m[0]), a = q.fontBoundingBoxAscent, d = q.fontBoundingBoxDescent;
          c.fillText(m[0], r.left - r0.left, r.top - r0.top + (r.height - a - d) / 2 + a); if (c.shadowBlur) c.fillText(m[0], r.left - r0.left, r.top - r0.top + (r.height - a - d) / 2 + a); }
        c.restore();
      }
    }
  }
  const cadrer = (c, im, W, H, pos) => { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), [x, y] = pos.split(' ').map(v => parseFloat(v) / 100); c.canvas.vue = [W / im.naturalWidth / s, H / im.naturalHeight / s, x, y]; c.drawImage(im, (W - im.naturalWidth * s) * x, (H - im.naturalHeight * s) * y, im.naturalWidth * s, im.naturalHeight * s); };
  function ombrer(c, zone, W, H, h) {
    const L = zone.classList; if (!L.contains('bas')) return; const d = (x1, y1, x2, y2, A) => { const g = c.createLinearGradient(x1, y1, x2, y2); A.forEach(([k, v]) => g.addColorStop(k, v)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    d(0, H * .5, 0, H, [[0, '#0a071400'], [.6, '#0a0714b0'], [1, '#0a0714e8']]);
  }
  const pret = im => im.complete && im.naturalWidth ? Promise.resolve() : new Promise((ok, non) => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', non, { once: true }); });
  const lettres = () => Promise.all([document.fonts.load('40px Fell'), document.fonts.load('italic 40px Fell'), document.fonts.load('16px Gelasio')]);
  /* survol et clavier : le bouton est peint, on le repeint */
  const reagir = (zone, f) => { for (const n of ['pointerover', 'pointerout', 'focusin', 'focusout']) zone.addEventListener(n, q => { if (q.target.closest('a')) requestAnimationFrame(f); }); };
  async function vitre(zone) {
    if (zone.classList.contains('ouverture')) return ouverture(zone);
    const t = document.createElement('canvas'), c = t.getContext('2d', { alpha: false }), im = zone.querySelector('img'); t.setAttribute('aria-hidden', 'true'); let W, H, e;
    const peindre = () => { cadrer(c, im, W, H, getComputedStyle(im).objectPosition); ombrer(c, zone, W, H); ecrire(c, zone, e); t.version = (t.version || 0) + 1; };
    async function installer() { im.loading = 'eager'; await pret(im); await lettres(); const w = zone.clientWidth, v = zone.clientHeight; e = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = t.width = Math.round(w * e); H = t.height = Math.round(v * e); if (!t.isConnected) zone.querySelector('picture').after(t); peindre(); zone.classList.add('peinte'); }
    let att, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(att); att = setTimeout(() => installer().catch(() => {}), 150); });
    await installer(); reagir(zone, peindre);
  }
  /* l'accueil : verre.js mélange le film (couleur et encre dans la même vidéo), le masque du pinceau et le texte peint ici */
  async function ouverture(zone) {
    const pic = zone.querySelector('picture'), im = pic.querySelector('img');
    if (calme || !document.documentElement.classList.contains('verre')) { /* sans verre, une image fixe en couleur suffit */ pic.querySelectorAll('source').forEach(q => { q.srcset = q.srcset.replace('-encre', ''); }); im.src = im.src.replace('-encre', ''); return; }
    const t = document.createElement('canvas'), c = t.getContext('2d'), m = document.createElement('canvas'), k = m.getContext('2d'), film = document.createElement('video'); t.setAttribute('aria-hidden', 'true');
    film.muted = film.loop = film.playsInline = true; film.preload = 'auto'; film.setAttribute('muted', ''); film.setAttribute('playsinline', '');
    let W, H, e, h = null, double = null, vu = -1, avant = 0, seche = false, dernier = null, b = null, essai = 0;
    const S = t.scene = { masque: m, neuve: false, traces: false, sens: false, source: () => vu >= 0 ? film : double,
      avancer(s) { const dt = Math.min(.05, s - avant); avant = s; if (film.paused && film.readyState > 2 && s > essai) { essai = s + 1; film.play().catch(() => {}); } if (film.readyState > 2 && film.currentTime !== vu && !film.seeking) { vu = film.currentTime; S.neuve = true; }
        if (seche > 0) { k.globalCompositeOperation = 'destination-out'; k.fillStyle = `rgba(0,0,0,${Math.max(.012, dt * .62)})`; k.fillRect(0, 0, m.width, m.height); seche -= dt; if (seche <= 0) k.clearRect(0, 0, m.width, m.height); S.traces = true; } },
      dormir() { if (!film.paused) film.pause(); } };
    async function installer() {
      await pret(im); await lettres(); const n = haute(); const w = zone.clientWidth, v = zone.clientHeight; e = Math.min(devicePixelRatio || 1, 2, 2560 / w);
      if (n !== h) { const x = n ? '-haut' : '', [A, B] = await Promise.all([charger(`accueil${x}.webp`), charger(`accueil${x}-encre.webp`)]); double = document.createElement('canvas'); double.width = A.width * (n ? 2 : 1); double.height = A.height * (n ? 1 : 2); const d = double.getContext('2d'); d.drawImage(A, 0, 0); d.drawImage(B, n ? A.width : 0, n ? 0 : A.height); S.vue = [A.width, A.height]; S.sens = n; vu = -1; S.neuve = true; film.src = racine.replace('images/', 'video/') + `accueil${x}.mp4`; film.load(); }
      W = t.width = Math.round(w * e); H = t.height = Math.round(v * e); const [iw, ih] = S.vue, s = Math.max(w / iw, v / ih), [x, y] = getComputedStyle(im).objectPosition.split(' ').map(q => parseFloat(q) / 100); t.vue = [w / iw / s, v / ih / s, x, y];
      if (m.width !== Math.round(w / 3) || h === null) { m.width = Math.round(w / 3); m.height = Math.round(v / 3); if (h === null) { k.fillStyle = '#000'; k.fillRect(0, 0, m.width, m.height); } S.traces = true; }
      const neuf = h === null; h = n; if (!t.isConnected) pic.after(t); peindre(); zone.classList.add('peinte'); if (neuf) inonder();
    }
    const peindre = () => { c.clearRect(0, 0, W, H); ecrire(c, zone, e); t.version = (t.version || 0) + 1; };
    /* la page s'ouvre à l'encre, puis la couleur arrive à grands coups de pinceau */
    function inonder() {
      const w = m.width, v = m.height, n = w > v ? 6 : 9, t0 = performance.now() + 500; b = b || null;
      const pas = q => { let reste = false; k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { const p = Math.max(0, Math.min(1, (q - t0 - i * 130) / 420)); if (p < 1) reste = true; if (!p) continue; const y = (i + .5) / n * v * 1.15 - v * .05, g = i % 2, d = w * .08; coup(k, b, g ? -d : w + d, g ? y + v * .12 : y - v * .12, g ? w + d : -d, g ? y - v * .12 : y + v * .12, v / n * 2.3, 1 - (1 - p) ** 2); } S.traces = true; if (reste) requestAnimationFrame(pas); else seche = 2.2; };
      requestAnimationFrame(pas);
    }
    b = await pinceau; await installer(); reagir(zone, peindre);
    zone.addEventListener('pointermove', q => { const r = zone.getBoundingClientRect(), X = (q.clientX - r.left) / r.width * m.width, Y = (q.clientY - r.top) / r.height * m.height;
      if (dernier) { if (Math.hypot(X - dernier[0], Y - dernier[1]) < 5) return; k.globalCompositeOperation = 'source-over'; coup(k, b, dernier[0], dernier[1], X, Y, Math.min(m.height, m.width) * .26, 1); S.traces = true; seche = 2.2; } dernier = [X, Y]; });
    for (const n of ['pointerleave', 'pointerdown']) zone.addEventListener(n, () => { dernier = null; });
    let att, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(att); att = setTimeout(() => installer().catch(() => {}), 150); });
  }
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); vitre(x.target).catch(() => {}); } }), { rootMargin: '1600px 0px' }); document.querySelectorAll('.vitre').forEach(v => io.observe(v)); }

  /* la galerie s'ouvre en grand */
  const vue = document.getElementById('vue'); if (vue && vue.showModal) { const g = vue.querySelector('img'); document.querySelectorAll('.rangee a').forEach(l => l.addEventListener('click', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); g.src = l.href; g.alt = l.firstElementChild.alt; vue.showModal(); })); vue.addEventListener('click', () => vue.close()); }

  /* AEGINS : un mot réveille un souvenir oublié */
  const m = document.getElementById('memoire'); if (m) { const q = m.querySelector('button'), o = m.querySelector('output'); q.addEventListener('click', () => { m.classList.remove('revient'); void m.offsetWidth; m.classList.add('revient'); o.textContent = q.dataset.oui; }); }

  /* les mots importants se soulignent quand on les lit */
  const lus = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { lus.unobserve(x.target); x.target.classList.add('lu'); } }), { rootMargin: '0px 0px -18% 0px' }); document.querySelectorAll('mark').forEach(m => lus.observe(m));

  /* ---------- 2. les cases se peignent ---------- */
  if (!calme && 'IntersectionObserver' in window) {
    const vues = new Map();
    const pres = new IntersectionObserver(L => L.forEach(async x => {
      if (!x.isIntersecting) return; const f = x.target; pres.unobserve(f);
      const im = f.querySelector('img'), t = document.createElement('canvas');
      try { const [e] = await Promise.all([charger(f.dataset.encre + '-encre.webp'), pinceau, im.decode ? im.decode().catch(() => 0) : 0]);
        const r = im.getBoundingClientRect(); t.width = Math.min(1400, r.width * Math.min(2, devicePixelRatio || 1)); t.height = t.width * r.height / r.width;
        const s = Math.max(t.width / e.width, t.height / e.height), [fx, fy] = (getComputedStyle(im).objectPosition || '50% 50%').split(' ').map(v => parseFloat(v) / 100);
        t.getContext('2d').drawImage(e, (t.width - e.width * s) * fx, (t.height - e.height * s) * fy, e.width * s, e.height * s);
        t.className = 'encre'; im.after(t); vues.set(f, t); vu.observe(f);
      } catch {}
    }), { rootMargin: '500px 0px' });
    const vu = new IntersectionObserver(L => L.forEach(async x => {
      if (x.intersectionRatio < .4 && x.boundingClientRect.height * .4 < innerHeight * .5) return; if (!x.isIntersecting) return;
      vu.unobserve(x.target); const t = vues.get(x.target), c = t.getContext('2d'), b = await pinceau, W = t.width, H = t.height, n = Math.max(4, Math.round(H / W * 7)), t0 = performance.now() + 260;
      c.globalCompositeOperation = 'destination-out';
      const pas = m => { let fini = true; for (let i = 0; i < n; i++) { const p = Math.max(0, Math.min(1, (m - t0 - i * 120) / 360)); if (p < 1) fini = false; if (!p) continue;
          const y = (i + .5) / n * H * 1.1, d = W * .12, g = i % 2; coup(c, b, g ? W + d : -d, g ? y - H * .10 : y + H * .10, g ? -d : W + d, g ? y + H * .10 : y - H * .10, H / n * 2.1, 1 - Math.pow(1 - p, 2)); }
        if (fini) t.remove(); else requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }), { threshold: [.05, .2, .4, .6] });
    document.querySelectorAll('[data-encre]').forEach(f => pres.observe(f));
  }

  /* ---------- 3. lycoris ---------- */
  (async () => {
    const L = [...document.querySelectorAll('canvas.lycoris')]; if (!L.length) return;
    let S; try { S = await charger('lycoris.webp'); } catch { return; }
    const FW = S.width / 15, FH = S.height / 3, hasard = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
    const bandes = L.map((t, j) => ({ t, c: t.getContext('2d'), j, vu: false, fin: t.classList.contains('haute'), F: [] }));
    function semer() {
      for (const q of bandes) {
        const D = Math.min(devicePixelRatio || 1, 2), w = q.t.clientWidth, h = q.t.clientHeight; q.t.width = w * D; q.t.height = h * D; q.D = D; q.w = w; q.h = h;
        const n = Math.round(w / (w < 700 ? 15 : 21)), A = q.F; q.F = Array.from({ length: n }, (_, i) => { const a = hasard(i + q.j * 97 + 1), b = hasard(i * 3.3 + q.j * 31 + 2), e = .48 + .52 * b;
          return { x: (i + a) / n * w, e, s: Math.floor(hasard(i * 7.7 + q.j) * 3), o: ((i + a) / n) * .55 + hasard(i + 50) * .25, k: A[i]?.k ?? (calme ? 8 : -1), v: hasard(i + 9) * 6.28 }; }).sort((a, b) => a.e - b.e);
        dessiner(q, 0);
      }
    }
    function dessiner(q, t) {
      const c = q.c; c.setTransform(q.D, 0, 0, q.D, 0, 0); c.clearRect(0, 0, q.w, q.h);
      for (const f of q.F) { const k = Math.round(f.k); if (k < 0 || k > 14) continue; const h = q.h * f.e, w = h * FW / FH;
        c.save(); c.translate(f.x, q.h); c.transform(1, 0, calme ? 0 : Math.sin(t / 900 + f.v + f.x * .006) * .035, 1, 0, 0); c.drawImage(S, k * FW, f.s * FH, FW, FH, -w / 2, -h * .985, w, h); c.restore(); }
    }
    let avant = 0, tourne = false;
    function boucle(t) {
      tourne = false; const dt = Math.min(.05, (t - avant) / 1000); avant = t; let actif = false;
      for (const q of bandes) { if (!q.vu) continue; actif = true; const y = q.t.getBoundingClientRect().bottom, V = innerHeight, g = q.fin ? (V + q.h * .95 - y) / (q.h * .9) : (V * 1.02 - y) / (V * .38), m = (V * .12 - y) / (V * .12);
        for (const f of q.F) { const cible = m > f.o ? 15 : g > f.o ? 8 : -1; if (f.k < cible) f.k = Math.min(cible, f.k + dt * 15); else if (f.k > cible) f.k = cible < 0 ? Math.max(-1, f.k > 8 ? 8 : f.k - dt * 22) : 8; }
        dessiner(q, t); }
      if (actif) { tourne = true; requestAnimationFrame(boucle); }
    }
    semer(); let att; addEventListener('resize', () => { clearTimeout(att); att = setTimeout(semer, 150); });
    if (calme) return;
    const io = new IntersectionObserver(E => { E.forEach(e => { bandes.find(q => q.t === e.target).vu = e.isIntersecting; }); if (!tourne) { tourne = true; requestAnimationFrame(boucle); } }, { rootMargin: '60px 0px' }); L.forEach(t => io.observe(t));
  })();

  /* ---------- 4. musique ---------- */
  const son = document.querySelector('#son'); let a = null, kaion = false;
  if (son) {
    const etat = v => son.setAttribute('aria-pressed', v);
    son.onclick = () => { if (kaion) { dispatchEvent(new Event('kaion-silence')); return; } if (!a) { a = new Audio(son.dataset.src); a.loop = true; a.volume = .5; } const joue = a.paused; joue ? a.play().catch(() => {}) : a.pause(); etat(joue); };
    /* une seule musique à la fois : quand une chanson de Kaion joue, ce bouton sert à la couper */
    addEventListener('kaion', e => { kaion = e.detail; if (kaion && a) a.pause(); etat(kaion); });
  }

  /* la vidéo ne tourne que lorsqu'on la voit */
  const v = document.querySelector('.film video:not([controls])'); if (v) { if (calme) { v.controls = true; } else new IntersectionObserver(E => E.forEach(e => e.isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause()), { threshold: .2 }).observe(v); }
})();
