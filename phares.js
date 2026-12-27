/* Les trois projets phares : un tableau vivant pour chacun. Aucun framework.
   AEGINS             : les trois visages, filmés dans son propre moteur 3D (une vidéo, dans la page).
   Student Lighthouse : 885 fleurs, une par étudiant du jeu de test, rangées par le modèle. Le faisceau révèle ceux qui ont abandonné.
   Ruins Wrath        : des images du jeu (une vidéo, dans la page). */
(() => {
  const phares = document.getElementById('phares'); if (!phares) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, T = Math.PI * 2;
  const de = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (a, b, k) => a + (b - a) * k, borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const caler = t => { const D = Math.min(devicePixelRatio || 1, 1.75), w = t.clientWidth, h = t.clientHeight, W = Math.round(w * D), H = Math.round(h * D); if (t.width !== W || t.height !== H) { t.width = W; t.height = H; } const c = t.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); return { c, w, h }; };
  /* une pastille de lumière, préparée une fois */
  const lueur = (col, n = 64) => { const t = document.createElement('canvas'); t.width = t.height = n; const c = t.getContext('2d'), g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, col); g.addColorStop(.18, col); g.addColorStop(.3, col + '70'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, n, n); return t; };

  /* ---------- Student Lighthouse ---------- */
  function phare(t) {
    const HEX = 'fffffff7ffffffffffffffffffffaf7effef6fff9affdfe58b37cb9b4bcc68f575064438a29910d2b4080c0254202080088008004002000004000c05000480831800000820040004000008040000000000050004004000000041400000000000000080100000000000004000001000', r = de(7), rouge = i => parseInt(HEX[i >> 2], 16) >> (3 - i % 4) & 1;
    const fleur = (a, b, coeur) => { const n = 96, q = document.createElement('canvas'); q.width = q.height = n; const c = q.getContext('2d'); c.translate(n / 2, n * .40); c.strokeStyle = b; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, n * .3, 0, n * .58); c.stroke(); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const k = -Math.PI / 2 + (i - 3) * .52; c.strokeStyle = i % 2 ? a : b; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(k) * 26, Math.sin(k) * 26, Math.cos(k) * 33 + Math.sign(i - 3) * 6, Math.sin(k) * 24 + 7); c.stroke(); } c.strokeStyle = coeur; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const k = -Math.PI / 2 + (i - 2.5) * .46; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k) * 38, Math.sin(k) * 36); c.stroke(); } return q; };
    const R = fleur('#ff4a55', '#d3152a', '#ffc2b8'), B = fleur('#f4efe2', '#b9c2dd', '#ffffff'), H_ = halo(), RL = lueur('#ff3a48', 96);
    function halo() { const t = document.createElement('canvas'); t.width = t.height = 256; const c = t.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [k, a] of [[0, 1], [.10, .95], [.17, .5], [.30, .22], [.55, .07], [1, 0]]) g.addColorStop(k, `rgba(255,236,190,${a})`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return t; }
    /* le rang donné par le modèle fait la distance au phare */
    const F = Array.from({ length: 885 }, (_, i) => { const a = i * 2.39996 + r() * .3, d = 1.5 + Math.sqrt(i + 1) * .46 + r() * .22; return { x: Math.cos(a) * d * 1.12, z: Math.sin(a) * d, a: Math.atan2(Math.sin(a), Math.cos(a)), r: rouge(i), k: 0, s: .8 + r() * .5, v: r() * T }; }).sort((p, q) => q.z - p.z);
    const etoiles = Array.from({ length: 130 }, () => [r(), r() * .5, .4 + r() * 1.3, r() * T]);
    let phi = 2.2;
    return (ms, dt, sur) => {
      const { c, w, h } = caler(t), s = ms / 1000; phi += dt * (sur ? .95 : .62);
      const K = Math.min(w * .92, h * .74), ho = h * .40, cy = 5.2, dist = 17.5, pr = (x, y, z) => { const q = z + dist, k = K * 1.15 / Math.max(1.2, q); return [w * .5 + x * k, ho + (cy - y) * k, k]; };
      const g = c.createLinearGradient(0, 0, 0, ho); g.addColorStop(0, '#070b1c'); g.addColorStop(1, '#23315c'); c.fillStyle = g; c.fillRect(0, 0, w, ho + 1); c.fillStyle = '#dfe7ff'; for (const [x, y, e, v] of etoiles) { c.globalAlpha = .35 + .4 * Math.sin(s * 1.3 + v) ** 2; c.fillRect(x * w, y * h * .74, e, e); } c.globalAlpha = 1;
      const m = c.createLinearGradient(0, ho, 0, h); m.addColorStop(0, '#16234a'); m.addColorStop(.12, '#0d1732'); m.addColorStop(1, '#050812'); c.fillStyle = m; c.fillRect(0, ho, w, h - ho);
      const LY = 6.9, L = pr(0, LY, 0), dx = Math.cos(phi), dz = Math.sin(phi), devant = dz < 0;
      const faisceau = () => { c.save(); c.globalCompositeOperation = 'lighter'; for (const [o, a] of [[.20, .10], [.12, .16], [.055, .30]]) { const D = devant ? mix(30, 12.6, borne(-dz * 1.3)) : 30, E = [-1, 1].map(k => pr(Math.cos(phi + k * o) * D, LY - 3.2 - (devant ? 3 * -dz : 0), Math.sin(phi + k * o) * D)); const q = c.createLinearGradient(L[0], L[1], (E[0][0] + E[1][0]) / 2, (E[0][1] + E[1][1]) / 2); q.addColorStop(0, `rgba(255,238,190,${a * 1.7})`); q.addColorStop(.5, `rgba(255,226,160,${a * .6})`); q.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(L[0], L[1] - 2); c.lineTo(...E[0].slice(0, 2)); c.lineTo(...E[1].slice(0, 2)); c.lineTo(L[0], L[1] + 2); c.fill(); } c.restore(); };
      const tour = () => { c.globalAlpha = 1; const q = (y, e) => { const p = pr(0, y, 0); return [[p[0] - e * p[2], p[1]], [p[0] + e * p[2], p[1]]]; }, pan = (a, ea, b, eb, col) => { const A = q(a, ea), D = q(b, eb); c.fillStyle = col; c.beginPath(); c.moveTo(...A[0]); c.lineTo(...A[1]); c.lineTo(...D[1]); c.lineTo(...D[0]); c.fill(); };
        const mur = c.createLinearGradient(L[0] - L[2] * .9, 0, L[0] + L[2] * .9, 0); mur.addColorStop(0, '#aab4d4'); mur.addColorStop(.35, '#e9ecf7'); mur.addColorStop(1, '#5a6690'); const sang = c.createLinearGradient(L[0] - L[2] * .9, 0, L[0] + L[2] * .9, 0); sang.addColorStop(0, '#a81525'); sang.addColorStop(.35, '#e4303c'); sang.addColorStop(1, '#5d0a16');
        const l = y => mix(.86, .50, y / 6.2); for (let i = 0; i < 6; i++) pan(i * 1.033, l(i * 1.033), (i + 1) * 1.033, l((i + 1) * 1.033), i % 2 ? sang : mur); pan(6.15, .74, 6.38, .74, '#111a35'); pan(6.38, .40, 7.35, .40, '#fff3c9'); for (const x of [-.40, -.13, .13, .40]) { const a = pr(x, 6.38, 0), b = pr(x, 7.35, 0); c.strokeStyle = '#111a35'; c.lineWidth = Math.max(1, L[2] * .05); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } const A = q(7.32, .56), D = pr(0, 8.15, 0); c.fillStyle = sang; c.beginPath(); c.moveTo(...A[0]); c.lineTo(...A[1]); c.lineTo(D[0], D[1]); c.fill(); };
      if (!devant) faisceau(); let pose = false;
      for (const f of F) {
        if (!pose && f.z < 0) { pose = true; tour(); }
        let d = f.a - phi; d = Math.atan2(Math.sin(d), Math.cos(d)); const e = Math.exp(-((d / .17) ** 2)); f.k = Math.max(e, f.k - dt * (f.r ? .16 : .95));
        const p = pr(f.x, 0, f.z), n = p[2] * .92 * f.s * (1 + (f.r ? f.k * .45 : 0)); if (p[1] > h + n || p[0] < -n || p[0] > w + n) continue; const b = Math.sin(s * 1.2 + f.v + f.x) * .05;
        if (f.r && f.k > .1) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = f.k * .38; c.drawImage(RL, p[0] - n * .9, p[1] - n * 1.45, n * 1.8, n * 1.8); c.globalCompositeOperation = 'source-over'; }
        c.globalAlpha = .17 + .83 * f.k; c.save(); c.translate(p[0], p[1]); c.transform(1, 0, b, 1, 0, 0); c.drawImage(f.r && f.k > .06 ? R : B, -n / 2, -n * .98, n, n); c.restore();
      }
      c.globalAlpha = 1; if (devant) faisceau();
      c.globalCompositeOperation = 'lighter'; const k = 1 + .9 * Math.max(0, -dz) ** 6, e = L[2] * 2.1 * k; c.globalAlpha = .9; c.drawImage(H_, L[0] - e, L[1] - e, e * 2, e * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- la scène ---------- */
  const visuels = [...phares.querySelectorAll('.phare')].map(e => { const t = e.querySelector('canvas'), v = e.querySelector('video'); const q = { e, v, sur: false, vu: false, f: t ? phare(t) : null }; e.addEventListener('pointerenter', () => { q.sur = true; }); e.addEventListener('pointerleave', () => { q.sur = false; }); return q; });
  if (calme) { const fixe = () => visuels.forEach(q => { if (q.f) for (let i = 0; i < 90; i++) q.f(i * 40, i < 89 ? .04 : .016, false); }); fixe(); addEventListener('resize', fixe); return; }
  /* derrière la vitre d'accueil, rien ne tourne : tout part au premier mouvement */
  let tourne = false, t0 = 0;
  const pas = m => { const dt = Math.min(.05, (m - t0) / 1000 || .016); t0 = m; let actif = false; for (const q of visuels) { const la = q.vu && scrollY > 3; if (q.v && la !== q.la) { q.la = la; if (la) { if (!q.v.src) q.v.src = q.v.dataset.src; q.v.muted = true; q.v.play().catch(() => {}); } else q.v.pause(); } if (la) { actif = true; if (q.f) q.f(m, dt, q.sur); } } if (actif) requestAnimationFrame(pas); else tourne = false; };
  const partir = () => { if (!tourne) { tourne = true; t0 = performance.now(); requestAnimationFrame(pas); } };
  visuels.forEach(q => q.f && q.f(1000, .016, false));
  const io = new IntersectionObserver(L => { for (const x of L) visuels.find(q => q.e === x.target).vu = x.isIntersecting; partir(); }); visuels.forEach(q => io.observe(q.e));
  addEventListener('scroll', partir, { passive: true });
  addEventListener('load', () => setTimeout(() => visuels.forEach(q => { if (q.v && !q.v.src) q.v.src = q.v.dataset.src; }), 3500));
})();
