/* L'encre et les fleurs. Aucun framework.
   1. VITRES    : chaque partie s'ouvre sur une image. Sur la première, le pinceau (souris ou doigt) découvre la couleur sous l'encre.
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
  function ecrire(c, zone, e) {
    const r0 = zone.getBoundingClientRect(), g = document.createRange();
    for (const n of zone.querySelectorAll('h1,h2,p')) {
      const s = getComputedStyle(n), marche = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t;
      c.save(); c.scale(e, e); c.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.fillStyle = s.color; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
      if (s.getPropertyValue('--halo').trim()) { c.shadowColor = s.getPropertyValue('--halo').trim(); c.shadowBlur = 14 * e; }
      while ((t = marche.nextNode())) for (const m of t.data.matchAll(/\S+/g)) { g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); const r = g.getClientRects()[0]; if (!r) continue; const q = c.measureText(m[0]), a = q.fontBoundingBoxAscent, d = q.fontBoundingBoxDescent;
          c.fillText(m[0], r.left - r0.left, r.top - r0.top + (r.height - a - d) / 2 + a); if (c.shadowBlur) c.fillText(m[0], r.left - r0.left, r.top - r0.top + (r.height - a - d) / 2 + a); }
      c.restore();
    }
  }
  const cadrer = (c, im, W, H, pos) => { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), [x, y] = pos.split(' ').map(v => parseFloat(v) / 100); c.canvas.vue = [W / im.naturalWidth / s, H / im.naturalHeight / s, x, y]; c.drawImage(im, (W - im.naturalWidth * s) * x, (H - im.naturalHeight * s) * y, im.naturalWidth * s, im.naturalHeight * s); };
  function ombrer(c, zone, W, H, h) {
    const L = zone.classList, d = (x1, y1, x2, y2, A) => { const g = c.createLinearGradient(x1, y1, x2, y2); A.forEach(([k, v]) => g.addColorStop(k, v)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    if (L.contains('ouverture')) d(0, H * .76, 0, H, [[0, '#0e0b0c00'], [.7, '#0e0b0cd9'], [1, '#0e0b0cf2']]);
    else if (L.contains('bas')) d(0, H * .5, 0, H, [[0, '#0a071400'], [.6, '#0a0714b0'], [1, '#0a0714e8']]);
  }
  async function vitre(zone) {
    const t = document.createElement('canvas'), c = t.getContext('2d', { alpha: false }), im = zone.querySelector('img'), hero = zone.classList.contains('ouverture'); t.setAttribute('aria-hidden', 'true');
    let W, H, e, h, couleur = null, m = null, k = null, b = null, pret = false, tache = 0, dernier = null;
    const charge = () => im.complete && im.naturalWidth ? Promise.resolve() : new Promise((ok, non) => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', non, { once: true }); });
    async function installer() {
      im.loading = 'eager'; await charge(); await Promise.all([document.fonts.load('40px Fell'), document.fonts.load('italic 40px Fell'), document.fonts.load('16px Gelasio')]);
      const n = haute(); if (hero && n !== h) couleur = await charger(n ? 'ouverture-haut.webp' : 'ouverture.webp'); h = n;
      const w = zone.clientWidth, v = zone.clientHeight; e = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = t.width = Math.round(w * e); H = t.height = Math.round(v * e);
      if (hero) { m = document.createElement('canvas'); m.width = Math.round(W / 2); m.height = Math.round(H / 2); k = m.getContext('2d'); }
      if (!t.isConnected) zone.querySelector('picture').after(t); pret = true; if (hero) signature(calme ? 1 : 0); peindre(); zone.classList.add('peinte');
    }
    let u = null, x = null;
    function peindre() {
      tache = 0; if (!pret) return; const pos = getComputedStyle(im).objectPosition; cadrer(c, im, W, H, pos);
      if (hero) { u = u || document.createElement('canvas'); if (u.width !== W || u.height !== H) { u.width = W; u.height = H; x = u.getContext('2d'); }
        x.globalCompositeOperation = 'copy'; cadrer(x, couleur, W, H, pos); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0, W, H);
        /* le titre reste sur le papier */
        x.globalCompositeOperation = 'destination-out'; const g = h ? x.createLinearGradient(0, H * .40, 0, H * .50) : x.createLinearGradient(W * .46, 0, W * .60, 0); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, W, h ? H : H * .58);
        c.drawImage(u, 0, 0); }
      ombrer(c, zone, W, H, h); ecrire(c, zone, e); t.version = (t.version || 0) + 1;
    }
    const demander = () => { tache = tache || requestAnimationFrame(peindre); };
    /* les premiers coups de pinceau se donnent seuls */
    const TRAITS = [[.98, .10, .56, .34, .30], [.54, .44, 1.02, .30, .30], [1.02, .56, .40, .66, .28], [.36, .84, .98, .74, .24]], TRAITSH = [[1.02, .48, .25, .55, .16], [.10, .66, 1.05, .56, .18], [1.02, .74, .20, .82, .18]];
    function signature(fini) {
      const T = h ? TRAITSH : TRAITS, w = m.width, v = m.height, t0 = performance.now() + 350;
      const pas = n => { let reste = false; T.forEach((q, i) => { const p = fini ? 1 : Math.max(0, Math.min(1, (n - t0 - i * 330) / 420)); if (p < 1) reste = true; if (p > 0) coup(k, b, q[0] * w, q[1] * v, q[2] * w, q[3] * v, q[4] * v, 1 - Math.pow(1 - p, 2)); }); demander(); if (reste) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }
    if (hero) { b = await pinceau;
      zone.addEventListener('pointermove', q => { if (!m) return; const r = zone.getBoundingClientRect(), X = (q.clientX - r.left) / r.width * m.width, Y = (q.clientY - r.top) / r.height * m.height;
        if (dernier) { if (Math.hypot(X - dernier[0], Y - dernier[1]) < 8) return; coup(k, b, dernier[0], dernier[1], X, Y, Math.min(m.height, m.width) * .15, 1); demander(); } dernier = [X, Y]; });
      for (const n of ['pointerleave', 'pointerdown']) zone.addEventListener(n, () => { dernier = null; }); }
    let att, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw || !pret) return; lw = innerWidth; clearTimeout(att); att = setTimeout(() => installer().catch(() => {}), 150); });
    await installer();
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
  const son = document.querySelector('#son'); let a = null;
  if (son) son.onclick = () => { if (!a) { a = new Audio(son.dataset.src); a.loop = true; a.volume = .5; } const joue = a.paused; joue ? a.play().catch(() => {}) : a.pause(); son.setAttribute('aria-pressed', joue); };

  /* la vidéo ne tourne que lorsqu'on la voit */
  const v = document.querySelector('.film video:not([controls])'); if (v) { if (calme) { v.controls = true; } else new IntersectionObserver(E => E.forEach(e => e.isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause()), { threshold: .2 }).observe(v); }
})();
