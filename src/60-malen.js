// ─── Figuren, Klammern, Codezeilen ───────────────────────────────────────────
const KL_FARBE = [GELB, TUERKIS, HELLGRUEN];

// Der Klammeraffe: Kopf in der Mitte, der Schwanz ringelt sich zum @.
// x = Mitte, y = Füße. o: { blick, dreh (Umdrehungen), lauf, art, t }
function affe(x, y, o = {}) {
  const { blick = 1, dreh = 0, lauf = 0, art = 'steht', t = 0, band = S.band } = o;
  x = Math.round(x); y = Math.round(y); const my = y - 10;
  const ring = art === 'tot' ? 0.45 : 0.83, a0 = 0.06 + dreh * blick;
  umriss(() => {
    // Schwanzring, offen unten rechts wie beim @
    for (let i = 0; i <= 44; i++) {
      const a = (a0 + (i / 44) * ring) * 2 * Math.PI, r = i < 8 ? 6.6 + i * 0.26 : 8.7, d = i > 38 ? 0.7 : 1.2;
      disc(x + Math.cos(a) * r * blick, my - Math.sin(a) * r * 0.98, d, i % 11 < 2 ? ORANGE : HELLROT);
    }
    // Füße und Hände
    const s = art === 'laeuft' ? Math.round(Math.sin(lauf) * 3) : 0, h = art === 'laeuft' ? Math.max(0, Math.round(Math.cos(lauf) * 2)) : 0;
    if (art === 'steht' || art === 'laeuft' || art === 'jubelt') { rect(x - 5 + s, y - 2 - h, 4, 2, BRAUN); rect(x + 1 - s, y - 2 - (art === 'laeuft' ? 2 - h : 0), 4, 2, BRAUN); }
    else { rect(x - 5, y - 2, 3, 3, BRAUN); rect(x + 2, y - 2, 3, 3, BRAUN); }
    if (art === 'jubelt') { rect(x - 9, my - 11 + ((t >> 3) & 1), 2, 6, BRAUN); rect(x + 7, my - 11 + ((t >> 3) & 1), 2, 6, BRAUN); }
  });
  // Gesicht
  disc(x - 5, my - 1, 1.6, BRAUN); disc(x + 5, my - 1, 1.6, BRAUN); 
  disc(x, my, 5, BRAUN); ellipse(x + blick * 0.6, my + 0.8, 3.9, 3.2, HELLGRAU);
  const ax = x + Math.round(blick * 1), zu = art === 'schlaeft' || t % 160 > 154;
  if (art === 'tot') { for (const q of [-2, 2]) { px(ax + q - 1, my - 1, SCHWARZ); px(ax + q + 1, my - 1, SCHWARZ); px(ax + q, my, SCHWARZ); px(ax + q - 1, my + 1, SCHWARZ); px(ax + q + 1, my + 1, SCHWARZ); } }
  else for (const q of [-2, 1]) { if (zu) rect(ax + q, my, 2, 1, SCHWARZ); else { rect(ax + q, my - 1, 2, 2, WEISS); px(ax + q + (blick > 0 ? 1 : 0), my, SCHWARZ); px(ax + q + (blick > 0 ? 1 : 0), my - 1, SCHWARZ); } }
  if (art === 'jubelt') rect(ax - 1, my + 2, 3, 1, SCHWARZ); else px(ax, my + 2, ROT);
  if (band) { rect(x - 5, my - 4, 11, 2, WEISS); px(x, my - 4, ROT); px(x, my - 3, ROT); rect(x - 7 * blick, my - 4 + ((t >> 2) & 1), 2, 1, WEISS); }
  if (TAG.xmas) { umriss(() => { poly([[x - 5, my - 4], [x + 5, my - 4], [x + 3 * blick * -1, my - 10]], ROT); }); rect(x - 5, my - 5, 11, 2, WEISS); disc(x - 4 * blick, my - 10, 1.3, WEISS); }
  if (TAG.handtuch) { rect(x - 6, my + 3, 12, 2, TUERKIS); rect(x - 6 * blick, my + 3, 3, 6, WEISS); }
}

// Die drei Klammern, 16×16, eigens gezeichnet: auch ohne Farbe auf den ersten Blick zu unterscheiden
const KL_BILD = [
  ['......XXX.', '....XXXX..', '...XXXX...', '..XXXX....', '..XXX.....', '.XXXX.....', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXXX.....', '..XXX.....', '..XXXX....', '...XXXX...', '....XXXX..', '......XXX.'],
  ['.XXXXXXXX.', '.XXXXXXXX.', '.XXXXXXXX.', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXX......', '.XXXXXXXX.', '.XXXXXXXX.', '.XXXXXXXX.'],
  ['.....XXXXX', '...XXXXXXX', '...XXXX...', '...XXX....', '...XXX....', '...XXX....', '..XXXX....', 'XXXXX.....', 'XXXXX.....', '..XXXX....', '...XXX....', '...XXX....', '...XXX....', '...XXXX...', '...XXXXXXX', '.....XXXXX'],
];
function klBild(a, auf, x, y, f) { const b = KL_BILD[a]; for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) if (b[j][auf ? i : 9 - i] === 'X') { const c = f(i, j, b); if (c >= 0) px(x - 5 + i, y - 8 + j, c); } }
// zustand wie klZustand(): auf | passt | falsch | ''
function klammerMalen(x, y, a, auf, zustand, t, i = 0) {
  if (!zustand) {   // noch nicht dran: nur ein gestrichelter Umriss
    umriss(() => klBild(a, auf, x, y, () => SCHWARZ));
    return klBild(a, auf, x, y, (p, q, b) => { const P = auf ? p : 9 - p, voll = (m, n) => (b[n] || '')[m] === 'X'; return !voll(P - 1, q) || !voll(P + 1, q) || !voll(P, q - 1) || !voll(P, q + 1) ? ((p + q) % 3 ? HELLGRAU : SCHWARZ) : SCHWARZ; });
  }
  const Y = y + (zustand === 'falsch' ? 0 : Math.round(sn(t / 90 + i * 0.13) * 1.6));
  const f = zustand === 'passt' && (t >> 3) & 1 ? WEISS : zustand === 'falsch' ? GRAU : KL_FARBE[a];
  umriss(() => klBild(a, auf, x, Y, () => f));
  if (zustand === 'passt') { const k = (t * 0.35 + i * 5) % 14; for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (k > 6) px(x + p * (k + 3), y + q * (k + 3), WEISS); }
}

// Codezeile. fertig: die fehlende Klammer ist da
const ZEILENFARBE = { fest: [BLAU, HELLBLAU, WEISS], rem: [DUNKELGRAU, GRUEN, HELLGRUEN], goto: [LILA, HELLROT, WEISS], scroll: [BRAUN, ORANGE, GELB] };
function fehlende(s) { const st = []; for (const c of s) { if (ART_AUF.includes(c)) st.push(c); else if (ART_ZU.includes(c)) st.pop(); else if (c === '¤') return ART_ZU[ART_AUF.indexOf(st.pop())] || ')'; } return ''; }
function zeileMalen(d, q, fertig, t) {
  const x = Math.round(q.x), y = Math.round(q.y); let [grund, kante, schrift] = ZEILENFARBE[d.art];
  if (d.art === 'rem' && q.weg) { if (q.weg > 30) { for (let i = 0; i < d.w; i += 4) px(x + i, y, GRUEN); return; } if ((t >> 2) & 1) return; }
  const w = d.art === 'rem' && q.t > 12 && !q.weg ? ((t >> 1) & 1) : 0;
  rect(x - 1, y - 1, d.w + 2, 12, SCHWARZ); rect(x + w, y, d.w, 10, grund); rect(x + w, y, d.w, 1, kante); rect(x + w, y + 9, d.w, 1, SCHWARZ);
  let k = 0, st = [];
  for (const c of d.s) {
    const X = x + w + k++ * 8; if (c === ' ') continue;
    if (ART_AUF.includes(c)) st.push(c);
    if (c === '¤') { const z = ART_ZU[ART_AUF.indexOf(st.pop())] || ')'; if (fertig) text(z, X, y + 2, (t >> 2) & 1 ? WEISS : GELB); else if ((t >> 4) & 1) rect(X + 1, y + 8, 6, 1, HELLROT); continue; }
    if (ART_ZU.includes(c)) st.pop();
    text(c, X, y + 2, ART_AUF.includes(c) || ART_ZU.includes(c) ? GELB : schrift);
  }
  if (d.art === 'goto' && !d.still) { const u = (t >> 3) & 3; text('↓', x + d.w / 2 - 4, y - 11 + (u > 1 ? 1 : 0), HELLROT); }
}

// Zeile 24: der Boden
function bodenMalen() { rect(0, 192, IW, 8, SCHWARZ); rect(0, 192, IW, 1, HELLBLAU); for (let x = 2; x < IW; x += 8) rect(x, 195, 4, 1, BLAU); }

// ── Gegner ── (g: Gegnerdaten aus dem Spielkern, kom: auskommentiert)
const auge2 = (x, y, dx = 0) => { rect(x - 3, y - 1, 2, 2, WEISS); rect(x + 1, y - 1, 2, 2, WEISS); px(x - 3 + (dx > 0 ? 1 : 0), y, SCHWARZ); px(x + 1 + (dx > 0 ? 1 : 0), y, SCHWARZ); };
const MALE = {
  kaefer(g, t, f) {
    const s = (t >> 2) & 1, dreh = (x, y) => g.unten === 0 ? [x, y] : g.unten === 2 ? [-x, -y] : g.unten === 1 ? [-y, x] : [y, -x], X = Math.round(g.x), Y = Math.round(g.y);
    const P = (x, y, w, h, c) => { const [a, b] = dreh(x, y), [i, j] = dreh(x + w - 1, y + h - 1); rect(X + Math.min(a, i), Y + Math.min(b, j), Math.abs(a - i) + 1, Math.abs(b - j) + 1, c); };
    umriss(() => { P(-5, -2, 9, 4, f(ROT)); P(-4, -3, 7, 6, f(ROT)); P(4, -2, 3, 4, f(HELLROT)); for (const b of [-4, -1, 2]) P(b + (s ? 1 : 0), 3, 1, 2, f(HELLROT)); });
    P(-3, -2, 2, 2, SCHWARZ); P(0, 0, 2, 2, SCHWARZ); P(-1, -3, 1, 6, SCHWARZ); P(5, -1, 1, 1, WEISS);
  },
  kringel(g, t, f) {
    const X = Math.round(g.x), Y = Math.round(g.y), a0 = t * 0.017 * Math.sign(g.v || 1);
    umriss(() => { for (let h = 0; h < 2; h++) { for (let i = 0; i < 16; i++) { const a = (a0 + h / 2 + (i / 16) * 0.36) * 2 * Math.PI; disc(X + Math.cos(a) * 7, Y + Math.sin(a) * 7, 1, f(h ? TUERKIS : HELLBLAU)); } const e = (a0 + h / 2 + 0.38) * 2 * Math.PI; disc(X + Math.cos(e) * 7, Y + Math.sin(e) * 7, 2.1, f(WEISS)); } });
    umriss(() => disc(X, Y, 3, f(BLAU))); auge2(X, Y);
  },
  semikolon(g, t, f) {
    if (g.ph === 'fehlt') return; const X = Math.round(g.x), Y = Math.round(g.y);
    if (g.ph === 'warnt') { if ((t >> 2) & 1) { box(X - 5, Y - 9, 10, 16, HELLROT); text('?', X - 4, Y - 5, HELLROT); } return; }
    const h = (t >> 2) & 1;
    umriss(() => { disc(X, Y - 6 - h, 3, f(HELLROT)); disc(X, Y + 1 - h, 3, f(HELLROT)); limb(X + 1, Y + 2 - h, X - 2, Y + 6 - h, 1.6, 0.6, f(HELLROT)); });
    auge2(X, Y - 6 - h, -1);
  },
  zeiger(g, t, f) {
    const X = g.x, Y = g.y, dx = g.dx, dy = g.dy, c = f(g.ph === 'zielt' && g.t < 22 && (t >> 1) & 1 ? WEISS : g.ph === 'fliegt' ? HELLROT : HELLGRAU), w = g.ph === 'steckt' ? Math.round(Math.sin(t) * 1) : 0;
    umriss(() => { limb(X - dx * 9, Y - dy * 9 + w, X + dx * 3, Y + dy * 3, 1.3, 1.3, c); poly([[X + dx * 9, Y + dy * 9], [X + dx * 1 - dy * 5, Y + dy * 1 + dx * 5], [X + dx * 1 + dy * 5, Y + dy * 1 - dx * 5]], c); });
    if (g.ph === 'zielt') for (let i = 16; i < 40; i += 6) px(X + dx * i, Y + dy * i, c);
  },
  cursor(g, t, f) {
    const X = Math.round(g.x), Y = Math.round(g.y), an = g.t < 15;
    umriss(() => { if (an) rect(X - 5, Y - 7, 10, 14, f(HELLBLAU)); else box(X - 5, Y - 7, 10, 14, f(HELLBLAU)); });
    if (!an) rect(X - 4, Y - 6, 8, 12, SCHWARZ); line(X - 4, Y - 4, X - 1, Y - 2, an ? SCHWARZ : f(HELLBLAU)); line(X + 3, Y - 4, X, Y - 2, an ? SCHWARZ : f(HELLBLAU)); auge2(X, Y);
  },
  rekursion(g, t, f) {
    const r = 4 + g.st * 3, X = Math.round(g.x), Y = Math.round(g.y), F = [LILA, HELLROT, WEISS, LILA];
    rect(X - r - 1, Y - r - 1, 2 * r + 2, 2 * r + 2, SCHWARZ);
    for (let i = 0, q = r; q > 1; q -= 3, i++) { rect(X - q, Y - q, 2 * q, 2 * q, f(F[(i + (t >> 3)) % 4])); rect(X - q + 1, Y - q + 1, 2 * q - 2, 2 * q - 2, SCHWARZ); }
    auge2(X, Y);
  },
  wettlauf(g, t, f) {
    const X = Math.round(g.x), Y = Math.round(g.y), X2 = Math.round(g.x2), Y2 = Math.round(g.y2);
    for (let y = 20; y < 184; y += 6) { px(X, y, DUNKELGRAU); px(X2, y, DUNKELGRAU); }
    if (g.blitz === 1) { for (let x = X + 10; x < X2 - 8; x += 8) rect(x, Y + ((Y2 - Y) * (x - X)) / (X2 - X), 3, 1, (t >> 1) & 1 ? GELB : GRAU); }
    if (g.blitz === 2) for (let n = 0; n < 2; n++) { let a = X, b = Y; for (let x = X + 12; x <= X2; x += 12) { const y = (Y + Y2) / 2 + rnd(14) - 7; line(a, b, x, y, n ? WEISS : HELLBLAU); line(a, b + 1, x, y + 1, n ? GELB : HELLBLAU); a = x; b = y; } }
    for (const [x, y, z] of [[X, Y, 'A'], [X2, Y2, 'B']]) { umriss(() => disc(x, y, 7, f(z === 'A' ? HELLROT : HELLBLAU))); text(z, x - 4, y - 3, SCHWARZ); }
  },
  spaghetti(g, t, f) {
    const s = [g.x, g.y, ...g.spur];
    umriss(() => { for (let i = s.length - 4; i >= 0; i -= 2) limb(s[i], s[i + 1], s[i + 2], s[i + 3], 2.6, 2.4, f((i >> 1) & 1 ? GELB : HELLROT)); });
    umriss(() => disc(g.x, g.y, 6, f(BRAUN))); disc(g.x - 2, g.y - 3, 1.4, f(ORANGE)); auge2(Math.round(g.x), Math.round(g.y), Math.cos(g.a * 6.283));
  },
  auge(g, t, f, w) {
    const X = g.x, Y = g.y, c = Math.cos(g.a * 2 * Math.PI), s = Math.sin(g.a * 2 * Math.PI);
    if (g.an === 1 && (t >> 1) & 1) for (let i = 24; i < 330; i += 5) px(X + c * i, Y + s * i, HELLROT);
    if (g.an === 2) for (let q = -3; q <= 3; q++) for (let i = 20; i < 330; i++) if (Math.abs(q) < 2 || ((i + q + t) & 1)) px(X + c * i - s * q, Y + s * i + c * q, f(q ? (Math.abs(q) > 1 ? ROT : HELLROT) : WEISS));
    umriss(() => disc(X, Y, 20, HELLGRAU)); disc(X, Y, 18, DUNKELGRAU); disc(X, Y, 15, SCHWARZ);
    const dx = w ? clamp((w.p.x - X) / 40, -3, 3) : 0, dy = w ? clamp((w.p.y - Y) / 40, -3, 3) : 0;
    disc(X + dx, Y + dy, 9, f(ROT)); disc(X + dx * 1.3, Y + dy * 1.3, 5, f(HELLROT)); disc(X + dx * 1.5, Y + dy * 1.5, 2, f(GELB)); disc(X - 6, Y - 7, 1.6, WEISS);
  },
};
function gegnerMalen(g, t, w) {
  if (g.weg > 0 || (g.neu > 0 && (t >> 1) & 1)) return;
  const kom = w && w.kom > 0, rest = kom && w.kom < 80 && (t >> 2) & 1;
  MALE[g.art](g, t, kom && !rest ? (c) => (c === WEISS || c === HELLROT || c === GELB ? HELLGRUEN : GRUEN) : (c) => c, w);
  if (kom && !rest && g.x > 0) schatten('//', Math.round(g.x) - 8, Math.round(g.y) - 18, HELLGRUEN);
}

const BANANE = ['.........b..', '........99..', '7......777..', '77....7778..', '.77777778...', '..777788....', '....888.....'];
function dingMalen(d, t) {
  if (d.t > 780 && (t >> 2) & 1) return; const h = Math.round(sn(t / 70) * 2), x = Math.round(d.x), y = Math.round(d.y) + h;
  if (d.art === 'banane') { umriss(() => { for (let i = 0; i <= 20; i++) { const a = 0.25 + i * 0.128; disc(x + Math.cos(a) * 8, y - 5 + Math.sin(a) * 8, 1.2 + Math.sin((i / 20) * Math.PI) * 1.9, i < 1 || i > 19 ? BRAUN : GELB); } }); for (let i = 5; i < 16; i++) { const a = 0.25 + i * 0.128; px(x + Math.cos(a) * 9.6, y - 5 + Math.sin(a) * 9.6, ORANGE); } }
  else { umriss(() => rect(x - 10, y - 7, 20, 14, (t >> 3) & 1 ? HELLGRUEN : GRUEN)); text('//', x - 8, y - 3, SCHWARZ); for (let i = 0; i < 4; i++) { const a = t * 0.08 + i * 1.57; px(x + Math.cos(a) * 15, y + Math.sin(a) * 11, WEISS); } }
}
