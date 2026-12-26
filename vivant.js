/* Ce qui bouge. Aucun framework.
   1. FILMS   : chaque image fixe cache une courte boucle, chargée et jouée seulement quand on la voit.
   2. TABLEAUX: les quatre modes de Ruins Wrath, fond et personnages sur deux plans.
   3. L'ŒIL   : il suit le curseur. « Un, deux, trois » se joue comme au chapitre V.
   4. LA FLEUR: une Lycoris radiata dessinée trait par trait, qui s'ouvre quand on descend. */
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const de = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (a, b, k) => a + (b - a) * k, borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = k => k * k * (3 - 2 * k);
  let sx = innerWidth / 2, sy = innerHeight / 2; addEventListener('pointermove', e => { sx = e.clientX; sy = e.clientY; }, { passive: true });
  /* une boucle qui ne tourne que lorsque l'élément est à l'écran */
  const quandVu = (e, f, marge = '0px') => { let vu = false, t0 = 0; const pas = t => { if (!vu) return; f(t, Math.min(.05, (t - t0) / 1000 || .016)); t0 = t; requestAnimationFrame(pas); };
    new IntersectionObserver(L => { const v = L[L.length - 1].isIntersecting; if (v && !vu) { vu = true; t0 = performance.now(); requestAnimationFrame(pas); } vu = v; }, { rootMargin: marge }).observe(e); };
  const caler = t => { const D = Math.min(devicePixelRatio || 1, 2), w = t.clientWidth, h = t.clientHeight, W = Math.round(w * D), H = Math.round(h * D); if (t.width !== W || t.height !== H) { t.width = W; t.height = H; } const c = t.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); return { c, w, h, D }; };

  /* ---------- 1. les films ---------- */
  if (!calme) {
    const io = new IntersectionObserver(L => L.forEach(x => { const v = x.target; if (x.isIntersecting) { if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('la'), { once: true }); } v.play().catch(() => {}); } else if (v.src) v.pause(); }), { rootMargin: '120px 0px' });
    document.querySelectorAll('.vif').forEach(v => { v.muted = true; io.observe(v); });
  }

  /* ---------- 2. les tableaux ---------- */
  const scene = document.getElementById('scene');
  if (scene) {
    const P = [...scene.querySelectorAll('.plan')], B = [...scene.querySelectorAll('.choix button')];
    const charger = p => p.querySelectorAll('[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    B.forEach((b, i) => { b.addEventListener('click', () => { charger(P[i]); P.forEach((p, j) => p.classList.toggle('la', j === i)); B.forEach((q, j) => q.setAttribute('aria-pressed', j === i)); }); b.addEventListener('pointerenter', () => charger(P[i])); });
    let x = 0, y = 0; if (!calme) quandVu(scene, (t, dt) => { const r = scene.getBoundingClientRect(), k = 1 - Math.exp(-dt * 5); x = mix(x, borne((sx - r.left) / r.width * 2 - 1, -1, 1) + Math.sin(t / 2600) * .16, k); y = mix(y, borne((sy - r.top) / r.height * 2 - 1, -1, 1) * .45 - borne(r.top / r.height, -1, 1) * .7, k); scene.style.setProperty('--mx', x.toFixed(3)); scene.style.setProperty('--my', y.toFixed(3)); });
  }

  /* ---------- 3. l'œil ---------- */
  const guet = document.getElementById('guet');
  if (guet) {
    const t = guet.querySelector('canvas'), sortie = guet.querySelector('output'), route = guet.querySelector('.route'), bouton = guet.querySelector('button'), MOTS = guet.dataset.mots.split('|');
    const r = de(9), T = Math.PI * 2;
    /* les veines : des branches qui se divisent, du bord vers l'iris */
    const veines = []; const branche = (a, d, w, n, s) => { const p = [[a, d]]; for (let i = 0; i < 7 && d > .66; i++) { a += s * .012 + (r() - .5) * .075; d -= .034 + r() * .03; p.push([a, d]); if (n && i > 0 && r() < .3) branche(a, d, w * .55, n - 1, s > 0 ? -2.2 : 2.2); } veines.push([p, w]); };
    for (let i = 0; i < 22; i++) branche(i / 22 * T + r() * .2, 1.06, .012 + r() * .016, 2, r() - .5);
    const rayons = Array.from({ length: 150 }, (_, i) => [i / 150 * T + r() * .04, .40 + r() * .16, .80 + r() * .18, r()]);
    let ix = 0, iy = 0, lid = calme ? 1 : 0, pup = 1, eclair = 0, cligne = 3, etat = 'libre', fin = 0, n = 0, avance = 0, px = sx, py = sy, vu = false;
    const dire = k => { sortie.textContent = k < 0 ? '' : MOTS[k]; };
    const bouger = q => { if (etat === 'libre' || etat === 'gagne') return; if (etat === 'compte') { avance = Math.min(1, avance + q / 5200); if (avance >= 1) { etat = 'gagne'; dire(4); bouton.hidden = false; } } else if (etat === 'ouvert' && performance.now() > fin - 1500 && q > 3) { eclair = 1; avance = 0; etat = 'vu'; fin = performance.now() + 1500; dire(3); } route.style.setProperty('--a', avance); };
    guet.addEventListener('pointermove', e => { const q = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; if (q < 200) bouger(q); });
    guet.addEventListener('touchmove', e => { const p = e.touches[0], q = Math.hypot(p.clientX - px, p.clientY - py); px = p.clientX; py = p.clientY; if (q < 200) bouger(q); }, { passive: true });
    guet.addEventListener('keydown', e => { if (/^Arrow/.test(e.key) && etat !== 'libre' && etat !== 'gagne') { e.preventDefault(); bouger(70); } });
    const compter = m => { etat = 'compte'; n = 0; fin = m + 700 + Math.random() * 500; dire(0); };
    bouton.addEventListener('click', () => { avance = 0; route.style.setProperty('--a', 0); compter(performance.now()); });
    const oeil = (m, dt) => {
      if (etat === 'compte' && m > fin) { n++; if (n < 3) { dire(n); fin = m + 420 + Math.random() * 900; } else { etat = 'ouvert'; fin = m + 1750 + Math.random() * 900; dire(6); } }
      else if ((etat === 'ouvert' || etat === 'vu') && m > fin) compter(m);
      const { c, w, h } = caler(t), R = Math.min(w * .47, h * .62), X = w / 2, Y = h / 2, b = t.getBoundingClientRect();
      cligne -= dt; if (cligne < -.16) cligne = 2.2 + Math.random() * 4.5; const veut = etat === 'compte' || etat === 'gagne' ? 0 : etat === 'libre' && cligne < 0 && !calme ? 0 : 1;
      lid = mix(lid, veut, 1 - Math.exp(-dt * (veut ? 16 : 20))); let dx = sx - b.left - X, dy = sy - b.top - Y; const l = Math.hypot(dx, dy) || 1, f = Math.min(1, l / 420) * .30; const k = 1 - Math.exp(-dt * 9);
      ix = mix(ix, dx / l * f, k); iy = mix(iy, dy / l * f * .7, k); pup = mix(pup, etat === 'vu' ? .55 : etat === 'ouvert' ? 1.18 : 1, 1 - Math.exp(-dt * 8)); eclair = Math.max(0, eclair - dt * 1.6);
      c.clearRect(0, 0, w, h); const encre = eclair > .55;
      /* l'ouverture : deux paupières qui se rejoignent */
      const o = Math.max(.012, lid), L = w * .49, forme = new Path2D(); forme.moveTo(X - L, Y); forme.bezierCurveTo(X - L * .55, Y - h * .62 * o, X + L * .45, Y - h * .64 * o, X + L, Y + h * .03); forme.bezierCurveTo(X + L * .5, Y + h * .52 * o, X - L * .5, Y + h * .56 * o, X - L, Y);
      c.save(); c.clip(forme); c.fillStyle = encre ? '#fbf3e6' : '#8b7f93'; c.fillRect(0, 0, w, h); c.fillStyle = encre ? '#fff' : '#e9e4d6'; c.beginPath(); c.ellipse(X, Y + h * .05, L * 1.02, h * .47, 0, 0, T); c.fill();
      c.save(); c.translate(X + ix * R * .5, Y + iy * R * .5); c.scale(1.42, 1.02); c.strokeStyle = encre ? '#0e0b0c' : '#b32b2f'; c.lineCap = c.lineJoin = 'round'; for (const [p, e] of veines) { c.lineWidth = e * R * .8; c.beginPath(); p.forEach(([a, d], i) => { const q = d * R * 1.05; i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); }); c.stroke(); } c.restore();
      const cx = X + ix * R, cy = Y + iy * R, I = R * .60; c.translate(cx, cy); c.fillStyle = '#14090a'; c.beginPath(); c.arc(0, 0, I * 1.07, 0, T); c.fill(); c.fillStyle = encre ? '#fbf3e6' : '#8a4b12'; c.beginPath(); c.arc(0, 0, I, 0, T); c.fill();
      for (const [a, d, e, q] of rayons) { c.fillStyle = encre ? '#0e0b0c' : q < .3 ? '#c9781c' : q < .62 ? '#e6a02c' : q < .88 ? '#f5cb55' : '#6b3a10'; if (encre && q < .7) continue; c.beginPath(); c.moveTo(Math.cos(a) * I * d * .8, Math.sin(a) * I * d * .8); c.lineTo(Math.cos(a + .036) * I * e, Math.sin(a + .036) * I * e); c.lineTo(Math.cos(a - .030) * I * e * .96, Math.sin(a - .030) * I * e * .96); c.fill(); }
      c.fillStyle = '#060304'; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * T, q = I * .43 * pup * (1 + .022 * Math.sin(i * 7.3) + .016 * Math.sin(i * 3.1 + m / 300)); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(q, 0); } c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(I * .30 - ix * 20, -I * .52, I * .15, 0, T); c.fill(); c.beginPath(); c.arc(-I * .42, I * .30, I * .05, 0, T); c.fill(); c.restore();
      c.save(); c.clip(forme); c.strokeStyle = '#0e0b0c66'; c.lineWidth = h * .12; c.stroke(forme); c.restore();
      c.strokeStyle = encre ? '#fbf3e6' : '#b8101f'; c.lineWidth = Math.max(3, w * .009); c.lineJoin = 'round'; c.stroke(forme);
      c.strokeStyle = '#0e0b0c'; c.lineWidth = Math.max(1, w * .0025); c.stroke(forme);
    };
    if (calme) { oeil(0, .016); bouton.closest('p').hidden = true; } else quandVu(guet, oeil);
  }

  /* ---------- 4. la fleur ---------- */
  const fleur = document.getElementById('fleur');
  if (fleur) {
    const t = fleur.querySelector('canvas'), r = de(23), F = [];
    /* six à huit fleurs en ombelle ; chacune a six tépales qui se retournent, et sept longs filets */
    const A = [-1.75, -1.12, 1.18, 1.80, -.52, .60, .04];
    A.forEach((a, i) => { const pres = i > 3 ? 1 : 0; F.push({ a: a + (r() - .5) * .12, pres, d: .10 + r() * .06, e: (pres ? 1 : .92) * (.94 + r() * .12), o: i * .055,
      T: Array.from({ length: 6 }, (_, k) => ({ f: (k - 2.5) / 2.5 * 1.45 + (r() - .5) * .22, c: 3.5 + r() * 1.1, l: .92 + r() * .24, v: r() * 6.3, s: r() })).sort((p, q) => Math.abs(q.f) - Math.abs(p.f)),
      S: Array.from({ length: 7 }, (_, k) => ({ f: (k - 3) / 3 * .80 + (r() - .5) * .16, l: 1.45 + r() * .45, c: .55 + r() * .35 })) }); });
    let ouvert = calme ? 1 : 0, vent = 0;
    const dessiner = (m, dt) => {
      const { c, w, h } = caler(t), b = t.getBoundingClientRect(), but = calme ? 1 : borne((innerHeight * .98 - b.top) / (innerHeight * .95)); ouvert += (but - ouvert) * (1 - Math.exp(-dt * 3.2));
      vent = mix(vent, borne((sx - b.left) / b.width - .5, -.8, .8) * .10, 1 - Math.exp(-dt * 1.6)); const s = calme ? 0 : Math.sin(m / 1500) * .030 + Math.sin(m / 910) * .012 + vent;
      c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; const U = Math.min(w * .235, h * .285), bx = w * .47, by = h + 20, pousse = doux(borne(ouvert / .38)), H = h * .56 * pousse, tx = bx + s * h * .9 - w * .02, ty = by - 20 - H;
      /* le soleil d'encre, derrière */
      c.fillStyle = '#1c1416'; c.beginPath(); c.arc(w * .47, h * .42, U * 1.62, 0, 7); c.fill(); c.strokeStyle = '#fbf3e61c'; c.lineWidth = 1; for (const k of [1.72, 1.80]) { c.beginPath(); c.arc(w * .47, h * .42, U * k, 0, 7); c.stroke(); }
      /* la hampe, nue : à cette saison, aucune feuille */
      const hampe = (d, col, e) => { c.strokeStyle = col; c.lineWidth = e; c.beginPath(); c.moveTo(bx + d, by); c.quadraticCurveTo(bx + d - w * .012, mix(by, ty, .55), tx + d * .6, ty); c.stroke(); }; const E = Math.max(7, U * .062); hampe(0, '#26331f', E); hampe(-E * .18, '#4d6a35', E * .48); hampe(-E * .30, '#8aa95e', E * .12);
      const axe = -Math.PI / 2 + s * 1.5;
      for (const f of F) {
        const p = doux(borne((ouvert - .30 - f.o) / .26)), q = doux(borne((ouvert - .42 - f.o) / .40)); if (p <= 0) continue;
        const a = axe + f.a * mix(.35, 1, q) + s * .6, g = U * f.d * 2.1 * p, x = tx + Math.cos(a) * g, y = ty + Math.sin(a) * g * .92, L = U * f.e * p;
        c.strokeStyle = '#4d6a35'; c.lineWidth = E * .52; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(axe) * g * .4, ty + Math.sin(axe) * g * .4, x, y); c.stroke();
        const filets = () => { for (const k of f.S) { let X = x, Y = y, d = a + k.f * mix(.08, 1, q); const pas = L * k.l * mix(.42, 1, q) / 16; c.strokeStyle = f.pres ? '#ff5a63' : '#c4222e'; c.lineWidth = Math.max(1, U * .0085); c.beginPath(); c.moveTo(X, Y); for (let i = 0; i < 16; i++) { const v = Math.atan2(Math.sin(axe - d), Math.cos(axe - d)); d += v * .085 * k.c * q + s * .05; X += Math.cos(d) * pas; Y += Math.sin(d) * pas; c.lineTo(X, Y); } c.stroke();
          if (q > .3) { c.fillStyle = '#f3c96a'; c.beginPath(); c.ellipse(X, Y, U * .024, U * .011, d + 1.4, 0, 7); c.fill(); } } };
        if (!f.pres) filets();
        for (const k of f.T) { const N = 20, G = [], D = [], M = []; let X = x, Y = y, d = a + k.f * mix(.05, .72, q); const sens = Math.sign(k.f) || 1, pas = L * k.l * .98 / N;
          for (let i = 0; i <= N; i++) { const u = i / N, e = U * .047 * Math.pow(Math.sin(Math.PI * Math.min(1, u * .93 + .07)), .62) * mix(.55, 1, q), o = Math.sin(u * 21 + k.v) * U * .0075 * q * (u > .12 ? 1 : 0), nx = -Math.sin(d), ny = Math.cos(d); G.push([X + nx * (e + o), Y + ny * (e + o)]); D.push([X - nx * (e - o), Y - ny * (e - o)]); M.push([X, Y]); d += sens * k.c * q * Math.pow(u, 1.15) / N * 1.75; X += Math.cos(d) * pas; Y += Math.sin(d) * pas; }
          const bout = M[N], deg = c.createLinearGradient(x, y, bout[0], bout[1]); deg.addColorStop(0, f.pres ? '#8d0c16' : '#5c0a12'); deg.addColorStop(.45, f.pres ? (k.s < .5 ? '#d81f2d' : '#e4303c') : '#a81421'); deg.addColorStop(1, f.pres ? '#f0464f' : '#b81a27');
          c.fillStyle = deg; c.beginPath(); G.forEach((z, i) => i ? c.lineTo(...z) : c.moveTo(...z)); for (let i = N; i >= 0; i--) c.lineTo(...D[i]); c.closePath(); c.fill(); c.strokeStyle = '#2a0508'; c.lineWidth = Math.max(1, U * .0055); c.stroke();
          c.strokeStyle = f.pres ? '#ff9a98' : '#d8424c'; c.lineWidth = Math.max(.8, U * .0045); c.beginPath(); M.slice(2, N - 1).forEach((z, i) => i ? c.lineTo(...z) : c.moveTo(...z)); c.stroke(); }
        if (f.pres) filets();
      }
    };
    if (calme) { const f = () => dessiner(0, .016); f(); addEventListener('resize', f); } else quandVu(t, dessiner, '80px');
  }
})();
