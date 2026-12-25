// Rendert Szenen ohne Browser direkt aus dem Bildspeicher als PNG.
// node tools/bilder.mjs           → Bilder für die README nach assets/
// node tools/bilder.mjs bogen DIR → Kontaktbögen zum Durchsehen
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { lade } from '../tests/lade.mjs';
import { loese } from '../tests/bot.mjs';
import { png, gross, bogen, W, H } from './png.mjs';
const g = lade({ datum: '2026-10-07T20:15:00' });
const knips = (name, arg, n, vor) => { g.los(name, arg); if (vor) vor(g.szene()); for (let i = 0; i < n; i++) g.tick(); g.szene().male(); return g.fb.slice(); };
// Ein Bildschirm mitten im Spiel: der Bot spielt, bis wann(w) gilt
const spiel = (nr, wann, opt = { weg: 'tief', tiefe: 5 }) => {
  const { spur } = loese(g, nr, opt); Object.assign(g.S, { score: 1280 * nr, bild: nr, leben: 3, kette: nr * 3, energie: 5, bananen: nr % 3 }); g.los('spiel'); const s = g.szene(), w = s.w;
  for (const e of spur) { for (const [k, b] of [['l', 1], ['r', 2], ['F', 4], ['d', 8]]) g.E.halten[k] = e & b; g.tick(); if (w.status !== 'spiel' || (w.t > 90 && wann(w))) break; }
  g.E.halten = {}; s.male(); return g.fb.slice();
};
const tief = (n) => (w) => w.stapel.length >= n && w.p.boden < -1 && w.g.every((q) => q.ph !== 'fehlt');
if (process.argv[2] === 'bogen') {
  const dir = process.argv[3]; mkdirSync(dir, { recursive: true });
  const ab = (n, b, sp = 2) => { const [o, w, h] = bogen(b, sp); writeFileSync(join(dir, n + '.png'), png(w * 2, h * 2, gross(o, w, h, 2), g.PAL)); };
  ab('s1', [knips('auf', 0, 40), knips('wahl', 0, 180), knips('wahl', 0, 740), knips('mailbox', 0, 700)]);
  ab('logo', [60, 130, 230, 340].map((n) => knips('logo', 0, n)));
  ab('s2', [knips('crack', 0, 120), knips('titel', 0, 60), knips('hilfe', 0, 20), knips('hilfe', 0, 20, (s) => { s.s = 1; })]);
  ab('s3', [knips('hilfe', 0, 20, (s) => { s.s = 2; }), knips('hilfe', 0, 20, (s) => { s.s = 3; }), knips('best', 2, 30), knips('chef', 'titel', 30)]);
  ab('s4', [knips('ende', 0, 440), knips('ende', 1, 520), knips('ende', 1, 940), knips('ende', 2, 300)]);
  ab('s5', [knips('ende', 3, 120), knips('vorbei', 4, 150, () => { g.S.score = 4711; }), knips('eintrag', 2, 20), (spiel(3, () => false), (() => { for (let i = 0; i < 160; i++) g.tick(); g.szene().male(); return g.fb.slice(); })())]);
  for (let k = 0; k < 4; k++) ab('b' + k, [0, 1, 2, 3].map((i) => spiel(k * 4 + i, tief(3))));
} else {
  const aus = (n, b, k = 2) => writeFileSync(new URL(`../assets/${n}.png`, import.meta.url), png(W * k, H * k, gross(b, W, H, k), g.PAL));
  aus('titel', knips('titel', 0, 60)); aus('intro', knips('wahl', 0, 640)); aus('cracktro', knips('crack', 0, 120)); aus('hilfe', knips('hilfe', 0, 20)); aus('drucker', knips('ende', 1, 460));
  for (const [n, nr, t] of [['bild-listing', 1, 3], ['bild-leitung', 5, 3], ['bild-stapel', 9, 4], ['bild-halde', 10, 3], ['bild-kern', 15, 3]]) aus(n, spiel(nr, tief(t)));
}
