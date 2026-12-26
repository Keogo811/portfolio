/* Les trois projets phares : un tableau vivant pour chacun. Aucun framework.
   AEGINS             : un profil fait de souvenirs. Ils s'en vont avec les cheveux, un mot en fait revenir un.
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

  /* ---------- AEGINS ---------- */
  function aegins(t) {
    const r = de(41), OR = lueur('#f0cf7e'), CIEL = lueur('#9fd8f7'), SANG = lueur('#ff5a63');
    /* le profil, du haut du front à l'épaule */
    const P = [[.40, .0], [.56, .015], [.70, .075], [.79, .18], [.823, .29], [.822, .37], [.797, .435], [.815, .485], [.862, .555], [.905, .612], [.893, .643], [.838, .660], [.836, .682], [.868, .708], [.872, .728], [.838, .744], [.862, .764], [.858, .790], [.826, .812], [.832, .846], [.836, .888], [.806, .930], [.735, .955], [.640, .975], [.575, 1.02], [.560, 1.10], [.568, 1.20], [.610, 1.30], [.720, 1.375], [.90, 1.44], [1.08, 1.56]];
    const lisse = (A, n = 7) => { const S = []; for (let i = 0; i < A.length - 1; i++) { const a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(A.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const u = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); S.push([f(0), f(1)]); } } S.push(A[A.length - 1]); return S; };
    const C = lisse(P), corps = [...C, [1.08, 1.75], [-.2, 1.75], [.02, 1.2], [.0, .8], [-.02, .45], [.08, .18], [.22, .05]];
    const dans = (x, y) => { let o = false; for (let i = 0, j = corps.length - 1; i < corps.length; j = i++) { const a = corps[i], b = corps[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) o = !o; } return o; };
    /* les souvenirs du visage : plus serrés près du contour */
    const S = []; while (S.length < 620) { let x, y; if (r() < .62) { const p = C[Math.floor(r() * C.length)], d = Math.pow(r(), 2.2) * .24; x = p[0] - d; y = p[1] + (r() - .5) * .09 + d * .1; } else { x = .1 + r() * .95; y = r() * 1.6; } if (!dans(x, y)) continue; const k = Math.max(0, 1 - (() => { let m = 9; for (let i = 0; i < C.length; i += 3) m = Math.min(m, Math.hypot(C[i][0] - x, C[i][1] - y)); return m; })() / .26); S.push({ x, y, k, v: r() * T, s: .35 + r() * .65 }); }
    const fils = []; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const d = Math.hypot(S[i].x - S[j].x, S[i].y - S[j].y); if (d < .052 && r() < .5) fils.push([S[i], S[j]]); }
    /* les cheveux : des mèches qui partent, et des souvenirs qui s'en vont avec */
    const CRANE = lisse([[.70, .075], [.56, .01], [.40, -.02], [.24, .03], [.10, .15], [.03, .32], [.02, .52], [.06, .70], [.14, .86]], 12);
    const M = Array.from({ length: 150 }, (_, i) => { const u = (i + r()) / 150, q = CRANE[Math.floor(Math.pow(u, .9) * (CRANE.length - 1))], d = r() * .10; return { o: [q[0] + d * (.35 - u * .1), q[1] + d * (1 - u)], l: .95 + r() * .95, v: r() * T, e: .45 + r() * .9, or: r() < .15, u }; }).sort((p, q) => q.u - p.u);
    const N = Array.from({ length: 150 }, () => ({ m: Math.floor(r() * M.length), t: r(), v: .05 + r() * .09, s: .4 + r() * .6 }));
    let rappel = null, prochain = 2.2, onde = 0;
    const meche = (m, u, s) => { /* un point de la mèche m, à u de sa racine */ const L = m.l * u, d = u * u, b = m.u; return [m.o[0] - L * (.86 - .16 * b) + Math.sin(u * 5 + s * 1.1 + m.v * .35 + b * 4) * .050 * u, m.o[1] - .16 * u * (1 - u) * (1 - b) * 1.6 + d * (.20 + .42 * b) * m.l * .8 + u * b * .16 + Math.sin(u * 3.4 - s * .9 + b * 5) * .075 * u]; };
    return (ms, dt, sur) => {
      const { c, w, h } = caler(t), s = ms / 1000, U = Math.min(w * .50, h * .47), X = w * .50 - U * .58, Y = h * .09, px = ([x, y]) => [X + x * U, Y + y * U];
      const f = c.createRadialGradient(X + U * .5, Y + U * .55, 0, X + U * .5, Y + U * .55, Math.max(w, h) * .8); f.addColorStop(0, '#2a2348'); f.addColorStop(.45, '#171229'); f.addColorStop(1, '#0b0914'); c.fillStyle = f; c.fillRect(0, 0, w, h);
      /* l'astrolabe */
      c.save(); c.translate(X + U * .42, Y + U * .56); c.strokeStyle = '#d8b86a'; c.fillStyle = '#d8b86a';
      for (const [q, a, e, n] of [[.98, .55, 1.2, 0], [1.03, .35, .7, 0], [1.13, .55, 1, 72], [1.42, .28, .8, 24]]) { c.globalAlpha = a; c.lineWidth = e; c.beginPath(); c.arc(0, 0, q * U, 0, T); c.stroke(); if (n) for (let i = 0; i < n; i++) { const b = i / n * T + s * (n > 30 ? .035 : -.022), l = i % 6 ? .022 : .05; c.beginPath(); c.moveTo(Math.cos(b) * q * U, Math.sin(b) * q * U); c.lineTo(Math.cos(b) * (q - l) * U, Math.sin(b) * (q - l) * U); c.stroke(); } }
      for (let i = 0; i < 8; i++) { const b = i / 8 * T + s * .035, q = 1.275 * U, k = (i % 2 ? .030 : .052) * U; c.globalAlpha = .75; c.save(); c.translate(Math.cos(b) * q, Math.sin(b) * q); c.rotate(b); c.beginPath(); c.moveTo(k * 1.5, 0); c.quadraticCurveTo(0, 0, 0, k); c.quadraticCurveTo(0, 0, -k * 1.5, 0); c.quadraticCurveTo(0, 0, 0, -k); c.quadraticCurveTo(0, 0, k * 1.5, 0); c.fill(); c.restore(); }
      c.restore(); c.globalAlpha = 1;
      /* la silhouette, posée devant */
      c.beginPath(); corps.forEach((p, i) => { const q = px(p); i ? c.lineTo(...q) : c.moveTo(...q); }); c.closePath(); const g = c.createLinearGradient(X + U * .9, Y, X - U * .1, Y + U); g.addColorStop(0, '#3a3158'); g.addColorStop(.35, '#1d1732'); g.addColorStop(1, '#0f0c1b'); c.fillStyle = g; c.fill();
      /* les mèches */
      c.lineCap = 'round'; for (const m of M) { c.beginPath(); for (let i = 0; i <= 14; i++) { const q = px(meche(m, i / 14, s)); i ? c.lineTo(...q) : c.moveTo(...q); } const a = px(m.o), z = px(meche(m, 1, s)), l = c.createLinearGradient(...a, ...z), k = m.or ? '#e3c376' : '#b9c9ee'; l.addColorStop(0, k + '00'); l.addColorStop(.10, k + (m.or ? 'd0' : '8a')); l.addColorStop(1, k + '00'); c.strokeStyle = l; c.lineWidth = m.e * Math.max(.9, U * .0036); c.stroke(); }
      c.globalCompositeOperation = 'lighter';
      onde += dt; const front = p => { const d = Math.hypot(p.x - .72, p.y - .30), k = onde * .85 - d; return k > 0 && k < .35 ? 1 - k / .35 : 0; };
      c.lineWidth = Math.max(.6, U * .0016); for (const [a, b] of fils) { const k = front(a); c.globalAlpha = .10 + .20 * a.k + k * .7; c.strokeStyle = k > .05 ? '#ffd98a' : '#8fb7e6'; c.beginPath(); c.moveTo(...px([a.x, a.y])); c.lineTo(...px([b.x, b.y])); c.stroke(); }
      for (const p of S) { const k = front(p), a = (.22 + .78 * p.k) * (.55 + .45 * Math.sin(s * (.5 + p.s) + p.v)), q = px([p.x, p.y]), e = U * .020 * p.s * (1 + k * 1.3); c.globalAlpha = borne(a + k); c.drawImage(k > .05 || p.s > .93 ? OR : CIEL, q[0] - e, q[1] - e, e * 2, e * 2); }
      /* le trait du visage */
      c.globalAlpha = .95; c.strokeStyle = '#f3dfae'; c.lineJoin = 'round'; c.lineWidth = Math.max(1.2, U * .0055); c.beginPath(); C.slice(8).forEach((p, i) => { const q = px(p); i ? c.lineTo(...q) : c.moveTo(...q); }); c.stroke(); c.globalAlpha = .22; c.lineWidth *= 5; c.stroke();
      /* l'œil clos */
      c.globalAlpha = .95; c.lineWidth = Math.max(1.2, U * .0065); c.beginPath(); const y0 = px([.645, .462]), y1 = px([.695, .497]), y2 = px([.772, .478]); c.moveTo(...y0); c.quadraticCurveTo(...y1, ...y2); c.stroke(); for (let i = 0; i < 5; i++) { const u = .35 + i * .15, a = px([mix(.645, .772, u), .474 + .013 * Math.sin(u * 3.1)]); c.lineWidth = Math.max(.8, U * .0035); c.beginPath(); c.moveTo(...a); c.lineTo(a[0] + U * .014 * (.5 + u), a[1] + U * .026); c.stroke(); } c.globalAlpha = .6; c.lineWidth = Math.max(1, U * .005); c.beginPath(); c.moveTo(...px([.635, .385])); c.quadraticCurveTo(...px([.715, .345]), ...px([.795, .378])); c.stroke();
      /* ce qu'on oublie s'en va */
      for (const n of N) { n.t += n.v * dt * (1 - .3 * n.t); if (n.t > 1) { n.t = 0; n.m = Math.floor(Math.random() * M.length); } const q = px(meche(M[n.m], .06 + n.t * .98, s)), a = Math.sin(Math.min(1, n.t * 5) * Math.PI / 2) * (1 - n.t), e = U * .024 * n.s; c.globalAlpha = a; c.drawImage(n.s > .8 ? OR : CIEL, q[0] - e, q[1] - e, e * 2, e * 2); }
      /* un mot, et un souvenir revient */
      prochain -= dt; if (prochain < 0 && !rappel) rappel = { m: Math.floor(30 + Math.random() * 90), t: 1 }; if (rappel) { rappel.t -= dt * .62; const k = Math.max(0, rappel.t), q = k > .02 ? meche(M[rappel.m], k, s) : [.72, .30], u = borne((.28 - k) / .28), z = px([mix(q[0], .72, u * u), mix(q[1], .30, u * u)]), e = U * .085; c.globalAlpha = borne((1 - k) * 5); c.drawImage(SANG, z[0] - e, z[1] - e, e * 2, e * 2); if (k <= 0) { rappel = null; onde = 0; prochain = sur ? 1.2 : 3 + Math.random() * 2.5; } }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    };
  }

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
  const visuels = [...phares.querySelectorAll('.phare')].map(e => { const t = e.querySelector('canvas'), v = e.querySelector('video'); const q = { e, v, sur: false, vu: false, f: t ? (t.dataset.tableau === 'aegins' ? aegins : phare)(t) : null }; e.addEventListener('pointerenter', () => { q.sur = true; }); e.addEventListener('pointerleave', () => { q.sur = false; }); return q; });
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
