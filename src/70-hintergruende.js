// ─── Hintergründe ────────────────────────────────────────────────────────────
// Einer pro Bildschirm. Gemalt wird in vollen Farben, dann macht nacht() daraus Kulisse,
// damit Codezeilen, Klammern und Gegner immer klar davor stehen.
const NACHTFARBE = [0, 11, 0, 6, 0, 11, 0, 9, 9, 0, 9, 0, 11, 11, 6, 11];
const DAEMMER = [0, 12, 2, 14, 4, 5, 6, 8, 9, 9, 2, 0, 11, 5, 6, 12];
function nacht(hell = 0) {   // hell 0–16: Anteil der gedämpften Originalfarbe im Bayer-Raster
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
    const i = (y + BY) * W + x + BX; fb[i] = BAYER[(y & 3) * 4 + (x & 3)] < hell ? DAEMMER[fb[i]] : NACHTFARBE[fb[i]];
  }
}
const kachel = (dx, dy, f) => { for (let y = 0; y < IH; y += dy) for (let x = 0; x < IW; x += dx) f(x, y, (x / dx) | 0, (y / dy) | 0); };
const kreis = (x, y, r, c) => { for (let i = 0; i < 400; i++) px(x + Math.cos(i / 63.66) * r, y + Math.sin(i / 63.66) * r, c); };
// Zufall mit festem Gedächtnis: Kulissen sollen jedes Mal gleich aussehen
const fest = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
function spule(x, y, r, c, d) { disc(x, y, r, c); disc(x, y, r - 3, SCHWARZ); disc(x, y, r * 0.55, d); disc(x, y, 7, SCHWARZ); for (let i = 0; i < 6; i++) { const a = i * 1.047; rect(x + Math.cos(a) * 9 - 1, y + Math.sin(a) * 9 - 1, 4, 4, WEISS); } }

const KULISSE = [
  () => {   // 0 Hallo Welt: Schreibtisch bei Nacht
    rect(0, 0, IW, IH, SCHWARZ); for (let x = 0; x < IW; x += 16) rect(x, 0, 1, 150, BLAU);
    rect(24, 18, 84, 74, BRAUN); rect(28, 22, 76, 66, BLAU); for (let i = 0; i < 22; i++) px(30 + fest(i) * 72, 24 + fest(i + 50) * 60, WEISS); disc(84, 40, 9, WEISS); disc(80, 38, 8, BLAU); rect(65, 22, 2, 66, BRAUN); rect(28, 54, 76, 2, BRAUN);
    rect(150, 60, 116, 88, HELLGRAU); rect(158, 68, 100, 70, SCHWARZ); verlauf(160, 70, 96, 66, [BLAU, HELLBLAU]); text('READY.', 166, 78, WEISS); rect(166, 90, 8, 8, WEISS); rect(190, 148, 40, 8, GRAU);
    rect(0, 156, IW, 8, ORANGE); rect(0, 164, IW, 36, BRAUN); rect(140, 160, 130, 10, HELLGRAU); for (let i = 0; i < 15; i++) rect(146 + i * 8, 162, 6, 3, BRAUN); rect(290, 100, 3, 56, GRAU); poly([[270, 104], [310, 104], [300, 80], [280, 80]], GELB);
  },
  () => {   // 1 Listing: aufgeschlagene Zeitschrift
    rect(0, 0, IW, IH, SCHWARZ); for (const s of [0, 1]) { const x = s ? 164 : 10; rect(x, 6, 146, 190, BRAUN); for (let i = 0; i < 25; i++) { const y = 26 + i * 6.6; if (s && i < 9) continue; for (const c of [0, 1]) for (let k = 0; k < 14; k++) if (fest(i * 31 + k + c * 99 + s * 7) > 0.25) rect(x + 8 + c * 70 + k * 4, y, 3, 3, HELLGRAU); } }
    rect(172, 14, 130, 62, BLAU); disc(200, 48, 18, GELB); poly([[230, 74], [262, 30], [296, 74]], ROT); rect(14, 10, 90, 10, ROT); text('LISTING', 18, 11, WEISS); for (let i = 0; i < 8; i++) { rect(156 + i, 0, 1, IH, i < 4 ? DUNKELGRAU : GRAU); }
  },
  (t = 0) => {   // 2 Datasette
    rect(0, 0, IW, IH, SCHWARZ); rect(12, 18, 296, 166, HELLGRAU); rect(16, 22, 288, 158, GRAU); rect(30, 30, 260, 26, WEISS); for (const y of [38, 46]) rect(38, y, 244, 1, BLAU); rect(30, 56, 260, 86, ORANGE); rect(30, 90, 260, 10, ROT);
    rect(100, 76, 120, 48, SCHWARZ); spule(80, 100, 34, BRAUN, DUNKELGRAU); spule(240, 100, 26, BRAUN, DUNKELGRAU); poly([[70, 180], [84, 150], [236, 150], [250, 180]], HELLGRAU); for (const x of [104, 160, 216]) disc(x, 166, 5, SCHWARZ);
  },
  () => {   // 3 Diskette
    rect(0, 0, IW, IH, BLAU); rect(66, 4, 188, 192, SCHWARZ); box(66, 4, 188, 192, GRAU); rect(246, 40, 8, 14, BLAU); rect(80, 10, 130, 34, WEISS); rect(80, 10, 130, 8, HELLROT); for (const y of [26, 34]) rect(86, y, 118, 1, GRAU);
    disc(160, 104, 40, DUNKELGRAU); for (let r = 22; r < 40; r += 4) kreis(160, 104, r, GRAU); disc(160, 104, 17, SCHWARZ); kreis(160, 104, 18, WEISS); disc(190, 86, 3, SCHWARZ); limb(160, 158, 160, 186, 7, 7, DUNKELGRAU); for (let i = 0; i < 9; i++) line(8 + i * 6, 0, 8 + i * 6, IH, i & 1 ? HELLBLAU : BLAU);
  },
  () => {   // 4 Akustikkoppler: Hörer in zwei Gummischalen
    rect(0, 0, IW, IH, BRAUN); for (let y = 0; y < IH; y += 9) rect(0, y, IW, 1, ORANGE); rect(18, 60, 284, 130, HELLGRAU); rect(18, 60, 284, 6, WEISS); rect(18, 180, 284, 10, GRAU);
    for (const x of [74, 246]) { disc(x, 130, 48, DUNKELGRAU); disc(x, 130, 40, SCHWARZ); for (let r = 26; r < 40; r += 5) kreis(x, 130, r, GRAU); disc(x, 130, 20, DUNKELGRAU); }
    limb(74, 58, 246, 58, 15, 15, GRAU); limb(74, 58, 74, 96, 26, 30, GRAU); limb(246, 58, 246, 96, 26, 30, GRAU); limb(80, 50, 240, 50, 3, 3, HELLGRAU); for (let i = 0; i < 4; i++) disc(136 + i * 16, 164, 3, [ROT, GELB, HELLGRUEN, ROT][i]);
  },
  () => {   // 5 Leitung: Masten am Abend, gelbe Zelle
    verlauf(0, 0, IW, 160, [BLAU, LILA, HELLROT, ORANGE]); poly([[0, 170], [60, 140], [130, 158], [210, 134], [320, 165], [320, 200], [0, 200]], SCHWARZ);
    const m = [[20, 30, 1.2], [118, 58, 0.95], [196, 78, 0.75], [252, 92, 0.6]]; m.forEach(([x, y, s]) => { rect(x - 3 * s, y, 6 * s, 190 - y, BRAUN); rect(x - 26 * s, y + 8, 52 * s, 4 * s, BRAUN); for (const q of [-22, -10, 10, 22]) rect(x + q * s, y + 4, 3 * s, 5, WEISS); });
    for (let i = 0; i < 3; i++) { const [x, y, s] = m[i], [a, b, r] = m[i + 1]; for (const q of [-22, -10, 10, 22]) for (let k = 0; k <= 60; k++) { const u = k / 60; px(x + q * s + (a + q * r - x - q * s) * u, y + (b - y) * u + 4 + Math.sin(u * Math.PI) * 16 * s, SCHWARZ); } }
    rect(276, 104, 34, 84, GELB); rect(280, 116, 26, 60, HELLGRAU); rect(292, 116, 2, 60, GELB); rect(276, 104, 34, 8, ORANGE); text('☎', 289, 138, SCHWARZ);
  },
  () => {   // 6 Mailbox: Briefkastenwand aus Zeichen
    rect(0, 0, IW, IH, BLAU); kachel(64, 50, (x, y, i, j) => { const f = [HELLBLAU, LILA, TUERKIS, GRUEN][(i * 3 + j * 5) & 3]; rect(x + 3, y + 3, 58, 44, f); rect(x + 6, y + 6, 52, 38, SCHWARZ); rect(x + 14, y + 12, 36, 4, f); rect(x + 10, y + 28, 18, 8, f); disc(x + 50, y + 32, 3, WEISS); if (fest(i * 7 + j * 3) > 0.55) { rect(x + 18, y + 6, 26, 12, WEISS); line(x + 18, y + 6, x + 31, y + 14, GRAU); line(x + 44, y + 6, x + 31, y + 14, GRAU); } });
  },
  () => {   // 7 Btx: grobe Mosaikgrafik
    rect(0, 0, IW, IH, SCHWARZ); const F = [ROT, GELB, GRUEN, TUERKIS, BLAU, LILA, WEISS]; for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) if (j <= 1.5 + Math.sin(i * 0.7) * 1.8) rect(i * 16, 24 - j * 8, 15, 7, F[(i >> 1) % 7]);
    const haus = ['....XX....', '...XXXX...', '..XXXXXX..', '.XXXXXXXX.', 'XXXXXXXXXX', '.X..XX..X.', '.X..XX..X.', '.XXXXXXXX.', '.XXX..XXX.', '.XXX..XXX.']; haus.forEach((z, j) => [...z].forEach((c, i) => { if (c === 'X') rect(170 + i * 12, 60 + j * 12, 11, 11, j < 5 ? HELLROT : GELB); }));
    for (let i = 0; i < 6; i++) for (let j = 0; j <= (i * 2.7) % 6 + 1; j++) rect(16 + i * 22, 170 - j * 14, 18, 12, F[i]); rect(0, 184, IW, 16, BLAU);
  },
  () => {   // 8 Speicher: Platine mit Bausteinen
    rect(0, 0, IW, IH, GRUEN); for (let i = 0; i < 40; i++) { const x = ((fest(i) * 40) | 0) * 8, y = ((fest(i + 90) * 25) | 0) * 8, l = 20 + fest(i + 9) * 70; rect(x, y, l, 1, HELLGRUEN); rect(x + l, y, 1, l * 0.5, HELLGRUEN); disc(x, y, 1.6, WEISS); }
    kachel(80, 50, (x, y, i, j) => { rect(x + 12, y + 14, 56, 24, SCHWARZ); for (let k = 0; k < 8; k++) { rect(x + 14 + k * 7, y + 9, 3, 5, HELLGRAU); rect(x + 14 + k * 7, y + 38, 3, 5, HELLGRAU); } disc(x + 14, y + 26, 2.5, GRAU); text('4164', x + 26, y + 22, HELLGRAU); });
  },
  () => {   // 9 Stapel: Türme aus Tellern
    verlauf(0, 0, IW, 186, [SCHWARZ, LILA, BLAU]); for (let k = 0; k < 7; k++) { const x = 24 + k * 46, n = [9, 15, 11, 20, 13, 17, 8][k]; for (let i = 0; i < n; i++) { const X = x + Math.sin(i * 0.5 + k) * 3, Y = 184 - i * 8; ellipse(X, Y, 20, 4, i & 1 ? WEISS : HELLGRAU); ellipse(X, Y - 1, 13, 2, GRAU); } } rect(0, 186, IW, 14, BRAUN); rect(0, 186, IW, 2, ORANGE);
  },
  () => {   // 10 Halde: Berg aus Datenmüll
    verlauf(0, 0, IW, 120, [SCHWARZ, BRAUN, ORANGE]); disc(250, 40, 16, HELLROT); for (let i = 0; i < 330; i++) { const x = fest(i) * IW, d = 1 - Math.abs(x - 150) / 190, y = 196 - fest(i + 400) * 140 * d, r = 4 + fest(i + 800) * 8; const c = [GRAU, DUNKELGRAU, BLAU, BRAUN, LILA, GRUEN][(fest(i + 1200) * 6) | 0]; if (i % 3) { rect(x - r, y - r / 2, r * 2, r * 1.4, c); box(x - r, y - r / 2, r * 2, r * 1.4, SCHWARZ); } else { disc(x, y, r * 0.8, c); disc(x, y, r * 0.3, SCHWARZ); } }
  },
  () => {   // 11 Compiler: Räderwerk
    rect(0, 0, IW, IH, DUNKELGRAU); const rad = (x, y, r, n, c) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; limb(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7), 4, 3, c); } disc(x, y, r, c); disc(x, y, r - 7, SCHWARZ); disc(x, y, r * 0.36, c); for (let i = 0; i < 5; i++) { const a = i * 1.257; limb(x, y, x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6), 3, 3, c); } disc(x, y, 5, SCHWARZ); };
    rad(70, 74, 46, 18, ORANGE); rad(158, 112, 34, 14, HELLGRAU); rad(248, 78, 50, 20, HELLROT); rad(110, 172, 24, 10, GRAU); rad(214, 176, 28, 12, ORANGE); rad(306, 160, 26, 12, GRAU);
  },
  () => {   // 12 Großrechner: Bandmaschinen
    rect(0, 0, IW, IH, GRAU); for (let i = 0; i < 5; i++) { const x = i * 64; rect(x + 2, 8, 60, 180, i & 1 ? HELLBLAU : TUERKIS); rect(x + 6, 14, 52, 92, SCHWARZ); spule(x + 32, 36, 18, HELLGRAU, BRAUN); spule(x + 32, 82, 18, HELLGRAU, BRAUN); line(x + 14, 36, x + 14, 82, BRAUN); for (let k = 0; k < 12; k++) rect(x + 10 + (k % 6) * 8, 116 + ((k / 6) | 0) * 9, 5, 5, fest(k + i * 13) > 0.5 ? ROT : GELB); rect(x + 10, 142, 44, 38, WEISS); rect(x + 12, 144, 40, 34, HELLGRAU); } for (let x = 0; x < IW; x += 32) rect(x, 188, 31, 12, x & 32 ? WEISS : GRAU);
  },
  () => {   // 13 Nadeldrucker: Endlospapier
    rect(0, 0, IW, IH, DUNKELGRAU); rect(26, 0, 268, IH, BLAU); for (let y = 4; y < IH; y += 12) { disc(36, y, 2.4, DUNKELGRAU); disc(284, y, 2.4, DUNKELGRAU); } for (let y = 0; y < IH; y += 20) rect(48, y, 224, 10, SCHWARZ); for (let y = 2; y < IH - 40; y += 10) for (let k = 0; k < 26; k++) if (fest(y * 3 + k) > 0.3) rect(54 + k * 8, y + 2, 6, 4, GRAU);
    rect(0, 158, IW, 42, HELLGRAU); rect(0, 158, IW, 3, WEISS); rect(20, 166, 280, 10, SCHWARZ); rect(140, 160, 34, 20, GRAU); rect(146, 156, 22, 6, SCHWARZ);
  },
  () => {   // 14 Nicht anfassen: Kabelkeller mit Spinnweben
    rect(0, 0, IW, IH, BRAUN); kachel(32, 14, (x, y, i, j) => { rect(x + (j & 1 ? 16 : 0), y, 31, 13, (i * 3 + j) % 5 ? ROT : HELLROT); }); rect(110, 40, 100, 160, SCHWARZ); disc(160, 42, 50, SCHWARZ); for (let k = 0; k < 9; k++) { let x = 10 + k * 38, y = 0; for (let i = 0; i < 30; i++) { const X = x + Math.sin(i * 0.5 + k * 2) * 9, Y = y + 7; limb(x, y, X, Y, 1.5, 1.5, [GELB, GRUEN, BLAU, GRAU][k & 3]); x = X; y = Y; if (Y > 60 + fest(k) * 130) break; } }
    for (const [x, y, s] of [[0, 0, 1], [IW, 0, -1]]) { for (let a = 0; a < 5; a++) line(x, y, x + s * Math.cos(a * 0.39) * 70, y + Math.sin(a * 0.39) * 70, WEISS); for (let r = 14; r < 70; r += 12) for (let a = 0; a < 4; a++) line(x + s * Math.cos(a * 0.39) * r, y + Math.sin(a * 0.39) * r, x + s * Math.cos((a + 1) * 0.39) * r, y + Math.sin((a + 1) * 0.39) * r, HELLGRAU); }
  },
  () => {   // 15 Kern: Tunnel um das Auge
    rect(0, 0, IW, IH, SCHWARZ); for (let r = 240; r > 24; r -= 16) { const a = 160 - r, b = 58 - r * 0.72; box(a, b, 2 * r, r * 1.44, r % 32 ? ROT : HELLROT); box(a + 1, b + 1, 2 * r - 2, r * 1.44 - 2, ROT); } for (let i = 0; i < 16; i++) { const a = i * 0.3927; line(160 + Math.cos(a) * 26, 58 + Math.sin(a) * 20, 160 + Math.cos(a) * 260, 58 + Math.sin(a) * 190, ROT); }
    kachel(40, 40, (x, y, i, j) => { if (fest(i * 11 + j) > 0.4) rect(x + 16, y + 18, 5, 3, fest(i + j * 5) > 0.5 ? GELB : HELLROT); });
  },
];
const KULISSE_HELL = [7, 4, 5, 6, 4, 6, 5, 6, 4, 5, 6, 4, 4, 2, 5, 9];
let hgPuffer = null, hgNr = -1;
function kulisse(nr) {   // einmal malen, dann nur noch kopieren
  if (hgNr !== nr) { bildInnen(); KULISSE[nr](); nacht(KULISSE_HELL[nr]); hgPuffer = fb.slice(); hgNr = nr; }
  fb.set(hgPuffer);
}
