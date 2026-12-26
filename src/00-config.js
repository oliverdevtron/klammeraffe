// ─── KLAMMERAFFE · Grundwerte ────────────────────────────────────────────────
// Alle Dateien in src/ werden von tools/build.mjs in EINE Funktion gepackt und
// teilen sich einen Namensraum. Ja, die Klammern gehen auf. Das prüft ein Test.

const VERSION = '1.0';
const W = 384, H = 272;            // sichtbares PAL-Bild inklusive Rahmen
const BX = 32, BY = 36;            // Rahmenbreite links / oben
const IW = 320, IH = 200;          // das eigentliche Bild
const HZ = 50;                     // PAL. Alles im Spiel rechnet in 1/50 Sekunde.

// 16 Farben. Der Bildspeicher kennt nur Farbnummern.
const PAL = ['#000000', '#ffffff', '#813338', '#75cec8', '#8e3c97', '#56ac4d', '#2e2c9b', '#edf171',
  '#8e5029', '#553800', '#c46c71', '#4a4a4a', '#7b7b7b', '#a9ff9f', '#706deb', '#b2b2b2'];
const SCHWARZ = 0, WEISS = 1, ROT = 2, TUERKIS = 3, LILA = 4, GRUEN = 5, BLAU = 6, GELB = 7,
  ORANGE = 8, BRAUN = 9, HELLROT = 10, DUNKELGRAU = 11, GRAU = 12, HELLGRUEN = 13, HELLBLAU = 14, HELLGRAU = 15;

const rnd = (n = 1) => Math.random() * n;            // nur für Schmuck, nie für die Spiellogik
const irnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[irnd(a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// Spielstand, der Szenen überlebt
const S = {
  score: 0, hi: 0, leben: 3, bild: 0, kette: 0, energie: 0, bananen: 0, naechstesLeben: 0,
  o2: false,            // -O2: alles schneller
  lisp: false,          // nur runde Klammern
  affenzahn: false,     // Trainer: unendlich Leben
  geschummelt: false,   // wer schummelt, kommt nicht in die Bestenliste
  band: false,          // Stirnband aus einem anderen Spiel
  fehler: 0, tiefste: 0, tode: 0, ticks: 0,
  crt: true,
};
const LEBEN_BEI = [16384, 64738, 131072, 262144, 524288];

// Der Kalender spielt mit
const HEUTE = new Date();
const TAG = {
  xmas: HEUTE.getMonth() === 11 && HEUTE.getDate() >= 24 && HEUTE.getDate() <= 26,
  handtuch: HEUTE.getMonth() === 4 && HEUTE.getDate() === 25,
  april: HEUTE.getMonth() === 3 && HEUTE.getDate() === 1,
  nacht: HEUTE.getHours() < 5,
};

// localStorage darf fehlen (Privatmodus, file://), das Spiel läuft trotzdem
const Speicher = {
  // Was nicht die Form des Vorgabewerts hat, wird ignoriert
  lies(k, d) { try { const v = JSON.parse(localStorage.getItem('klammeraffe.' + k)); return v !== null && typeof v === typeof d && Array.isArray(v) === Array.isArray(d) ? v : d; } catch { return d; } },
  schreib(k, v) { try { localStorage.setItem('klammeraffe.' + k, JSON.stringify(v)); } catch { /* dann merkt es sich eben der Affe */ } },
};
