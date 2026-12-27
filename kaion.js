/* Kaion dans la page : trois chansons, jouées depuis le vrai site, et la fleur dessinée par son propre code (kaion/dessin.js).
   Ici, les étamines suivent le volume du morceau. Sur Kaion, elles suivent 12 bandes de fréquences. */
import { paint, shapeOf, SPECIES } from './kaion/dessin.js?v=10';
import CHANSONS from './kaion/chansons.js?v=10';

const zone = document.getElementById('kaion');
if (zone) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, SITE = 'https://kaion-mauve.vercel.app', TOUR = Math.PI * 2, N = 108, BANDES = 12;
  const $ = s => zone.querySelector(s), choix = [...zone.querySelectorAll('[data-chanson]')], fleur = $('.k-fleur'), toile = fleur.querySelector('canvas'), coeur = $('.k-coeur'), etat = $('.k-etat'), [ici, total] = zone.querySelectorAll('.k-temps time');
  const heure = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  for (const k in CHANSONS) { const c = CHANSONS[k]; c.niveaux = Uint8Array.from(atob(c.peaks), x => x.charCodeAt(0)); c.forme = shapeOf(c, N); c.petite = shapeOf(c, 60); }

  const son = new Audio(); son.preload = 'none'; son.volume = .8;
  let nom = 'plumes', C = CHANSONS.plumes, joue = false, depart = 0, chargee = false;
  const temps = () => chargee ? son.currentTime : depart;

  function ecrire() { const t = temps(); ici.textContent = heure(t); fleur.setAttribute('aria-valuenow', Math.round(t)); fleur.setAttribute('aria-valuetext', `${heure(t)} / ${heure(C.duree)}`); }
  function dire(v) { if (joue === v) return; joue = v; zone.classList.toggle('joue', v); coeur.setAttribute('aria-label', v ? zone.dataset.pause : zone.dataset.jouer); dispatchEvent(new CustomEvent('kaion', { detail: v })); reveiller(); }
  function panne() { if (!zone.classList.contains('attend') && !joue) return; zone.classList.remove('attend'); chargee = false; dire(false); etat.textContent = zone.dataset.hors + ' '; const a = document.createElement('a'); a.href = `${SITE}/#/song/${C.id}`; a.textContent = zone.dataset.lien; etat.append(a); }
  function jouer() {
    etat.textContent = ''; zone.classList.add('attend');
    if (!son.src || son.error || son.dataset.id !== C.id) { son.dataset.id = C.id; chargee = false; son.src = `${SITE}/api/media?id=${C.id}`; }
    son.play().catch(e => { if (e.name !== 'AbortError') panne(); });
  }
  const pause = () => { zone.classList.remove('attend'); son.pause(); };
  function aller(t) { depart = borne(t, 0, C.duree - .5); if (chargee) son.currentTime = depart; ecrire(); reveiller(); }
  function choisir(n) {
    if (n === nom) return; pause(); dire(false); nom = n; C = CHANSONS[n]; chargee = false; depart = 0; ouverture = calme ? .62 : .04; bandes.fill(0); pousser(); etat.textContent = '';
    const b = choix.find(x => x.dataset.chanson === n), t = b.querySelector('b'); choix.forEach(x => x.setAttribute('aria-pressed', x === b));
    $('.k-titre').textContent = t.textContent; $('.k-titre').lang = t.lang || 'en'; $('.k-sous span').textContent = b.dataset.sous; coeur.querySelector('img').src = b.querySelector('img').src; total.textContent = heure(C.duree); fleur.setAttribute('aria-valuemax', Math.round(C.duree)); ecrire();
  }
  son.addEventListener('loadedmetadata', () => { chargee = true; if (depart) son.currentTime = depart; });
  son.addEventListener('playing', () => { zone.classList.remove('attend'); dire(true); });
  son.addEventListener('pause', () => { if (chargee) depart = son.currentTime; dire(false); });
  son.addEventListener('ended', () => { depart = 0; son.currentTime = 0; dire(false); ecrire(); });
  son.addEventListener('timeupdate', ecrire); son.addEventListener('error', panne);
  addEventListener('kaion-silence', pause);
  coeur.addEventListener('click', () => joue || zone.classList.contains('attend') ? pause() : jouer());
  choix.forEach(b => b.addEventListener('click', () => { const meme = b.dataset.chanson === nom; if (meme && joue) return pause(); choisir(b.dataset.chanson); jouer(); if (innerWidth < 832) $('.k-tige').scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' }); }));

  /* la fleur est la barre de lecture : toucher la couronne, ou les flèches du clavier */
  fleur.addEventListener('click', e => { const r = fleur.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, d = Math.hypot(x, y); if (d < .2 || d > .5) return; aller(((Math.atan2(y, x) + Math.PI / 2 + TOUR) % TOUR) / TOUR * C.duree); if (!joue) jouer(); });
  fleur.addEventListener('keydown', e => { const p = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key]; if (p) aller(temps() + p); else if (e.key === 'Home') aller(0); else if (e.key === 'End') aller(C.duree); else return; e.preventDefault(); });

  /* la rive aussi : toute la largeur de l'écran, c'est toute la chanson */
  const rive = $('.k-rive'); let tire = false; const viser = e => { const b = rive.getBoundingClientRect(); aller((e.clientX - b.left) / b.width * C.duree); };
  rive.addEventListener('click', e => { viser(e); if (!joue) jouer(); });
  rive.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; tire = true; rive.setPointerCapture(e.pointerId); }); rive.addEventListener('pointermove', e => { if (tire) viser(e); }); for (const n of ['pointerup', 'pointercancel']) rive.addEventListener(n, () => { tire = false; });

  /* ---------- le dessin ---------- */
  const g = toile.getContext('2d'), bandes = new Float32Array(BANDES); let ouverture = calme ? .62 : .04, horloge = 0, avant = 0, tourne = false, vue = false, lent = 0, coup = 0, repos = 0, ondes = [];
  /* le volume à l'instant t, étalé sur ce qui l'entoure (3 s) : un passage calme bouge aussi */
  function niveau(t) { const x = t * 8, i = Math.floor(x), v = C.niveaux, a = v[i] || 0, b = v[i + 1] || 0; let haut = 26, bas = 255; for (let k = i - 12; k <= i + 12; k++) { const w = v[k] || 0; if (w > haut) haut = w; if (w < bas) bas = w; } return borne((a + (b - a) * (x - i) - bas * .8) / (haut - bas * .8 || 1)) * (.45 + .55 * haut / 255); }
  function image(ms) {
    tourne = false; if (!vue) return; const dt = Math.min(.1, (ms - avant) / 1000); if (!joue && dt < .045 && ouverture > .6) { suivre(); return; } avant = ms; if (!calme) horloge += dt * (joue ? 1 : .8);
    ouverture += ((joue ? 1 : .62) - ouverture) * Math.min(1, dt * (ouverture < .55 ? 1.6 : 3)); const t = temps(); let graves = 0;
    if (!calme) { for (let b = 0; b < BANDES; b++) { const v = joue ? niveau(Math.max(0, t - b * .035)) : 0; bandes[b] += (v - bandes[b]) * Math.min(1, dt * (v > bandes[b] ? 32 : 9)); } graves = (bandes[0] + bandes[1] + bandes[2]) / 3; lent += (graves - lent) * Math.min(1, dt * 3.5); repos = Math.max(0, repos - dt); const m = graves - lent; if (joue && m > .16 && !repos) { coup = Math.max(coup, Math.min(1, m * 2.2)); repos = .24; if (ondes.length < 3) ondes.push({ r: 200, a: .5 * coup }); if (cernes.length < 14) cernes.push({ x: FX, r: 30, a: .55 * coup, g: 1 }); } coup *= Math.exp(-dt * 6); }
    const S = toile.width; paint(g, S, { shape: C.forme, at: t / C.duree, open: ouverture, clock: horloge, colors: SPECIES.mine, pale: '#eadfcd', ...(joue && !calme ? { bands: bandes, bass: graves, kick: coup } : {}) });
    if (ondes.length) { const u = S / 1000; g.save(); g.translate(S / 2, S / 2); g.strokeStyle = SPECIES.mine.tip; g.lineWidth = 2.4 * u; ondes = ondes.filter(o => { o.r += dt * 330; o.a *= Math.exp(-dt * 2.6); g.globalAlpha = o.a; g.beginPath(); g.arc(0, 0, o.r * u, 0, TOUR); g.stroke(); return o.r < 492 && o.a > .02; }); g.restore(); }
    coeur.style.setProperty('--bat', (1 + .05 * coup + .018 * graves).toFixed(4)); coeur.style.setProperty('--son', graves.toFixed(3)); rivage(dt, t, graves); if (!calme || joue) suivre();
  }
  /* ---------- la rive et l'eau ---------- */
  const scene = $('.k-rivage'), eau = $('.k-eau'), e2 = eau.getContext('2d'); let EW = 0, EH = 0, ED = 1, Y0 = 0, FX = 0, FY = 0, FD = 0, brins = [], petales = [], cernes = [], semis = 0, pas = 3, cout = 4;
  function pousser() { const n = Math.max(40, Math.round(EW / 7.5)), v = C.niveaux, L = Array.from({ length: n }, (_, i) => { const a = Math.floor(i / n * v.length), b = Math.max(a + 1, Math.floor((i + 1) / n * v.length)); let s = 0; for (let k = a; k < b; k++) s += v[k]; return s / (b - a); }), haut = Math.max(...L, 1);
    brins = L.map((x, i) => { const h = Math.sin(i * 127.1 + 311.7) * 43758.5453; return { x: (i + .5) / n, v: (x / haut) ** 1.25, p: h - Math.floor(h), ouvert: calme ? 1 : 0 }; }); }
  function mesurer() { const b = scene.getBoundingClientRect(), a = rive.getBoundingClientRect(), c = fleur.getBoundingClientRect(); ED = Math.min(devicePixelRatio || 1, 1.5); EW = b.width; EH = b.height; eau.width = Math.round(EW * ED); eau.height = Math.round(EH * ED); Y0 = a.bottom - b.top; FD = c.width; FX = c.left - b.left + FD / 2; FY = c.top - b.top + FD / 2; pousser(); }
  function rivage(dt, t, graves) {
    if (!EW) return; const debut = performance.now(); const c = e2, at = t / C.duree, H = rive.offsetHeight - 8, I = SPECIES.mine; c.setTransform(ED, 0, 0, ED, 0, 0); c.clearRect(0, 0, EW, EH); c.lineCap = 'round';
    /* un halo derrière la fleur, qui respire avec le son */
    c.strokeStyle = I.mid; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.globalAlpha = .2 - k * .05; c.beginPath(); c.arc(FX, FY, FD * (.5 + k * .055 + .02 * graves * (k + 1)), 0, TOUR); c.stroke(); }
    /* les étamines, une par instant */
    for (const played of [false, true]) { c.strokeStyle = c.fillStyle = played ? I.played : '#eadfcd';
      for (let i = 0; i < brins.length; i++) { const b = brins[i]; if (b.x <= at !== played) continue; b.ouvert += (1 - b.ouvert) * Math.min(1, dt * (1.2 + 2.5 * b.p)); const pres = Math.max(0, 1 - Math.abs(b.x - at) * 16), s = joue && !calme ? bandes[(i * 5) % BANDES] : 0, h = (9 + (H - 26) * b.v * (.9 + .1 * b.p)) * b.ouvert + s * (5 + 24 * pres), x = b.x * EW, vent = Math.sin(horloge * .8 + b.x * 9 + b.p) * (.06 + .03 * graves) + (b.p - .5) * .16, tx = x + h * (vent + .1), ty = Y0 - h;
        c.globalAlpha = played ? .95 : .3 + .3 * b.v + .3 * s; c.lineWidth = played ? 1.7 : 1.15; c.beginPath(); c.moveTo(x, Y0); c.quadraticCurveTo(x - h * .04, Y0 - h * .62, tx, ty); c.stroke(); c.beginPath(); c.ellipse(tx, ty, played ? 3 : 2.3, 1.5, vent - .5, 0, TOUR); c.fill(); } }
    /* là où en est la chanson : une lueur au ras de l'eau */
    const xl = at * EW, l = c.createRadialGradient(xl, Y0, 0, xl, Y0, 90); l.addColorStop(0, '#ff8a80cc'); l.addColorStop(1, '#ff8a8000'); c.globalAlpha = joue ? .5 + .5 * graves : .28; c.fillStyle = l; c.fillRect(xl - 90, Y0 - 90, 180, 90);
    /* les pétales que le son détache */
    if (joue && !calme) { semis -= dt * (1 + 5 * graves); if (semis < 0 && petales.length < 16) { semis = .9; const a = Math.random() * TOUR; petales.push({ x: FX + Math.cos(a) * FD * .36, y: FY + Math.sin(a) * FD * .36, r: a, w: 1 + Math.random(), s: 8 + Math.random() * 9 }); } }
    c.fillStyle = I.mid; petales = petales.filter(p => { p.y += (16 + 12 * p.w) * dt; p.x -= (22 + 14 * Math.sin(horloge * p.w + p.r)) * dt; p.r += dt * .7 * p.w; if (p.y > Y0) { cernes.push({ x: p.x, r: 3, a: .5 }); return false; } c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, .35 + .3 * Math.sin(horloge * 2 * p.w)); c.globalAlpha = .85; c.beginPath(); c.moveTo(-p.s, 0); c.quadraticCurveTo(0, -p.s * .7, p.s, 0); c.quadraticCurveTo(0, p.s * .5, -p.s, 0); c.fill(); c.restore(); return p.x > -20; });
    /* l'eau : tout ce qui est au-dessus, renversé, tranche par tranche */
    const fond = EH - Y0; c.globalAlpha = 1; const mer = c.createLinearGradient(0, Y0, 0, EH); mer.addColorStop(0, '#2a0b11'); mer.addColorStop(.5, '#12090c'); mer.addColorStop(1, '#0b0809'); c.fillStyle = mer; c.fillRect(0, Y0, EW, fond);
    for (let y = 0; y < fond; y += pas) { const q = y / fond, d = calme ? 0 : Math.sin(y * .32 - horloge * 2.6) * (1.2 + 9 * q) * (.7 + 1.5 * graves);
      const ys = Math.max(0, Y0 - y * 1.05 - 2); c.globalAlpha = .42 * (1 - q) ** 1.2; c.drawImage(eau, 0, ys * ED, eau.width, pas * ED, d, Y0 + y, EW, pas);
      const yf = (Y0 - y * 2.5 - (FY - FD / 2)) / FD; if (yf > 0 && yf < 1) { c.globalAlpha = .5 * (1 - q * .75); c.drawImage(toile, 0, yf * toile.height, toile.width, Math.max(1, pas * 2.5 / FD * toile.height), FX - FD / 2 + d * 1.6, Y0 + y, FD, pas); } }
    c.globalAlpha = .55; c.fillStyle = I.tip; c.fillRect(0, Y0 - .5, EW, 1);
    c.save(); c.beginPath(); c.rect(0, Y0, EW, fond); c.clip(); c.strokeStyle = I.tip; c.lineWidth = 1.2; cernes = cernes.filter(o => { o.r += dt * (o.g ? 210 : 46); o.a *= Math.exp(-dt * (o.g ? 1.5 : 1.1)); c.globalAlpha = o.a; c.beginPath(); c.ellipse(o.x, Y0 + (o.g ? 16 : 6), o.r, o.r * .16, 0, 0, TOUR); c.stroke(); return o.a > .03; }); c.restore(); c.globalAlpha = 1;
    /* si l'appareil peine, l'eau est peinte en tranches plus larges */
    cout += (performance.now() - debut - cout) * .05; if (cout > 12 && pas < 8) { pas += 2; cout = 4; }
  }
  function suivre() { if (!tourne) { tourne = true; requestAnimationFrame(image); } }
  function reveiller() { if (vue) suivre(); }
  const taille = new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); toile.width = toile.height = Math.round(fleur.clientWidth * d); mesurer(); reveiller(); }); taille.observe(fleur); taille.observe(scene);
  new IntersectionObserver(L => { vue = L[L.length - 1].isIntersecting; if (vue) { avant = performance.now(); suivre(); } }).observe(scene);
  choix.forEach(b => { const c = b.querySelector('canvas'); paint(c.getContext('2d'), c.width, { shape: CHANSONS[b.dataset.chanson].petite, open: .8, clock: 2, colors: SPECIES.mine, pale: '#eadfcd', rest: .6, weight: 1.9, fine: 26 }); });
  /* deux rangs de fleurs : une seule en ligne sur sept, puis la salle dorée */
  const terne = { deep: '#3d302d', mid: '#5e4d48', tip: '#6b5a52', played: '#6b5a52' };
  zone.querySelectorAll('[data-rang]').forEach(c => { const x = c.getContext('2d'), or = c.dataset.rang === 'or', n = 7, s = document.createElement('canvas'), sx = s.getContext('2d'); for (let i = 0; i < n; i++) { const vive = or || i === 4, d = or ? [170, 230, 190, 290, 200, 240, 165][i] : vive ? 290 : 176; s.width = s.height = d; paint(sx, d, { shape: shapeOf({ id: (or ? 'or' : 'rive') + i * 7 }, 60), at: vive && !or ? 1 : or ? .3 + .1 * i : 0, open: vive ? .95 : .3, clock: i, colors: or ? SPECIES.loved : vive ? SPECIES.mine : terne, pale: vive ? '#eadfcd' : '#8a7a70', rest: vive ? .6 : .35, weight: 1.7, fine: 26 }); x.drawImage(s, (i + .5) / n * c.width - d / 2, c.height / 2 - d / 2); } });
}
