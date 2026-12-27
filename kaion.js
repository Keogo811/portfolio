/* Kaion dans la page : trois chansons, jouées depuis le vrai site, et la fleur dessinée par son propre code (kaion/dessin.js).
   Ici, les étamines suivent le volume du morceau. Sur Kaion, elles suivent 12 bandes de fréquences. */
import { paint, shapeOf, SPECIES } from './kaion/dessin.js?v=9';
import CHANSONS from './kaion/chansons.js?v=9';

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
    if (n === nom) return; pause(); dire(false); nom = n; C = CHANSONS[n]; chargee = false; depart = 0; ouverture = calme ? .62 : .04; bandes.fill(0); etat.textContent = '';
    const b = choix.find(x => x.dataset.chanson === n), t = b.querySelector('b'); choix.forEach(x => x.setAttribute('aria-pressed', x === b));
    $('.k-titre').textContent = t.textContent; $('.k-titre').lang = t.lang || 'en'; $('.k-sous').textContent = b.dataset.sous; coeur.querySelector('img').src = b.querySelector('img').src; total.textContent = heure(C.duree); fleur.setAttribute('aria-valuemax', Math.round(C.duree)); ecrire();
  }
  son.addEventListener('loadedmetadata', () => { chargee = true; if (depart) son.currentTime = depart; });
  son.addEventListener('playing', () => { zone.classList.remove('attend'); dire(true); });
  son.addEventListener('pause', () => { if (chargee) depart = son.currentTime; dire(false); });
  son.addEventListener('ended', () => { depart = 0; son.currentTime = 0; dire(false); ecrire(); });
  son.addEventListener('timeupdate', ecrire); son.addEventListener('error', panne);
  addEventListener('kaion-silence', pause);
  coeur.addEventListener('click', () => joue || zone.classList.contains('attend') ? pause() : jouer());
  choix.forEach(b => b.addEventListener('click', () => { const meme = b.dataset.chanson === nom; if (meme && joue) return pause(); choisir(b.dataset.chanson); jouer(); if (innerWidth < 832) $('.k-encre').scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' }); }));

  /* la fleur est la barre de lecture : toucher la couronne, ou les flèches du clavier */
  fleur.addEventListener('click', e => { const r = fleur.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, d = Math.hypot(x, y); if (d < .2 || d > .5) return; aller(((Math.atan2(y, x) + Math.PI / 2 + TOUR) % TOUR) / TOUR * C.duree); if (!joue) jouer(); });
  fleur.addEventListener('keydown', e => { const p = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key]; if (p) aller(temps() + p); else if (e.key === 'Home') aller(0); else if (e.key === 'End') aller(C.duree); else return; e.preventDefault(); });

  /* ---------- le dessin ---------- */
  const g = toile.getContext('2d'), bandes = new Float32Array(BANDES); let ouverture = calme ? .62 : .04, horloge = 0, avant = 0, tourne = false, vue = false, lent = 0, coup = 0, repos = 0, ondes = [];
  /* le volume à l'instant t, étalé sur ce qui l'entoure (3 s) : un passage calme bouge aussi */
  function niveau(t) { const x = t * 8, i = Math.floor(x), v = C.niveaux, a = v[i] || 0, b = v[i + 1] || 0; let haut = 26, bas = 255; for (let k = i - 12; k <= i + 12; k++) { const w = v[k] || 0; if (w > haut) haut = w; if (w < bas) bas = w; } return borne((a + (b - a) * (x - i) - bas * .8) / (haut - bas * .8 || 1)) * (.45 + .55 * haut / 255); }
  function image(ms) {
    tourne = false; if (!vue) return; const dt = Math.min(.1, (ms - avant) / 1000); if (!joue && dt < .045 && ouverture > .6) { suivre(); return; } avant = ms; if (!calme) horloge += dt * (joue ? 1 : .8);
    ouverture += ((joue ? 1 : .62) - ouverture) * Math.min(1, dt * (ouverture < .55 ? 1.6 : 3)); const t = temps(); let graves = 0;
    if (!calme) { for (let b = 0; b < BANDES; b++) { const v = joue ? niveau(Math.max(0, t - b * .035)) : 0; bandes[b] += (v - bandes[b]) * Math.min(1, dt * (v > bandes[b] ? 32 : 9)); } graves = (bandes[0] + bandes[1] + bandes[2]) / 3; lent += (graves - lent) * Math.min(1, dt * 3.5); repos = Math.max(0, repos - dt); const m = graves - lent; if (joue && m > .16 && !repos) { coup = Math.max(coup, Math.min(1, m * 2.2)); repos = .24; if (ondes.length < 3) ondes.push({ r: 200, a: .5 * coup }); } coup *= Math.exp(-dt * 6); }
    const S = toile.width; paint(g, S, { shape: C.forme, at: t / C.duree, open: ouverture, clock: horloge, colors: SPECIES.mine, pale: '#eadfcd', ...(joue && !calme ? { bands: bandes, bass: graves, kick: coup } : {}) });
    if (ondes.length) { const u = S / 1000; g.save(); g.translate(S / 2, S / 2); g.strokeStyle = SPECIES.mine.tip; g.lineWidth = 2.4 * u; ondes = ondes.filter(o => { o.r += dt * 330; o.a *= Math.exp(-dt * 2.6); g.globalAlpha = o.a; g.beginPath(); g.arc(0, 0, o.r * u, 0, TOUR); g.stroke(); return o.r < 492 && o.a > .02; }); g.restore(); }
    coeur.style.setProperty('--bat', (1 + .05 * coup + .018 * graves).toFixed(4)); if (!calme || joue) suivre();
  }
  function suivre() { if (!tourne) { tourne = true; requestAnimationFrame(image); } }
  function reveiller() { if (vue) suivre(); }
  new ResizeObserver(([e]) => { const d = Math.min(devicePixelRatio || 1, 2); toile.width = toile.height = Math.round(e.contentRect.width * d); reveiller(); }).observe(fleur);
  new IntersectionObserver(L => { vue = L[L.length - 1].isIntersecting; if (vue) { avant = performance.now(); suivre(); } }).observe(fleur);
  choix.forEach(b => { const c = b.querySelector('canvas'); paint(c.getContext('2d'), c.width, { shape: CHANSONS[b.dataset.chanson].petite, open: .8, clock: 2, colors: SPECIES.mine, pale: '#2a1f1d', rest: .7, weight: 1.9, fine: 26 }); });
}
