// ─── Der Spielkern ───────────────────────────────────────────────────────────
// Eine Welt ist reine Datenhaltung, schritt(w, bits) rechnet sie 1/50 s weiter.
// Kein Zufall von außen, kein Bild, kein Ton: gleiche Eingaben, gleiches Ergebnis.
// Darauf bauen Lösungsbot, Tests und Vorführmodus.

const BODEN = 192;
const PHYS = { g: 0.21, sprung: 6.5, lauf: 2.15, gleiten: 0.8, fall: 4.3, sturz: 6 };
const STAPEL_MAX = 8;                 // danach: Stack Overflow, bitte erst schließen
const ENERGIE_MAX = 12;               // Summe der Tiefen bis zum nächsten //
const KOMMENTAR_DAUER = 330;          // so lange sind alle Gegner auskommentiert
const HETZE_NACH = [75 * HZ, 120 * HZ];

// Sinus als Tabelle, damit jeder Browser exakt gleich rechnet. a in ganzen Umdrehungen.
const SINUS = Array.from({ length: 1024 }, (_, i) => Math.round(Math.sin((i / 1024) * 2 * Math.PI) * 4096) / 4096);
const sn = (a) => SINUS[((Math.round(a * 1024) % 1024) + 1024) % 1024];
const cs = (a) => sn(a + 0.25);
const zufall = (w) => { w.saat = (Math.imul(w.saat, 1103515245) + 12345) >>> 0; return (w.saat >>> 8) / 16777216; };

function neueWelt(nr, opt = {}) {
  const b = BILDER[nr];
  const w = {
    nr, t: 0, saat: 1985 + nr * 64738, alt: 15, ev: [],
    o2: !!opt.o2, lisp: !!opt.lisp, affenzahn: !!opt.affenzahn,
    status: 'spiel', leben: opt.leben ?? 3, tot: 0, ruhe: 60, schutz: 0,
    ks: b.kl.map(() => 0),            // 0 hängt, 1 offen im Stapel, 2 erledigt
    stapel: [], kette: opt.kette || 0, energie: opt.energie || 0,
    fehler: 0, tiefste: 0, punkte: 0, geloescht: 0, tode: 0,
    kom: 0, komSerie: 0, dinge: [], bananeWar: false,
    pl: b.pl.map((p) => ({ x: p.x0, y: p.y0, py: p.y0, dx: 0, t: 0, weg: 0 })),
    p: null, g: [],
  };
  aufstellen(w);
  return w;
}
function aufstellen(w) {
  const b = BILDER[w.nr];
  w.p = { x: b.start.x, y: b.start.y, vx: 0, vy: 0, boden: -1, blick: 1, kante: 0, puffer: 0, hoch: 0, gleitet: 0, still: 0 };
  w.g = b.gegner.map(([art, ...a]) => GEGNER[art].neu(w, ...a));
  w.ruhe = 60; w.kom = 0;
}
// Schnelle Kopie für den Bot
const kopie = (w) => ({ ...w, ks: w.ks.slice(), stapel: w.stapel.slice(), ev: [], p: { ...w.p }, pl: w.pl.map((p) => ({ ...p })), dinge: w.dinge.map((d) => ({ ...d })), g: w.g.map((g) => (g.spur ? { ...g, spur: g.spur.slice() } : { ...g })) });

const klArt = (w, k) => (w.lisp ? 0 : k.a);
// Was darf man gerade anfassen? 'auf' öffnen · 'passt' schließt gültig · 'falsch' schließt in falscher Reihenfolge · '' gar nichts
function klZustand(w, i) {
  const k = BILDER[w.nr].kl[i];
  if (w.ks[i]) return 'weg';
  if (k.auf) return w.stapel.length < STAPEL_MAX ? 'auf' : '';
  const n = w.stapel.length, a = klArt(w, k), kl = BILDER[w.nr].kl;
  if (n && klArt(w, kl[w.stapel[n - 1]]) === a) return 'passt';
  return w.stapel.some((j) => klArt(w, kl[j]) === a) ? 'falsch' : '';
}

// ── Spieler ──
function spieler(w, e) {
  const p = w.p, druck = (e & 4) && !(w.alt & 4), los = !(e & 4) && (w.alt & 4), runter = (e & 8) && !(w.alt & 8);
  const z = (e & 2 ? 1 : 0) - (e & 1 ? 1 : 0), amBoden = p.boden > -2;
  const traege = amBoden ? 0.5 : 0.3;
  p.vx += clamp(z * PHYS.lauf - p.vx, -traege, traege);
  if (z) p.blick = z;
  p.still = e || !amBoden ? 0 : p.still + 1;
  p.gleitet = 0;

  if (amBoden && p.boden >= 0) {
    const pl = w.pl[p.boden], def = BILDER[w.nr].pl[p.boden];
    p.x += pl.dx; p.y = pl.y;
    if (def.art === 'rem' && !pl.t) { pl.t = 1; w.ev.push({ n: 'rem', x: p.x, y: p.y }); }
    if (pl.weg || p.x + 4 < pl.x || p.x - 4 > pl.x + def.w) { p.boden = -2; p.kante = 5; }
    else if (runter) {
      if (def.art === 'goto') {
        const zi = w.pl[def.z], zd = BILDER[w.nr].pl[def.z];
        w.ev.push({ n: 'goto', x: p.x, y: p.y });
        p.x = zi.x + zd.w / 2; p.y = zi.y; p.vx = 0; p.boden = def.z; w.schutz = Math.max(w.schutz, 25);
        w.ev.push({ n: 'goto2', x: p.x, y: p.y });
      } else { p.boden = -2; p.y += 2; p.vy = 1; p.kante = 0; }
    }
  }
  if (druck) p.puffer = 6; else if (p.puffer) p.puffer--;
  const springe = () => { p.vy = -PHYS.sprung; p.boden = -2; p.hoch = 1; p.puffer = 0; p.kante = 0; w.ev.push({ n: 'sprung', x: p.x, y: p.y }); };
  if (p.boden > -2) { if (p.puffer) springe(); }
  else if (druck && p.kante) springe();
  else if (druck) {
    // Kurz vor der Landung ist ein Druck als nächster Sprung gemeint, sonst als Bremse
    let nah = BODEN - p.y < 14;
    for (let i = 0; i < w.pl.length; i++) { const q = w.pl[i]; if (!q.weg && p.x + 4 > q.x && p.x - 4 < q.x + BILDER[w.nr].pl[i].w && q.y - p.y >= 0 && q.y - p.y < 14) nah = true; }
    if (!(nah && p.vy > 0)) { p.vy = 0; p.hoch = 0; p.puffer = 0; w.ev.push({ n: 'bremse', x: p.x, y: p.y }); }
  }
  if (p.kante) p.kante--;

  p.x = clamp(p.x + p.vx, 7, IW - 7);
  if (p.boden > -2) return;
  if (los && p.hoch) { if (p.vy < 0) p.vy *= 0.45; p.hoch = 0; }
  const vorher = p.y;
  p.vy += PHYS.g;
  if (e & 8) p.vy = Math.min(p.vy + 0.35, PHYS.sturz);
  else if (p.vy > 0 && (e & 4)) { p.gleitet = 1; p.vy = p.vy > PHYS.gleiten ? Math.max(PHYS.gleiten, p.vy - 0.6) : p.vy; }
  else p.vy = Math.min(p.vy, PHYS.fall);
  p.y += p.vy;
  if (p.y < 15) { p.y = 15; p.vy = 0; p.hoch = 0; }
  if (p.vy < 0) return;
  let ziel = -2, zy = 1e9;
  for (let i = 0; i < w.pl.length; i++) {
    const q = w.pl[i];
    if (!q.weg && vorher <= Math.max(q.y, q.py) + 0.01 && p.y >= q.y && q.y < zy && p.x + 4 > q.x && p.x - 4 < q.x + BILDER[w.nr].pl[i].w) { ziel = i; zy = q.y; }
  }
  if (ziel < 0 && p.y >= BODEN) { ziel = -1; zy = BODEN; }
  if (ziel > -2) { if (p.vy > 2) w.ev.push({ n: 'landen', x: p.x, y: zy }); p.y = zy; p.vy = 0; p.boden = ziel; p.hoch = 0; }
}

function plattformen(w) {
  const def = BILDER[w.nr].pl;
  for (let i = 0; i < def.length; i++) {
    const d = def[i], q = w.pl[i]; q.py = q.y;
    if (d.art === 'scroll') { const s = sn(w.t / d.z.p), x = d.x0 + (d.z.a || 0) * s; q.dx = x - q.x; q.x = x; q.y = d.y0 + (d.z.b || 0) * s; }
    if (d.art === 'rem') {
      if (q.weg) { if (--q.weg === 0) q.t = 0; }
      else if (q.t && ++q.t > 45) { q.weg = 140; w.ev.push({ n: 'weg', x: q.x + d.w / 2, y: q.y, w: d.w }); }
    }
  }
}

// ── Klammern ──
function klammern(w) {
  const p = w.p, kl = BILDER[w.nr].kl;
  for (let i = 0; i < kl.length; i++) {
    const k = kl[i];
    if (w.ks[i] || Math.abs(k.x - p.x) > 12 || Math.abs(k.y - (p.y - 8)) > 13) continue;
    const z = klZustand(w, i);
    if (!z) continue;
    const pos = { x: k.x, y: k.y, a: k.a, auf: k.auf };
    if (z === 'auf') {
      w.ks[i] = 1; w.stapel.push(i); w.punkte += 10; w.tiefste = Math.max(w.tiefste, w.stapel.length);
      w.ev.push({ n: 'auf', tiefe: w.stapel.length, ...pos });
    } else if (z === 'passt') {
      const tiefe = w.stapel.length; w.ks[i] = 2; w.ks[w.stapel.pop()] = 2; w.kette++;
      const pkt = 100 * tiefe + 20 * Math.min(w.kette, 50); w.punkte += pkt;
      if (!w.kom) w.energie += tiefe;
      w.ev.push({ n: 'zu', tiefe, pkt, kette: w.kette, ...pos });
      if (tiefe >= 5 && !w.bananeWar) { w.bananeWar = true; ding(w, 'banane'); }
      if (w.energie >= ENERGIE_MAX && !w.dinge.some((d) => d.art === 'kom')) { w.energie -= ENERGIE_MAX; ding(w, 'kom'); }
    } else {
      let j = w.stapel.length - 1; while (klArt(w, kl[w.stapel[j]]) !== klArt(w, k)) j--;
      w.ks[i] = 2; w.ks[w.stapel[j]] = 2; w.stapel.splice(j, 1); w.fehler++; w.kette = 0; w.punkte += 25;
      w.ev.push({ n: 'falsch', pkt: 25, ...pos });
    }
  }
  if (w.ks.every((s) => s === 2)) { w.status = 'fertig'; w.ev.push({ n: 'fertig', x: p.x, y: p.y }); }
}
// Ein Ding erscheint auf einer Codezeile, möglichst weit weg vom Affen
function ding(w, art) {
  let best = null, bd = -1;
  BILDER[w.nr].pl.forEach((d, i) => { if (d.art !== 'fest') return; const x = d.x0 + d.w / 2, y = d.y0 - 9, a = Math.abs(x - w.p.x) + Math.abs(y - w.p.y) + zufall(w) * 60; if (a > bd) { bd = a; best = { art, x, y, t: 0 }; } });
  if (best) { w.dinge.push(best); w.ev.push({ n: 'erscheint', ...best }); }
}
function dinge(w) {
  const p = w.p;
  w.dinge = w.dinge.filter((d) => {
    if (++d.t > 900) return false;
    if (Math.abs(d.x - p.x) > 13 || Math.abs(d.y - (p.y - 8)) > 14) return true;
    if (d.art === 'kom') { w.kom = KOMMENTAR_DAUER; w.komSerie = 0; w.ev.push({ n: 'kommentar', x: d.x, y: d.y }); }
    else { w.punkte += 500; w.ev.push({ n: 'banane', pkt: 500, x: d.x, y: d.y }); }
    return false;
  });
}

// ── Gegner ──
// neu() stellt auf, zug() bewegt, trifft() prüft. weg > 0: gelöscht, neu > 0: materialisiert sich gerade.
const nahe = (w, x, y, r) => { const dx = x - w.p.x, dy = (y - (w.p.y - 8)) * 0.95; return dx * dx + dy * dy < (r + 5) * (r + 5); };
const rund = (r) => (w, g) => nahe(w, g.x, g.y, r);
const GEGNER = {
  // Käfer: krabbelt einmal rund um seine Zeile, oben wie unten
  kaefer: {
    name: 'KÄFER', text: 'KRABBELT RINGS UM SEINE ZEILE.', r: 5,
    neu: (w, pl) => ({ art: 'kaefer', pl, s: BILDER[w.nr].pl[pl].w * 0.5, v: 0.62 + w.nr * 0.02, x: -99, y: -99, unten: 0 }),
    zug(w, g) {
      const q = w.pl[g.pl], b = BILDER[w.nr].pl[g.pl].w, um = 2 * b + 40;
      g.s = (g.s + g.v) % um; const s = g.s;
      if (s < b) { g.x = q.x + s; g.y = q.y - 5; g.unten = 0; }
      else if (s < b + 20) { g.x = q.x + b + 5; g.y = q.y - 5 + (s - b); g.unten = 1; }
      else if (s < 2 * b + 20) { g.x = q.x + b - (s - b - 20); g.y = q.y + 15; g.unten = 2; }
      else { g.x = q.x - 5; g.y = q.y + 15 - (s - 2 * b - 20); g.unten = 3; }
    },
  },
  // Endlosschleife: dreht ihre Runden, die Mitte wandert langsam
  kringel: {
    name: 'ENDLOSSCHLEIFE', text: 'DREHT SICH. FÜR IMMER.', r: 7,
    neu: (w, mx, my, r, v) => ({ art: 'kringel', mx, my, r, v, a: 0.25, vx: 0.22 * Math.sign(v), vy: 0.13, x: mx, y: my + r }),
    zug(w, g) {
      g.a += g.v * 0.0062; g.mx += g.vx; g.my += g.vy;
      if (g.mx < g.r + 10 || g.mx > IW - g.r - 10) { g.vx = -g.vx; g.mx = clamp(g.mx, g.r + 10, IW - g.r - 10); }
      if (g.my < g.r + 10 || g.my > 176 - g.r) { g.vy = -g.vy; g.my = clamp(g.my, g.r + 10, 176 - g.r); }
      g.x = g.mx + cs(g.a) * g.r; g.y = g.my + sn(g.a) * g.r;
    },
  },
  // Semikolon: fehlt immer. Bis es am Zeilenende auftaucht.
  semikolon: {
    name: 'SEMIKOLON', text: 'FEHLT IMMER. BIS ES AUFTAUCHT.', r: 6,
    neu: (w) => ({ art: 'semikolon', ph: 'fehlt', t: 40 + Math.floor(zufall(w) * 90), pl: 0, x: -99, y: -99, v: 0 }),
    zug(w, g) {
      const def = BILDER[w.nr].pl;
      if (--g.t <= 0) {
        if (g.ph === 'fehlt') {   // bevorzugt die Zeile, auf der gerade jemand steht
          let best = -1, bd = 1e9;
          def.forEach((d, i) => { const q = w.pl[i], ex = q.x + d.w - 4; if (d.w < 48 || q.weg || Math.abs(ex - w.p.x) < 46 || ex > IW - 6) return; const a = Math.abs(q.y - w.p.y) + zufall(w) * 70; if (a < bd) { bd = a; best = i; } });
          if (best < 0) { g.t = 20; return; }
          g.pl = best; g.ph = 'warnt'; g.t = 48; g.v = 0; w.ev.push({ n: 'warnt', x: w.pl[best].x + def[best].w, y: w.pl[best].y });
        } else if (g.ph === 'warnt') { g.ph = 'da'; g.t = Math.min(150, Math.round((def[g.pl].w - 10) / 0.9)); }
        else { g.ph = 'fehlt'; g.t = Math.max(60, 130 - w.nr * 4); g.x = -99; return; }
      }
      if (g.ph !== 'fehlt') { const q = w.pl[g.pl]; if (g.ph === 'da') g.v += 0.9; g.x = q.x + def[g.pl].w - 5 - g.v; g.y = q.y - 7; if (q.weg) g.t = 1; }
    },
    trifft: (w, g) => g.ph === 'da' && nahe(w, g.x, g.y, 5),
  },
  // Nullzeiger: zielt, fliegt stur geradeaus, bleibt im Rand stecken
  zeiger: {
    name: 'NULLZEIGER', text: 'ZIELT. FLIEGT. STECKT FEST.', r: 5,
    neu: (w, x, y) => ({ art: 'zeiger', ph: 'zielt', t: 90, x, y, dx: 0, dy: 1 }),
    zug(w, g) {
      if (g.ph === 'zielt') {
        if (g.t > 22) { const dx = w.p.x - g.x, dy = w.p.y - 8 - g.y, l = Math.sqrt(dx * dx + dy * dy) || 1; g.dx = dx / l; g.dy = dy / l; }
        if (--g.t <= 0) { g.ph = 'fliegt'; w.ev.push({ n: 'pfeil', x: g.x, y: g.y }); }
      } else if (g.ph === 'fliegt') {
        const v = 2.7 + w.nr * 0.05; g.x += g.dx * v; g.y += g.dy * v;
        if (g.x < 6 || g.x > IW - 6 || g.y < 6 || g.y > BODEN - 5) { g.x = clamp(g.x, 6, IW - 6); g.y = clamp(g.y, 6, BODEN - 5); g.ph = 'steckt'; g.t = 45; w.ev.push({ n: 'steckt', x: g.x, y: g.y }); }
      } else if (--g.t <= 0) { g.ph = 'zielt'; g.t = 75; }
    },
  },
  // Cursor: rückt bei jedem Blinken ein Feld näher
  cursor: {
    name: 'CURSOR', text: 'RÜCKT IM BLINKTAKT NÄHER.', r: 6,
    neu: (w, x, y) => ({ art: 'cursor', x, y, t: 0, an: 1 }),
    zug(w, g) {
      if (++g.t < 30 - Math.min(8, w.nr >> 1)) return;
      g.t = 0; g.an ^= 1; const dx = w.p.x - g.x, dy = w.p.y - 8 - g.y;
      if (Math.abs(dx) > Math.abs(dy)) g.x += 16 * Math.sign(dx); else if (dy) g.y += 16 * Math.sign(dy);
      w.ev.push({ n: 'tick', x: g.x, y: g.y });
    },
    trifft: (w, g) => Math.abs(g.x - w.p.x) < 9 && Math.abs(g.y - (w.p.y - 8)) < 12,
  },
  // Rekursion: prallt von den Wänden ab und ruft sich selbst auf, bis zur Abbruchbedingung
  rekursion: {
    name: 'REKURSION', text: 'TEILT SICH. SIEHE: REKURSION.', r: 9,
    neu: (w, x, y, st = 2, vx = -0.95, vy = 0.7, stamm = 1) => ({ art: 'rekursion', x, y, st, vx, vy, t: 0, stamm }),
    zug(w, g) {
      const r = 4 + g.st * 3; g.x += g.vx; g.y += g.vy;
      if (g.x < r || g.x > IW - r) { g.vx = -g.vx; g.x = clamp(g.x, r, IW - r); }
      if (g.y < r || g.y > BODEN - r) { g.vy = -g.vy; g.y = clamp(g.y, r, BODEN - r); }
      if (++g.t < 260) return;
      g.t = 0;
      if (g.st) { g.st--; w.g.push(GEGNER.rekursion.neu(w, g.x, g.y, g.st, -g.vx, g.vy * 0.9, 0)); w.ev.push({ n: 'teilt', x: g.x, y: g.y }); }
      else if (g.stamm) { g.st = 2; w.ev.push({ n: 'return', x: g.x, y: g.y }); } else g.raus = 1;
    },
    trifft: (w, g) => nahe(w, g.x, g.y, 3 + g.st * 3),
  },
  // Wettlaufsituation: zwei Threads. Auf gleicher Höhe schlägt der Blitz durch.
  wettlauf: {
    name: 'WETTLAUF', text: 'AUF GLEICHER HÖHE BLITZT ES.', r: 7,
    neu: (w, x, x2, pa, pb) => ({ art: 'wettlauf', x, x2, pa, pb, t: 0, y: 60, y2: 140, blitz: 0 }),
    zug(w, g) {
      g.t++; g.y = 100 + 80 * sn(g.t / g.pa); g.y2 = 100 - 80 * cs(g.t / g.pb);
      const d = Math.abs(g.y - g.y2), alt = g.blitz; g.blitz = d < 9 ? 2 : d < 34 ? 1 : 0;
      if (g.blitz === 2 && alt !== 2) w.ev.push({ n: 'blitz', x: (g.x + g.x2) / 2, y: g.y });
    },
    trifft: (w, g) => nahe(w, g.x, g.y, 6) || nahe(w, g.x2, g.y2, 6) || (g.blitz === 2 && w.p.x > g.x && w.p.x < g.x2 && Math.abs((g.y + g.y2) / 2 - (w.p.y - 8)) < 9),
  },
  // Spaghetticode: langer Faden ohne erkennbare Struktur
  spaghetti: {
    name: 'SPAGHETTICODE', text: 'LANG. KEINER TRAUT SICH RAN.', r: 7,
    neu: (w, x, y) => ({ art: 'spaghetti', x, y, a: 0.5, t: 0, spur: [] }),
    zug(w, g) {
      g.t++; const dx = w.p.x - g.x, dy = w.p.y - 8 - g.y, kreuz = cs(g.a) * dy - sn(g.a) * dx;
      g.a += Math.sign(kreuz) * 0.0016 + sn(g.t / 97) * 0.0055;
      g.x += cs(g.a) * 0.95; g.y += sn(g.a) * 0.95;
      if (g.x < 8 || g.x > IW - 8) { g.a = 0.5 - g.a; g.x = clamp(g.x, 8, IW - 8); }
      if (g.y < 8 || g.y > BODEN - 8) { g.a = -g.a; g.y = clamp(g.y, 8, BODEN - 8); }
      if (g.t % 6 === 0) { g.spur.unshift(g.x, g.y); if (g.spur.length > 24) g.spur.length = 24; }
    },
    trifft: (w, g) => { if (nahe(w, g.x, g.y, 6)) return true; for (let i = 0; i < g.spur.length; i += 2) if (nahe(w, g.spur[i], g.spur[i + 1], 3)) return true; return false; },
  },
  // OW-9000: ein ruhiges rotes Auge. Der Lichtstrahl wandert, macht Pausen und ist nie schuld.
  auge: {
    name: 'OW-9000', text: 'SIEHT ALLES. IST NIE SCHULD.', r: 20,
    neu: (w, x, y) => ({ art: 'auge', x, y, a: 0.25, t: 0, an: 0 }),
    zug(w, g) {
      g.a += 0.0011; const t = (g.t = (g.t + 1) % 190), alt = g.an; g.an = t < 80 ? 0 : t < 112 ? 1 : 2;
      if (g.an === 2 && alt !== 2) w.ev.push({ n: 'strahl', x: g.x, y: g.y });
    },
    trifft(w, g) {
      if (nahe(w, g.x, g.y, 17)) return true; if (g.an !== 2) return false;
      const dx = w.p.x - g.x, dy = w.p.y - 8 - g.y, l = dx * cs(g.a) + dy * sn(g.a), q = Math.abs(-dx * sn(g.a) + dy * cs(g.a)); return l > 0 && q < 6;
    },
    fest: true,   // lässt sich nicht löschen, nur auskommentieren
  },
};
function gegner(w) {
  if (w.ruhe > 0) { w.ruhe--; return; }
  const lahm = w.kom > 0;
  for (const g of w.g.slice()) {
    if (g.weg > 0) { if (!lahm && --g.weg === 0) g.neu = 50; continue; }
    const def = GEGNER[g.art];
    if (!lahm || w.t % 3 === 0) { def.zug(w, g); if (w.o2 && w.t % 3 === 0 && !lahm) def.zug(w, g); }
    if (g.neu > 0) { g.neu--; continue; }
    if (w.schutz || w.status !== 'spiel') continue;
    if (!(def.trifft ? def.trifft(w, g) : rund(def.r)(w, g))) continue;
    if (lahm) {
      if (def.fest) continue;
      const pkt = 300 * ++w.komSerie; w.punkte += pkt; w.geloescht++; g.weg = 200;
      if (g.art === 'rekursion' && !g.stamm) g.raus = 1;
      w.ev.push({ n: 'loesch', pkt, x: w.p.x, y: w.p.y - 12, art: g.art });
    } else { sterben(w, g.art); return; }
  }
  if (w.g.some((g) => g.raus)) w.g = w.g.filter((g) => !g.raus);
}
function sterben(w, art) {
  w.status = 'tot'; w.tot = 85; w.tode++; w.kette = 0; w.p.vy = -3.4; w.ev.push({ n: 'tot', x: w.p.x, y: w.p.y, art });
}

function schritt(w, e) {
  w.t++; w.ev.length = 0;
  if ((e & 3) === 3) e &= ~3;
  if (w.status === 'tot') {
    w.p.vy += 0.16; w.p.y += w.p.vy;
    if (--w.tot <= 0) {
      if (!w.affenzahn) w.leben--;
      if (w.leben <= 0) { w.status = 'vorbei'; return; }
      for (const i of w.stapel) w.ks[i] = 0;      // was offen war, hängt wieder da
      w.stapel.length = 0; w.dinge = w.dinge.filter((d) => d.art === 'banane'); w.status = 'spiel'; aufstellen(w); w.schutz = 90; w.alt = 15;
      w.ev.push({ n: 'nochmal', x: w.p.x, y: w.p.y });
    }
    return;
  }
  if (w.status !== 'spiel') return;
  if (w.schutz) w.schutz--;
  if (w.kom && --w.kom === 0) w.ev.push({ n: 'kommentarEnde', x: w.p.x, y: w.p.y });
  plattformen(w); spieler(w, e); klammern(w); dinge(w); gegner(w);
  if (w.status === 'spiel' && HETZE_NACH.includes(w.t)) { w.g.push({ ...GEGNER.cursor.neu(w, w.p.x < 160 ? 312 : 8, 24), neu: 50 }); w.ev.push({ n: 'hetze', x: 160, y: 40 }); }
  w.alt = e;
}
// Rekorder: Eingaben als kurze Zeichenkette, "Länge+Bits", zum Beispiel 14c = 14 Schritte lang 12
const packen = (b) => { let s = ''; for (let i = 0; i < b.length;) { let j = i; while (j < b.length && b[j] === b[i]) j++; s += (j - i) + 'abcdefghijklmnop'[b[i]]; i = j; } return s; };
const auspacken = (s) => { const o = []; for (const [, n, c] of s.matchAll(/(\d+)([a-p])/g)) for (let i = 0; i < +n; i++) o.push(c.charCodeAt(0) - 97); return o; };
