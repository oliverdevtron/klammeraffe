// Löst jeden Bildschirm auf zwei Wegen (flach und tief) plus einmal mit -O2 und schreibt die Tastendrücke
// nach tests/loesungen.json. Nötig nach jeder Änderung an Leveln, Physik oder Gegnern.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { lade } from '../tests/lade.mjs';
import { loese } from '../tests/bot.mjs';
import { verteile, istHaupt } from './parallel.mjs';
let g = null;
export function arbeite({ nr, weg, o2 }) {
  g ??= lade(); let best = null;
  for (const tiefe of weg === 'tief' ? [5, 6, 4, 7, 3] : [0, 25, 50, 75, 100]) {
    const { w, spur, ok } = loese(g, nr, weg === 'tief' ? { weg, tiefe, opt: { o2 } } : { weg, warten: tiefe, opt: { o2 } });
    const e = { nr, weg, o2: !!o2, ok, sek: +(w.t / 50).toFixed(1), fehler: w.fehler, tiefste: w.tiefste, punkte: w.punkte, s: g.packen(spur) };
    if (ok && (!best || !best.ok || e.fehler < best.fehler)) best = e; best ??= e;
    if (best.ok && best.fehler === 0) break;
  }
  return best;
}
if (istHaupt(import.meta.url)) {
  const auf = []; for (let nr = 0; nr < 16; nr++) auf.push({ nr, weg: 'flach' }, { nr, weg: 'tief' }, { nr, weg: 'tief', o2: true });
  const r = await verteile(import.meta.url, auf);
  for (const e of r) console.log(`${String(e.nr).padStart(2)} ${(e.weg + (e.o2 ? ' -O2' : '')).padEnd(9)} ${e.ok ? 'gelöst' : 'OFFEN '} ${String(e.sek).padStart(5)} s  Tiefe ${e.tiefste}  Warnungen ${e.fehler}  ${e.punkte} Punkte`);
  const hier = (p) => fileURLToPath(new URL(p, import.meta.url));
  writeFileSync(hier('../tests/loesungen.json'), JSON.stringify(r, null, 1) + '\n');
  const demo = [0, 5, 9].map((nr) => { const e = r.find((q) => q.nr === nr && q.weg === 'tief' && !q.o2); return `  { nr: ${nr}, s: '${e.s}' },`; });
  writeFileSync(hier('../src/75-demo.js'), `// Von tools/loesen.mjs erzeugt: Tastendrücke für die Vorführung. Nicht von Hand ändern.\nconst DEMO = [\n${demo.join('\n')}\n];\n`);
  if (r.some((e) => !e.ok)) process.exitCode = 1;
}
