/* Ce qui bouge. Aucun framework.
   1. FILMS   : chaque image fixe cache une courte boucle, chargée et jouée seulement quand on la voit.
   2. TABLEAUX: les quatre modes de Ruins Wrath, filmés comme sur l'accueil du jeu, et ses cinq titans.
   3. LA FLEUR: une Lycoris radiata dessinée trait par trait, qui s'ouvre quand on descend. */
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
  const lire = v => { if (calme || !v) return; if (!v.src) { v.src = v.dataset.film; v.muted = true; v.addEventListener('playing', () => v.classList.add('la'), { once: true }); } v.play().catch(() => {}); };
  /* prévient quand un bloc entre dans l'écran ou en sort */
  const surveiller = (e, f) => new IntersectionObserver(L => f(L[L.length - 1].isIntersecting), { rootMargin: '80px 0px' }).observe(e);
  const scene = document.getElementById('scene');
  if (scene) {
    const P = [...scene.querySelectorAll('.plan')], B = [...scene.querySelectorAll('.choix button')]; let n = 0, la = false;
    const montrer = i => { n = i; const g = P[i].querySelector('img'); if (g.dataset.src) { g.src = g.dataset.src; g.removeAttribute('data-src'); } P.forEach((p, j) => { p.classList.toggle('la', j === i); const v = p.querySelector('video'); if (j === i && la) lire(v); else if (v.src) v.pause(); }); B.forEach((q, j) => q.setAttribute('aria-pressed', j === i)); };
    B.forEach((b, i) => b.addEventListener('click', () => montrer(i))); surveiller(scene, v => { la = v; montrer(n); });
    let x = 0, y = 0; if (!calme) quandVu(scene, (t, dt) => { const r = scene.getBoundingClientRect(), k = 1 - Math.exp(-dt * 5); x = mix(x, borne((sx - r.left) / r.width * 2 - 1, -1, 1), k); y = mix(y, borne((sy - r.top) / r.height * 2 - 1, -1, 1) * .45, k); scene.style.setProperty('--mx', x.toFixed(3)); scene.style.setProperty('--my', y.toFixed(3)); });
  }

  /* ---------- 2 bis. les titans : celui qu'on regarde s'ouvre ; sans personne, ils se suivent ---------- */
  const rang = document.getElementById('colosses');
  if (rang) {
    const C = [...rang.children]; let n = 0, la = false, touche = false;
    const ouvrir = i => { n = i; C.forEach((c, j) => { c.setAttribute('aria-expanded', j === i); const v = c.querySelector('video'); if (j === i && la) lire(v); else if (v.src) v.pause(); }); };
    C.forEach((c, i) => { const v = c.querySelector('video'); c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && n !== i) { touche = true; ouvrir(i); } }); c.addEventListener('click', () => { touche = true; ouvrir(i); }); c.addEventListener('focus', () => { if (c.matches(':focus-visible') && n !== i) { touche = true; ouvrir(i); } });
      v.addEventListener('ended', () => { if (!la || n !== i) return; if (touche) { v.currentTime = 0; lire(v); } else { const s = (i + 1) % C.length, w = C[s].querySelector('video'); if (w.src) w.currentTime = 0; ouvrir(s); } }); });
    rang.addEventListener('pointerleave', () => { touche = false; }); surveiller(rang, v => { la = v; ouvrir(n); });
  }
  /* le jeu en ligne contient-il déjà les huit chapitres ? la phrase de la page suit toute seule */
  if (scene) new IntersectionObserver((L, o) => { if (!L.some(x => x.isIntersecting)) return; o.disconnect(); fetch('https://keogo811.github.io/Ruins-Wrath/src/titans.js', { method: 'HEAD' }).then(r => { if (r.ok) document.documentElement.classList.add('jeu-a-jour'); }).catch(() => {}); }, { rootMargin: '1200px 0px' }).observe(scene);

  /* ---------- 3. la fleur ---------- */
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

/* L'original et le Remastered : le trait suit la main. À la première vue, il se déplace un peu pour montrer qu'il bouge. */
(() => {
  const f = document.querySelector('#compare .cadre'); if (!f) return; const e = f.querySelector('input'); let touche = false;
  const met = (v) => f.style.setProperty('--x', v + '%');
  e.addEventListener('input', () => { touche = true; met(e.value); });
  e.addEventListener('pointermove', (x) => { if (x.pointerType !== 'mouse' && !x.buttons) return; touche = true; const r = f.getBoundingClientRect(), v = Math.max(0, Math.min(100, (x.clientX - r.left) / r.width * 100)); e.value = v; met(v); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const o = new IntersectionObserver((L) => { if (!L[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(), pas = (t) => { if (touche) return; const q = (t - t0) / 2600; if (q >= 1) return met(e.value = 50); met(50 + 34 * Math.sin(q * 2 * Math.PI) * (1 - q * .3)); requestAnimationFrame(pas); }; requestAnimationFrame(pas); }, { threshold: .6 }); o.observe(f);
})();

/* Les monstres : on en choisit un, il tourne dans sa salle. */
(() => {
  const S = document.getElementById('betes'); if (!S) return; const im = S.querySelector('.bete img'), v = S.querySelector('.bete video'), [nom, mot] = S.querySelectorAll('figcaption > *'), B = [...S.querySelectorAll('.portes button')];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let qui = B[0].dataset.bete, vu = false; v.muted = true;
  const jouer = () => { if (calme || !vu) return; const u = v.dataset.base + qui + '.mp4'; if (v.getAttribute('src') !== u) { v.classList.remove('la'); v.src = u; } v.play().catch(() => {}); };
  v.addEventListener('playing', () => { if (v.getAttribute('src').endsWith(qui + '.mp4')) v.classList.add('la'); });
  for (const b of B) b.addEventListener('click', () => { if (qui === b.dataset.bete) return; qui = b.dataset.bete; B.forEach((x) => x.setAttribute('aria-pressed', x === b)); v.classList.remove('la'); v.pause(); im.src = im.src.replace(/bete-[a-z]+\.webp/, `bete-${qui}.webp`); im.alt = nom.textContent = b.textContent; mot.textContent = b.dataset.mot; jouer(); });
  if ('IntersectionObserver' in window) new IntersectionObserver((L) => { vu = L[L.length - 1].isIntersecting; if (vu) jouer(); else v.pause(); }, { rootMargin: '80px 0px' }).observe(S.querySelector('.bete'));
})();

/* ---------- les généraux de Strategos Senki : celui qu'on choisit prend la parole ---------- */
(() => {
  const S = document.getElementById('generaux'); if (!S) return;
  const im = S.querySelector('.general img'), [nom, titre, dit, mot] = S.querySelectorAll('.general figcaption > *'), B = [...S.querySelectorAll('.portes button')];
  for (const b of B) b.addEventListener('click', () => { const d = b.dataset; B.forEach(x => x.setAttribute('aria-pressed', x === b)); im.src = im.src.replace(/ss-g-[a-z]+\.webp/, `ss-g-${d.general}.webp`); im.alt = nom.textContent = b.textContent; titre.textContent = d.titre; dit.textContent = d.dit; mot.textContent = d.mot; });
})();
