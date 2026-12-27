// Le dessin du lycoris, partagé par la grande fleur et celles du jardin.
// Copié du dépôt Kaion (src/features/player/dessin.js), sans changement ; seule cette ligne remplace son import.
const levels = (peaks) => (peaks ? Uint8Array.from(atob(peaks), (c) => c.charCodeAt(0)) : null);

const TAU = Math.PI * 2;
/** Rouge : les chansons de Keogo. Doré : celles des autres. */
export const SPECIES = {
  mine: { deep: '#a30f1d', mid: '#e4303c', tip: '#ff8a80', played: '#ff5a5f' },
  loved: { deep: '#a8690c', mid: '#e9a52a', tip: '#ffe09a', played: '#ffc34d' },
};
export const speciesOf = (t) => SPECIES[t?.kind === 'loved' ? 'loved' : 'mine'];

/** Relief de remplacement (YouTube, fichier illisible) : toujours le même pour un morceau donné. */
function invented(seed, count) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const [a, b, d] = [3 + ((h >>> 4) % 5), (h >>> 9) % 7, 7 + ((h >>> 14) % 9)];
  return Float32Array.from({ length: count }, (_, i) => {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const t = (i / count) * TAU;
    return 110 + 55 * Math.sin(t * a + b) + 34 * Math.sin(t * d) + ((h >>> 24) / 255) * 40;
  });
}
/** Longueur de chaque étamine, d'après le relief du morceau. */
export function shapeOf(track, count) {
  const data = levels(track.peaks) || invented(track.id, count);
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = Math.floor((i * data.length) / count);
    const b = Math.max(a + 1, Math.floor(((i + 1) * data.length) / count));
    let s = 0;
    for (let k = a; k < b; k++) s += data[k] || 0;
    out[i] = s / (b - a);
  }
  const max = Math.max(...out, 0.01);
  const min = Math.min(...out);
  return out.map((x) => 0.12 + 0.88 * ((x - min) / (max - min || 1)) ** 1.15);
}

/**
 * o : shape, at (0 à 1), open (0 à 1), clock (secondes), colors, pale (étamines à venir),
 *     bands (12 niveaux), bass, kick, fine (pas du tracé des pétales), rest (opacité des étamines à venir)
 */
export function paint(ctx, S, o) {
  const { shape, at = 0, open, clock = 0, colors, pale, bands, bass = 0, kick = 0, fine = 40, rest = 0.42 } = o;
  const u = S / 1000;
  const count = shape.length;
  ctx.clearRect(0, 0, S, S);
  ctx.save();
  ctx.translate(S / 2, S / 2);

  // Six pétales étroits, ondulés, qui s'enroulent vers l'arrière quand la fleur s'ouvre.
  for (let p = 0; p < 6; p++) {
    const voice = bands ? bands[3 + p] : 0;
    const a0 = (p / 6) * TAU + 0.3 + Math.sin(clock * 0.35 + p) * 0.022 + kick * 0.03 * (p % 2 ? 1 : -1);
    const reach = (250 + 192 * open + 26 * bass + 16 * kick + 14 * Math.sin(p * 2.3)) * u;
    const left = [];
    const right = [];
    const spine = [];
    const turn = 1.1 + 0.95 * open;
    for (let i = 0; i <= fine; i++) {
      const t = i / fine;
      // La nervure part droite puis tourne ; la pointe revient vers le cœur, et frémit avec la voix.
      const r = 190 * u + (reach - 190 * u) * (Math.sin(t * turn) / Math.sin(Math.min(Math.PI / 2, turn)));
      const a = a0 - open * (0.62 + 0.12 * voice) * t ** 1.7 + voice * 0.05 * t * t * Math.sin(clock * 11 + p * 1.9 - t * 5);
      const w = 33 * u * Math.sin(Math.PI * t ** 0.72) ** 0.8 + 1.5 * u;
      const ruffle = 1 + 0.2 * Math.sin(t * 34 + p * 1.7 + voice * 1.6);
      const [nx, ny, x, y] = [-Math.sin(a), Math.cos(a), Math.cos(a) * r, Math.sin(a) * r];
      spine.push([x, y]);
      left.push([x + nx * w * ruffle, y + ny * w * ruffle]);
      right.push([x - nx * w * (2 - ruffle), y - ny * w * (2 - ruffle)]);
    }
    const g = ctx.createRadialGradient(0, 0, 190 * u, 0, 0, reach);
    g.addColorStop(0, colors.deep);
    g.addColorStop(0.6, colors.mid);
    g.addColorStop(1, colors.tip);
    const line = (pts) => pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.globalAlpha = Math.min(1, 0.5 + 0.32 * open + 0.12 * bass);
    ctx.fillStyle = g;
    ctx.beginPath();
    line([...left, ...right.reverse()]);
    ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = colors.deep;
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    line(spine);
    ctx.stroke();
  }

  // Les étamines : une par tranche du morceau, dans le sens des aiguilles d'une montre.
  // Trois couronnes de fréquences se suivent autour du cœur, graves et aigus en miroir.
  const root = (232 + 9 * kick) * u;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const a = t * TAU - Math.PI / 2;
    const fold = ((t * 3) % 1) * 2;
    const pos = (fold > 1 ? 2 - fold : fold) * 11;
    const low = Math.floor(pos);
    const sound = bands ? bands[low] * (1 - pos + low) + bands[Math.min(11, low + 1)] * (pos - low) : 0;
    const near = bands ? Math.max(0, 1 - Math.abs(t - at) * 26) : 0;
    const h = (52 + 172 * shape[i]) * (0.42 + 0.58 * open) * (0.94 + 0.13 * near) * u + sound ** 1.4 * (62 + 34 * shape[i]) * u;
    const curl = (0.17 + 0.13 * shape[i]) * open + Math.sin(clock * 0.9 + i * 0.5) * 0.01 + sound * 0.022 * Math.sin(clock * 30 + i * 2.3);
    const played = t <= at;
    const [cx, cy, sx, sy] = [Math.cos(a), Math.sin(a), Math.cos(a + curl), Math.sin(a + curl)];
    const far = root + h;
    const tip = far > 420 * u ? 420 * u + (far - 420 * u) * 0.45 : far; // reste dans le cadre
    ctx.strokeStyle = played ? colors.played : pale;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.globalAlpha = played ? 1 : Math.min(0.95, rest + 0.42 * sound);
    ctx.lineWidth = ((played ? 4.2 : 3) + 1.4 * sound) * u * (o.weight || 1);
    ctx.beginPath();
    ctx.moveTo(cx * root, cy * root);
    ctx.quadraticCurveTo(cx * (root + (tip - root) * 0.72), cy * (root + (tip - root) * 0.72), sx * tip, sy * tip);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx * tip, sy * tip, ((played ? 9 : 6.4) + 4 * sound) * u * (o.weight || 1), (4 + 1.6 * sound) * u * (o.weight || 1), a + curl + 1.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
