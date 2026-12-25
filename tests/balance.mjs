// Wie schwer ist welcher Bildschirm? Ein absichtlich schusseliger Bot spielt jeden mehrmals.
// Er drückt oft zu lang und sieht die Folgen zu spät. Die Zahlen vergleichen Bildschirme, sie sagen nichts über Menschen voraus.
import { lade } from './lade.mjs';
import { loese } from './bot.mjs';
import { verteile, istHaupt } from '../tools/parallel.mjs';
let g = null; const LAEUFE = 8, BLOECKE = 3;   // 24 Läufe je Bildschirm, in Blöcken auf die Kerne verteilt
export function arbeite({ nr, block }) {
  g ??= lade(); let s = 1000 + nr + block * 7919; const zufall = () => (s = (s * 48271) % 2147483647) / 2147483647; let tode = 0, zeit = 0, ok = 0, fehler = 0;
  for (let i = 0; i < LAEUFE; i++) { const { w } = loese(g, nr, { weg: i & 1 ? 'tief' : 'flach', tiefe: 4, leben: 99, max: 9000, patzer: 0.55, zufall }); tode += w.tode; fehler += w.fehler; if (w.status === 'fertig') { ok++; zeit += w.t / 50; } }
  return { nr, tode, zeit, ok, fehler, name: g.BILDER[nr].name };
}
if (istHaupt(import.meta.url)) {
  const r = await verteile(import.meta.url, Array.from({ length: 16 * BLOECKE }, (_, i) => ({ nr: 15 - (i % 16), block: (i / 16) | 0 })));
  const n = LAEUFE * BLOECKE, summe = Array.from({ length: 16 }, (_, nr) => { const t = r.filter((e) => e.nr === nr), s = (k) => t.reduce((a, e) => a + e[k], 0); return { nr, name: t[0].name, tode: s('tode') / n, fehler: s('fehler') / n, zeit: s('zeit') / Math.max(1, s('ok')) }; });
  for (const e of summe) console.log(`${String(e.nr).padStart(2)} ${e.name.padEnd(16)} ${e.tode.toFixed(2).padStart(5)} Tode  ${e.zeit.toFixed(0).padStart(3)} s  ${e.fehler.toFixed(1)} Warnungen  ${'█'.repeat(Math.round(e.tode * 8))}`);
}
