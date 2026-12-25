// Der Lösungsbot. Er schummelt nicht: Er drückt dieselben vier Tasten wie ein Mensch,
// darf aber wie ein Schachprogramm ein Stück vorausrechnen.
//   weg = 'flach': aufmachen, zumachen, nächste Klammer
//   weg = 'tief':  erst schachteln (bis Tiefe n), dann von innen nach außen schließen
const RICHTUNG = [0, 1, 2], ART = ['', 'sprung', 'bremse', 'runter'];
const MAKROS = []; for (const r of RICHTUNG) for (const a of ART) MAKROS.push([r, a]);
const bit = ([r, a], i) => r | (a === 'sprung' ? 4 : a === 'bremse' ? (i === 0 ? 0 : 4) : a === 'runter' ? (i === 0 ? 0 : 8) : 0);

export function loese(g, nr, { weg = 'flach', tiefe = 4, max = 74 * 50, leben = 1, opt = {}, patzer = 0, warten = 0, zufall = Math.random } = {}) {
  const { BILDER, schritt, kopie, neueWelt, klZustand } = g, kl = BILDER[nr].kl;
  const w = neueWelt(nr, { leben, ...opt }), spur = [], gesperrt = new Map();
  let ziel = -1, seit = 0, schliessen = false;
  for (let i = 0; i < warten; i++) { spur.push(0); schritt(w, 0); }   // andere Startzeit, andere Lage der Gegner
  const waehle = () => {
    const z = kl.map((_, i) => klZustand(w, i)), off = [], zu = [];
    z.forEach((s, i) => { if ((gesperrt.get(i) || 0) > w.t) return; if (s === 'auf') off.push(i); if (s === 'passt') zu.push(i); });
    if (weg === 'tief') { if (!w.stapel.length) schliessen = false; if (w.stapel.length >= tiefe || !z.includes('auf')) schliessen = true; } else schliessen = w.stapel.length > 0;
    const liste = schliessen ? (zu.length ? zu : off) : off.length ? off : zu;
    const ab = (i) => Math.abs(kl[i].x - w.p.x) + 1.3 * Math.abs(kl[i].y - w.p.y + 8);
    return liste.sort((a, b) => ab(a) - ab(b))[0] ?? -1;
  };
  const wert = (v, f0, i) => {
    if (v.status === 'tot' || v.status === 'vorbei') return -1e6 + v.t;
    const d = v.ks[i] ? 0 : Math.abs(kl[i].x - v.p.x) + 1.25 * Math.abs(kl[i].y - v.p.y + 8);
    let s = -d - (v.fehler - f0) * 5000 + (v.ks[i] ? 400 : 0);
    if (v.status === 'fertig') s += 900;
    if (v.kom) s += v.punkte * 0.02;
    return s;
  };
  while (w.t < max && w.status === 'spiel') {
    if (ziel < 0 || w.ks[ziel] || !['auf', 'passt'].includes(klZustand(w, ziel)) || seit > 400) { if (seit > 400) gesperrt.set(ziel, w.t + 300); ziel = waehle(); seit = 0; }
    let plan = null, best = -1e9;
    if (ziel < 0) plan = [0, ''];
    else {
      let front = MAKROS.map((m) => ({ v: w, m: [m] }));
      for (let stufe = 0; stufe < 4; stufe++) {
        const neu = [];
        for (const { v, m } of front) {
          const u = kopie(v), q = m[m.length - 1]; let frueh = 0;
          for (let i = 0; i < 13 && u.status === 'spiel'; i++) { schritt(u, bit(q, i)); if (u.ks[ziel] && !frueh) frueh = u.t; }
          const s = wert(u, w.fehler, ziel) - (frueh ? (frueh - w.t) * 4 : 0);
          neu.push({ v: u, m, s });
        }
        neu.sort((a, b) => b.s - a.s);
        if (neu[0].s > best || stufe === 0) { best = neu[0].s; plan = neu[0].m[0]; }
        const gut = []; const ges = new Set();
        for (const k of neu) { if (k.v.status === 'tot' || k.v.status === 'vorbei') continue; const s = `${k.v.p.x >> 3},${k.v.p.y >> 3},${k.v.p.vy > 0}`; if (!ges.has(s)) { ges.add(s); gut.push(k); } if (gut.length >= 9) break; }
        if (gut.length && best <= -9e5) plan = gut[0].m[0];
        front = gut.flatMap(({ v, m }) => MAKROS.map((x) => ({ v, m: [...m, x] })));
        if (neu[0].v.ks[ziel] && neu[0].s > 0) break;
        if (!front.length) break;
      }
    }
    const lang = patzer && zufall() < patzer ? 13 + Math.floor(zufall() * 14) : 7;
    for (let i = 0; i < lang && w.status === 'spiel'; i++) { const e = bit(plan, i); spur.push(e); schritt(w, e); if (ziel >= 0 && w.ks[ziel] && !patzer) break; }
    seit += lang;
  }
  return { w, spur, ok: w.status === 'fertig', sek: w.t / 50 };
}
