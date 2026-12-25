// ─── Abspann ─────────────────────────────────────────────────────────────────
// Vier Bilder, jedes leiser als das davor. Es endet mit der Klammer, die ganz am Anfang aufging.
const DRUCK = ['N A C H T P R O T O K O L L', '', '16 DATEIEN GEPRÜFT.', 'ALLE KLAMMERN GESCHLOSSEN.', '', 'NICHTS MITGENOMMEN.', 'NICHTS KAPUTT GEMACHT.', 'NUR AUFGERÄUMT.', '', 'BITTE KÜNFTIG SELBST ZUMACHEN.', '', '                         GEZ. @', '', '- - - - - - - - - - - - - - - -', '', 'IDEE, RICHTUNG, C64 SEIT ELF:', '            OLIVER WISSMANN', 'CODE, BILD, TON:', '            ASTRA', 'GETESTET VON:', '            EINEM GEDULDIGEN BOT', 'KLAMMERN:', '            ( ) [ ] { }', ''];
Szenen.ende = {
  start(ph = 0) { this.ph = ph; this.t = 0; if (!geschafft) { geschafft = true; Speicher.schreib('fertig', true); } this.neu = true; if (ph < 3) Ton.musik('leise'); },
  weiter() { this.t = 0; if (++this.ph === 3) { Ton.stille(); Ton.fxAb('schalter'); } if (this.ph > 3) los('vorbei2'); },
  schritt() {
    const t = ++this.t, w = E.weiter() || E.n('esc');
    if (this.ph === 0) { if (t % 14 === 0 && t < 14 * 17) Ton.fxAb('zahl'); if (t === 300) Ton.fxAb('leben'); if ((w && t > 20) || t > 470) this.weiter(); }
    else if (this.ph === 1) { const z = Math.floor(t / 40), s = DRUCK[z] || ''; if (t % 40 < 26 && s[Math.floor((t % 40) * 1.6)] && s[Math.floor((t % 40) * 1.6)] !== ' ' && t % 3 === 0) Ton.fxAb('nadel'); if (t % 40 === 30 && z < DRUCK.length) Ton.fxAb('vorschub'); if ((w && t > 20) || t > DRUCK.length * 40 + 160) this.weiter(); }
    else if (this.ph === 2) { if ((w && t > 20) || t > 900) this.weiter(); }
    else if ((w && t > 60) || t > 420) this.weiter();
  },
  male() { [this.lauf, this.drucker, this.draht, this.zu][Math.min(3, this.ph)].call(this, this.t); rahmenMalen(); },
  lauf(t) {
    leer(); text('LINKE KLAMMERAFFE . . .', 8, 6, HELLGRAU); BILDER.forEach((b, i) => { if (t > 14 * (i + 1)) { text(b.datei, 8 + (i > 7 ? 160 : 0), 22 + (i & 7) * 11, GRAU); text('OK', 128 + (i > 7 ? 160 : 0), 22 + (i & 7) * 11, HELLGRUEN); } });
    if (t > 240) text('0 KLAMMERN OFFEN.', 8, 118, WEISS); if (t > 265) text('RUN', 8, 134, WEISS); if (t > 300) text('HALLO WELT', 8, 150, GELB, 2); if (t > 360) text('(DAFÜR DER GANZE AUFWAND.)', 8, 174, GRAU);
  },
  drucker(t) {   // irgendein Büro, mitten in der Nacht
    leer(); rect(214, 14, 84, 60, BLAU); for (let i = 0; i < 18; i++) rect(218 + (i % 6) * 13, 40 + ((i / 6) | 0) * 11 + (i % 2) * 2, 4, 5, fest(i) > 0.7 ? GELB : SCHWARZ); disc(280, 27, 6, WEISS); disc(277, 25, 5, BLAU); box(212, 12, 88, 64, DUNKELGRAU);
    const z = Math.min(DRUCK.length, Math.floor(t / 40)), q = t % 40, y0 = 148; rect(0, 176, IW, 24, BRAUN); rect(0, 176, IW, 2, ORANGE);
    const oben = Math.max(0, y0 - (z + 1) * 11 - 6), schub = q > 28 && z < DRUCK.length ? (q - 28) : 0; rect(10, oben, 280, y0 - oben + 4, WEISS); for (let y = y0 - schub; y > oben; y -= 11) { disc(15, y - 4, 2, GRAU); disc(285, y - 4, 2, GRAU); }
    for (let i = 0; i <= z; i++) { const y = y0 - 9 - (z - i) * 11 - schub; if (y < 0) continue; let s = DRUCK[i] || ''; if (i === z) s = s.slice(0, Math.floor(q * 1.6)); text(s, 24, y, i > 13 ? GRAU : SCHWARZ); }
    rect(0, y0, 304, 30, HELLGRAU); rect(0, y0, 304, 2, WEISS); rect(0, y0 + 26, 304, 4, GRAU); rect(6, y0 + 6, 290, 6, SCHWARZ); const x = z < DRUCK.length && q < 26 ? 16 + q * 10 : 16; rect(x, y0 - 3, 20, 12, DUNKELGRAU); rect(x + 2, y0 - 2, 16, 2, GRAU); rect(280, y0 + 17, 4, 3, blink(3) ? HELLGRUEN : GRUEN); text('ONLINE', 226, y0 + 15, GRAU);
  },
  draht(t) {   // Heimweg über die Telefonleitung
    leer(); verlauf(0, 0, IW, 170, [SCHWARZ, BLAU, BLAU, LILA]); for (let i = 0; i < 70; i++) if ((t + i * 17) % 140 > 5) px((fest(i) * 320 - t * 0.02 + 640) % 320, fest(i + 30) * 120, i % 5 ? HELLGRAU : WEISS); disc(256, 62, 11, WEISS); disc(251, 59, 9, BLAU);
    const v = t * 0.55; poly([[0, 200], ...Array.from({ length: 33 }, (_, i) => [i * 10, 166 + Math.sin((i * 10 + v * 0.3) * 0.021) * 8 + Math.sin((i * 10 + v * 0.3) * 0.05) * 3]), [320, 200]], SCHWARZ); for (let i = 0; i < 7; i++) { const x = (fest(i) * 400 - v * 0.3 + 4000) % 400 - 40; rect(x, 164, 14, 12, SCHWARZ); poly([[x - 2, 165], [x + 7, 157], [x + 16, 165]], SCHWARZ); if (i % 3 === 0) rect(x + 4, 168, 3, 3, GELB); }
    const hang = (x) => { const u = ((((x + v) % 130) + 130) % 130) / 130; return 112 + Math.sin(u * Math.PI) * 10; }; for (let x = 0; x < IW; x++) { px(x, hang(x), HELLGRAU); px(x, hang(x) + 9, GRAU); } for (let k = -1; k < 4; k++) { const x = k * 130 - (v % 130); rect(x - 2, 104, 4, 96, SCHWARZ); rect(x - 12, 110, 24, 3, SCHWARZ); px(x - 9, 109, WEISS); px(x + 9, 109, WEISS); }
    affe(150, hang(150) + 1, { art: 'laeuft', lauf: t * 0.2, t }); const Z = [[60, 'UND DANN GING ER NACH HAUSE.'], [250, 'ÜBER DIE LEITUNG. SIE WAR JA NOCH OFFEN.'], [520, 'IRGENDWO LAG MORGENS EIN BLATT PAPIER.'], [720, 'JEMAND HAT ES HOFFENTLICH GELESEN.']]; for (const [a, s] of Z) if (t > a && t < a + 185) mitteS(s, 20, t < a + 12 || t > a + 172 ? GRAU : WEISS);
  },
  zu(t) { leer(); if (t > 60) klRiese(170, 100, false, t < 80 ? DUNKELGRAU : t > 380 ? GRAU : WEISS); },
};
// Nach dem Abspann ohne Fehlermeldung in die Bestenliste
Szenen.vorbei2 = { start() { S.bild = 0; S.hi = Math.max(S.hi, S.geschummelt ? 0 : S.score); const r = bestenliste.findIndex(([, p]) => S.score > p); if (!S.geschummelt && S.score > 0 && (r >= 0 || bestenliste.length < 8)) los('eintrag', r < 0 ? bestenliste.length : r); else { los('titel'); meld('DIE KLAMMER IM TITEL IST JETZT ZU. DANKE.', 400); } }, schritt() {}, male() {} };
