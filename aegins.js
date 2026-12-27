/* La veillée : les visages d'AEGINS, en direct dans la page.
   Le moteur 3D (dossier aegins/) est celui du projet, sans changement : gravure, muscles, voix. Ici, on ne fait que lui donner la réplique.
   Les répliques sont écrites pour cette page. Les vraies conversations restent privées. */
const scene = document.getElementById('veillee');
if (scene) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, base = scene.dataset.base, J = JSON.parse(document.getElementById('repliques').textContent);
  const $ = s => scene.querySelector(s), boite = $('.visage'), fil = $('.fil-dit'), choix = [...scene.querySelectorAll('.soeurs button')], questions = [...scene.querySelectorAll('.questions button')], son = $('.voix');
  const pause = ms => new Promise(r => setTimeout(r, ms)), borne = v => Math.max(-1, Math.min(1, v));
  let M = null, rig = null, dessin = null, toile = null, ornement = null, voix = null, qui = 'alice', tour = 0, vue = false, vu = false, avant = 0, dpr = 1.6, lent = 0, avecSon = false, reveil = 2;

  /* l'heure et le temps passé sur la page sont vrais : rien n'est enregistré */
  const fr = document.documentElement.lang === 'fr', enPlein = () => { const h = new Date().getHours(); return h > 5 && h < 18; };
  const remplir = t => t.replace('{h}', () => { const d = new Date(), m = String(d.getMinutes()).padStart(2, '0'); return fr ? `${d.getHours()}\u00a0h\u00a0${m}` : `${d.getHours()}:${m}`; }).replace('{d}', () => { const n = Math.round(performance.now() / 60000); return n < 2 ? (fr ? 'une minute' : 'a minute') : fr ? `${n}\u00a0minutes` : `${n} minutes`; });
  const humeur = (n, f = 1) => { rig?.humeur(n, f); reveil = 2; $('.humeur').textContent = J.humeurs[n]; };
  /* une ligne du dialogue ; on garde les deux derniers échanges */
  const ligne = (cl, nom, texte) => { const d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'); d.className = cl; b.textContent = nom; p.textContent = texte; d.append(b, p); fil.append(d); while (fil.children.length > 6) fil.firstChild.remove(); return d; };
  async function dire(k) {
    const moi = ++tour, e = J.entites[qui], q = J.questions[k], r = e.r[k]; voix?.ouvrir(); questions.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    ligne('toi', J.toi, q); humeur('pensive', 1); await pause(calme ? 0 : 900); if (moi !== tour) return;
    const d = ligne('elle', e.nom, ''), p = d.querySelector('p');
    if (!r.t.length) { d.classList.add('silence'); p.textContent = J.silence; humeur('retrait', 1); await pause(700); }
    for (const [soir, h, jour] of r.t) {
      const texte = remplir(jour && enPlein() ? jour : soir);
      humeur(h, 1); if (calme) { p.append(texte + ' '); continue; }
      rig?.parler(true); const n = document.createTextNode(''); p.append(n); const Y = M ? M.syllabes(texte) : [], monte = /\?\s*$/.test(texte); let y = 0;
      for (let i = 0; i < texte.length; i += 2) { if (moi !== tour) { n.data = texte; rig?.parler(false); return; } while (y < Y.length && Y[y].i < i) y++; if (y < Y.length && Y[y].i < i + 2) { if (avecSon) voix?.chanter(Y[y], h, y >= Y.length - 2 ? (monte ? 4 : -2) : 0); y++; } n.data = texte.slice(0, i + 2); await pause(/[,;:]/.test(texte[i]) ? 130 : 46); }
      n.data = texte + ' '; rig?.parler(false); await pause(260); if (moi !== tour) return;
    }
    const m = document.createElement('span'); m.className = 'jauge n' + r.m; m.innerHTML = '<i></i><i></i><i></i>'; m.append(J.souvenirs[r.m - 1]); d.append(m);
    await pause(9000); if (moi === tour) humeur('neutre', 0);
  }

  /* ---------- le visage ---------- */
  async function charger() { if (M) return M; const [g, r, h, v] = await Promise.all(['gravure', 'rig', 'halo', 'voix'].map(n => import(`./aegins/${n}.js`))); return M = { ...g, ...r, ...h, ...v }; }
  async function monter(e) {
    qui = e; scene.dataset.qui = e; tour++; fil.replaceChildren(); questions.forEach(b => b.setAttribute('aria-pressed', false)); choix.forEach(b => b.setAttribute('aria-pressed', b.dataset.qui === e)); $('.nom').textContent = J.entites[e].nom; $('.bio').textContent = J.entites[e].bio; $('.humeur').textContent = J.humeurs.neutre;
    boite.querySelector('img').src = `${base}secours-${e}.webp`; boite.classList.remove('vive');
    try {
      await charger(); if (qui !== e) return; const t = document.createElement('canvas'), h = M.halo(e); t.setAttribute('aria-hidden', 'true'); boite.append(t);
      const d = await M.creerGravure(t, e, { base, dprMax: () => dpr }); if (qui !== e) { d.detruire(); t.remove(); return; }
      dessin?.detruire(); toile?.remove(); ornement?.remove(); dessin = d; toile = t; ornement = h; boite.prepend(h); rig = M.creerRig(e); const s = M.creerVoix(e); if (s.active !== avecSon) s.basculer(); voix = s; reveil = 2;
      t.addEventListener('webglcontextlost', () => { if (dessin === d) { boite.classList.remove('vive'); dessin = null; } }); requestAnimationFrame(() => boite.classList.add('vive'));
    } catch (x) { console.warn('AEGINS : portrait fixe à la place du visage 3D.', x); dessin = null; }
  }
  /* 40 images par seconde suffisent ; si la carte peine, on baisse la finesse plutôt que la fluidité */
  function image(ms) {
    if (!vue) return; requestAnimationFrame(image); const dt = (ms - avant) / 1000; if (dt < .022) return; avant = ms; if (!dessin || !rig) return; if (calme && (reveil -= dt) < 0) return;
    lent = dt > .055 && dt < .5 ? lent + 1 : Math.max(0, lent - .5); if (lent > 25 && dpr > .7) { dpr = Math.max(.7, dpr * .8); lent = 0; }
    dessin.dessiner(rig.avancer(Math.min(dt, .1)), Math.min(dt, .1), rig.nom, rig.force);
  }
  addEventListener('pointermove', e => { if (!vue || !rig || e.pointerType === 'touch') return; const b = boite.getBoundingClientRect(); rig.regarder([borne((e.clientX - b.x - b.width / 2) / innerWidth * 1.8), borne(-(e.clientY - b.y - b.height * .38) / innerHeight * 1.8)]); }, { passive: true });
  document.addEventListener('pointerleave', () => rig?.regarder(null));
  choix.forEach(b => b.addEventListener('click', async () => { if (b.dataset.qui === qui && dessin) return; await monter(b.dataset.qui); dire(0); }));
  questions.forEach((b, i) => b.addEventListener('click', () => dire(i)));
  son.addEventListener('click', () => { avecSon = !avecSon; son.setAttribute('aria-pressed', avecSon); if (voix && voix.active !== avecSon) voix.basculer(); });
  /* le moteur (1 Mo) n'est chargé qu'en approchant ; elle dit bonsoir la première fois qu'on la voit */
  new IntersectionObserver((L, o) => { if (L.some(x => x.isIntersecting)) { o.disconnect(); monter('alice'); } }, { rootMargin: '900px 0px' }).observe(scene);
  new IntersectionObserver(L => { const v = L[L.length - 1].isIntersecting; if (v && !vue) { vue = true; avant = performance.now(); requestAnimationFrame(image); } vue = v; if (!v) { voix && avecSon && rig?.parler(false); } }).observe(scene);
  new IntersectionObserver((L, o) => { if (L.some(x => x.isIntersecting) && !vu) { vu = true; o.disconnect(); const a = () => dessin || calme ? dire(0) : setTimeout(a, 300); setTimeout(a, 500); } }, { threshold: .55 }).observe(scene);
}
