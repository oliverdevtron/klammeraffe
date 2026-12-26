// ─── Szenen: Vorspann, Titel, Btx-Seiten ─────────────────────────────────────
// Eine Szene hat start(), schritt() (50-mal pro Sekunde) und male().
let szene = null, T = 0;
const Szenen = {};
function los(name, arg) { szene = Szenen[name]; T = 0; E.neu = {}; E.tipp.length = 0; if (szene.start) szene.start(arg); }
const blink = (n = 5) => (T >> n) & 1;
const RUHIG = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const leer = (c = SCHWARZ) => { rahmen = SCHWARZ; bildInnen(); rect(0, 0, IW, IH, c); };
const buchstabe = () => E.tipp.some((k) => /^[a-zäöü0-9:!$]$/i.test(k));   // jemand tippt: dann keine Menütasten

// ── 0. Es beginnt mit einer offenen Klammer ──
Szenen.auf = {
  start() { Ton.stille(); },
  schritt() { if (T > 10 && (E.weiter() || E.tipp.length)) { Ton.init(); Ton.fxAb('schalter'); los('wahl'); } },
  male() { leer(); klRiese(150, 100, true, WEISS); if (blink(4)) rect(172, 88, 14, 22, WEISS); if (T > 100 && blink(5)) mitte('TASTE', 178, DUNKELGRAU); rahmenMalen(); },
};
function klRiese(x, y, auf, c, k = 3) { const b = KL_BILD[0]; for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) if (b[j][auf ? i : 9 - i] === 'X') rect(x - 5 * k + i * k, y - 8 * k + j * k, k, k, c); }

// ── 1. Mitte der Achtziger. Das Netz war ein Telefon. ──
function koppler(x, y, an) {   // Kasten mit zwei Gummischalen
  rect(x, y, 128, 22, GRAU); rect(x, y, 128, 2, HELLGRAU); rect(x, y + 20, 128, 2, DUNKELGRAU); for (const q of [22, 106]) { ellipse(x + q, y + 2, 17, 5, SCHWARZ); ellipse(x + q, y + 1, 14, 3, DUNKELGRAU); }
  for (let i = 0; i < 3; i++) rect(x + 54 + i * 8, y + 10, 4, 3, i < an ? [HELLGRUEN, GELB, HELLROT][i] : BRAUN);
}
function hoerer(x, y) { umriss(() => { limb(x, y - 10, x + 84, y - 10, 5, 5, ROT); limb(x, y - 8, x, y + 2, 9, 11, ROT); limb(x + 84, y - 8, x + 84, y + 2, 9, 11, ROT); }); rect(x + 6, y - 14, 70, 1, HELLROT); }
Szenen.wahl = {
  ablauf: [[30, 'scheibe', 7], [70, 'scheibe', 3], [105, 'tuut'], [160, 'hallo'], [205, 'gelegt'], [240, 'scheibe', 7], [280, 'scheibe', 4], [315, 'tuut'], [370, 'hallo'], [425, 'gelegt'], [455, 'scheibe', 7], [495, 'scheibe', 5], [530, 'tuut'], [590, 'koppler'], [700, 'gelegt']],
  start() { Ton.stille(); },
  schritt() { if (E.n('esc')) return los('titel'); for (const [t, n, x] of this.ablauf) if (T === t) Ton.fxAb(n, x); if (T > 10 && E.weiter()) return los('mailbox'); if (T > 830) los('mailbox'); },
  male() {
    leer(); for (let i = 0; i < 26; i++) px(28 + fest(i) * 60, 26 + fest(i + 60) * 44, (i + (T >> 4)) % 9 ? HELLGRAU : WEISS); box(22, 20, 74, 58, BRAUN); rect(58, 20, 2, 58, BRAUN);
    rect(0, 142, IW, 3, ORANGE); rect(0, 145, IW, 55, BRAUN);
    // Fernseher: flimmert als einziges Licht
    rect(192, 60, 100, 76, DUNKELGRAU); rect(198, 66, 88, 60, SCHWARZ); verlauf(200, 68, 84, 56, [BLAU, blink(2) && !RUHIG ? HELLBLAU : BLAU]); rect(216, 136, 52, 6, DUNKELGRAU);
    text(T < 590 ? 'KEIN' : T < 710 ? 'TRÄGER' : 'CONNECT', 206, 78, WEISS); text(T < 590 ? 'TRÄGER' : T < 710 ? '?' : '300', 206, 90, T < 710 ? WEISS : HELLGRUEN); if (blink(4)) rect(206, 104, 8, 8, WEISS);
    const drin = T > 700, y = drin ? 128 : 96 + Math.sin(T * 0.06) * 2; koppler(28, 122, T > 710 ? 3 : 1); hoerer(50, y);
    for (let i = 0; i < 40; i++) px(134 + i, y + 6 + Math.sin(i * 0.9) * 3 + i * (128 - y) * 0.02, ROT);
    const n = T < 230 ? 1 : T < 445 ? 2 : 3, spricht = (T > 160 && T < 200) || (T > 370 && T < 420), pfiff = T > 590 && T < 700;
    if (spricht) { const s = n === 1 ? '"HALLO?"' : '"HALLO? WER IST DENN DA?"'; umriss(() => rect(30, 84 - 20, s.length * 8 + 8, 14, WEISS)); text(s, 34, 67, SCHWARZ); }
    if (pfiff) for (let i = 0; i < 90; i++) px(36 + i, 72 + Math.sin(i * 0.5 + T) * 6 * Math.sin(i * 0.035), [TUERKIS, WEISS, GELB][(i >> 3) % 3]);
    text('MITTE DER ACHTZIGER.', 8, 154, WEISS); text('DAS NETZ WAR EIN TELEFON.', 8, 165, WEISS);
    text(`NUMMER ${n}: ` + (T < 30 ? '' : n < 3 ? (T % 215 > 200 || (n === 1 && T > 205) || T > 425 ? 'AUFGELEGT. ENTSCHULDIGUNG.' : spricht ? 'EIN MENSCH.' : 'WÄHLT . . .') : T < 590 ? 'WÄHLT . . .' : T < 710 ? 'PFEIIIIIIF.' : 'NA ALSO.'), 8, 182, GELB);
    rahmenMalen();
  },
};

// ── 2. Mailbox. 300 Baud, gefühlt. ──
const BOX_TEXT = `CONNECT 300

  (  (  (   K L A M M E R - B O X
  "BEI UNS GEHT ALLES AUF."

SYSOP: ASTRA    LEITUNGEN: 1
~
NAME? GAST
2 NACHRICHTEN.
~
VON: COMPILER          AN: ALLE
")" ERWARTET. IN ZEILE 1. ODER IN ZEILE
4711. ODER JEMAND HAT DAS LICHT AUSGE-
MACHT. BITTE EINER HINGEHEN.
~
VON: @                 AN: COMPILER
ICH GEH JA SCHON.
~
DOWNLOAD: KLAMMERAFFE.PRG
`;
Szenen.mailbox = {
  start() { this.n = 0; this.warte = 0; this.block = 0; Ton.musik('leise'); },
  schritt() {
    if (E.n('esc')) return los('titel');
    if (T > 10 && E.weiter()) return los('crack');
    if (this.warte) { this.warte--; return; }
    if (this.n < BOX_TEXT.length) { for (let i = 0; i < 1 + (T & 1); i++) { const c = BOX_TEXT[this.n++]; if (c === '~') this.warte = 34; } if (T % 4 === 0) Ton.fxAb('baud'); }
    else if (T % 5 === 0 && this.block < 30) { this.block++; Ton.fxAb('baud'); } else if (this.block >= 30) { this.block++; if (this.block > 70) los('crack'); }
  },
  male() {
    leer(); const z = BOX_TEXT.slice(0, this.n).replace(/~/g, '').split('\n').flatMap((q) => (q.length > 40 ? [q.slice(0, 40)] : [q])), v = Math.max(0, z.length - 21);
    z.slice(v).forEach((q, i) => text(q, 0, 4 + i * 9, /^(VON|NAME|CONNECT)/.test(q) ? HELLGRUEN : GRUEN));
    if (this.n >= BOX_TEXT.length) { const b = Math.min(30, this.block); text('█'.repeat(b), 0, 186, HELLGRUEN); text(b < 30 ? `${b * 3 + 9}%` : 'OK', 256, 186, HELLGRUEN); }
    else if (blink(3)) { const q = z[z.length - 1]; rect(q.length * 8, 4 + (z.length - 1 - v) * 9, 8, 8, HELLGRUEN); }
    rahmenMalen();
  },
};

// ── 3. Cracktro: ein @ aus Kugeln, Rasterbalken, Laufschrift ──
const LAUFTEXT = '                ASTRA UND OLIVER PRÄSENTIEREN:   K L A M M E R A F F E   ...   100% SELBST GESCHRIEBEN, ALSO AUCH 100% SELBST SCHULD   ...   FUNKTIONSTASTEN BRAUCHST DU NICHT, KLAMMERN SCHON (WIRKLICH (EHRLICH (VERSPROCHEN)))   ...   DIESES SPIEL IST FÜR ALLE, DIE EINMAL EINE GANZE NACHT NACH EINEM ZEICHEN GESUCHT HABEN. ES WAR IMMER DAS LETZTE. NATÜRLICH, DANACH HÖRT MAN JA AUF ZU SUCHEN   ...   GRÜSSE GEHEN RAUS AN: DEN MENSCHEN HINTER "HALLO?", DER NUR ANS TELEFON WOLLTE   ...   AN OW-9000, DER NIE SCHULD IST   ...   AN DIE ELF MEISTER AUS DEM BROTKASTEN   ...   UND AN DEN NADELDRUCKER IN DIESEM EINEN BÜRO   ...   WER BIS HIER GELESEN HAT, HAT ZEIT. TIPP AUF DEM TITELBILD MAL "LISP"   ...   DAS IST DIE ZUKUNFT   ...   (';
Szenen.crack = {
  start() { Ton.musik('crack'); const g = FONT['@']; this.p = []; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (g[j] & (128 >> i)) for (const z of [-0.6, 0.6]) this.p.push([i - 3.5, j - 3.2, z]); },
  schritt() { if (T > 10 && (E.weiter() || E.n('esc'))) { Ton.fxAb('wahl'); los(E.n('esc') ? 'titel' : 'logo'); } },
  male() {
    bildVoll(); cls(SCHWARZ);
    for (let i = 0; i < 80; i++) { const v = 0.3 + (i % 4) * 0.5, x = (i * 73 + T * v) % W, y = (i * 47) % 200; px(x, y, [DUNKELGRAU, GRAU, HELLGRAU, WEISS][i % 4]); }
    for (let b = 0; b < 4; b++) { const y = 100 + Math.sin(T * 0.028 + b * 0.7) * 58, F = [[ROT, HELLROT, WEISS, HELLROT, ROT], [BLAU, TUERKIS, WEISS, TUERKIS, BLAU], [DUNKELGRAU, HELLGRUEN, WEISS, HELLGRUEN, DUNKELGRAU], [BRAUN, GELB, WEISS, GELB, BRAUN]][b]; F.forEach((c, i) => rect(0, y + i * 2, W, 2, c)); }
    const a = T * 0.031, s = Math.sin(a), c = Math.cos(a), n = Math.sin(T * 0.017) * 0.5, cn = Math.cos(n), si = Math.sin(n), Q = this.p.map(([x, y, z]) => { const X = x * c + z * s, Z = -x * s + z * c, Y = y * cn - Z * si, z2 = y * si + Z * cn; return [X, Y, z2]; }).sort((u, v) => v[2] - u[2]);
    for (const [X, Y, Z] of Q) { const k = 62 / (6.5 + Z * 0.55), r = k * 0.56; disc(192 + X * k * 1.25, 100 + Y * k * 1.12, r + 1, SCHWARZ); disc(192 + X * k * 1.25, 100 + Y * k * 1.12, r, Z > 1.6 ? BRAUN : Z > -0.6 ? ORANGE : HELLROT); px(191 + X * k * 1.25, 98 + Y * k * 1.12, Z < 1 ? WEISS : HELLROT); }
    ox = 32; oy = 0; mitteS('AFFENBANDE PRÄSENTIERT', 14, WEISS); if (blink()) mitteS('SPRUNG = WEITER', 194, HELLGRUEN);
    ox = 0; const p = T * 2; for (let i = 0; i < 26; i++) { const k = (p / 16 + i) | 0, x = i * 16 - (p % 16), z = LAUFTEXT[k % LAUFTEXT.length]; const y = 226 + Math.sin(T * 0.06 + i * 0.35) * 9; text(z, x + 1, y + 2, BRAUN, 2); text(z, x, y, '()'.includes(z) ? WEISS : [GELB, HELLROT, GELB, WEISS][(k >> 2) & 3], 2); }
  },
};

// ── 4. Das Zeichen: ein W, um dessen mittlere Spitze sich ein S windet ──
// Von Oliver abgenommen. Form und Bewegung bitte so lassen, ein Test vergleicht sie.
// wsLogo(t) liefert für das Bild t (50 pro Sekunde) 25 Zeilen zu 40 Feldern: [Zeichen, Farbe] oder null.
const WS_FARBEN = { w: TUERKIS, s: GELB, s2: WEISS, t: WEISS, d: HELLGRAU };
function wsLogo(t){
  const B=40,H=25,g=Array.from({length:H},()=>Array(B).fill(null));
  const setz=(x,y,z,f)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<B&&y>=0&&y<H)g[y][x]=z===' '?null:[z,f];};
  // W: vier Balken, baut sich von oben auf
  const P=[[3,2],[11,18],[19.5,5],[28,18],[36,1]], bisY=1+t/4;
  for(let i=0;i<4;i++){const[a,b]=P[i],[c,d]=P[i+1];
    for(let y=Math.min(b,d);y<=Math.max(b,d);y++){ if(y>bisY)continue;
      const x=a+(c-a)*(y-b)/(d-b); for(let k=-1;k<=1;k++)setz(x+k,y,'W',WS_FARBEN.w);}}
  // S: zwei Bögen, schlängelt sich von unten nach oben, mal vor, mal hinter dem W
  const N=400, s=[];
  for(let i=0;i<=N;i++){const u=i/N; let a,cy;
    if(u<.5){a=(-155+u*2*245)*Math.PI/180;cy=11.5;}else{a=(270-(u-.5)*2*245)*Math.PI/180;cy=5;}
    s.push([19.5+5.5*Math.cos(a),cy-3.25*Math.sin(a),u]);}
  const kopf=(t-70)/110, vorn=u=>Math.floor(u*4+.5)%2===0, W=g.map(r=>r.slice());
  const licht=((t-200)%150)/60;
  for(const[x,y,u]of s){ if(u>kopf||!vorn(u))continue; for(let k=-2;k<=3;k++)setz(x+k,y,' '); }
  for(const[x,y,u]of s){ if(u>kopf)continue;
    for(let k=0;k<=1;k++){const X=Math.round(x+k),Y=Math.round(y);
      if(!vorn(u)&&W[Y]&&W[Y][X])continue;
      setz(X,Y,'S',t>200&&Math.abs(u-licht)<.05?WS_FARBEN.s2:WS_FARBEN.s);}}
  // Schrift, Zeichen für Zeichen. Der C64 hatte ab Werk kein ß.
  const zeile=(txt,y,ab,f)=>{const n=Math.floor((t-ab)/3);[...txt].forEach((z,i)=>{if(i<n)setz(Math.floor((B-txt.length)/2)+i,y,z,f);});
    if(n>=0&&n<=txt.length)setz(Math.floor((B-txt.length)/2)+n,y,'█',f);};
  zeile('W I S S M A N N   S O F T',21,190,WS_FARBEN.t);
  zeile('PRÄSENTIERT',23,275,WS_FARBEN.d);
  return g;
}
Szenen.logo = {
  DAUER: 350,   // 7 Sekunden: Die Schrift steht nach gut sechs, danach ein Moment Ruhe
  start() { Ton.stille(); },
  schritt() {
    if (T > 10 && (Object.keys(E.neu).length || E.tipp.length)) { Ton.fxAb('wahl'); return los('titel'); }
    if (T === 180) Ton.fxAb('stern'); if ((T > 190 && T < 265 || T > 275 && T < 309) && T % 6 === 0) Ton.fxAb('zahl');
    if (T >= this.DAUER) los('titel');
  },
  male() { leer(BLAU); rahmen = HELLBLAU; wsLogo(T).forEach((r, y) => r.forEach((z, x) => { if (z) text(z[0], x * 8, y * 8, z[1]); })); rahmenMalen(); },
};

// ── 5. Titelbild ──
const HI0 = [['AST', 65536], ['OW9', 49152], ['LSP', 32768], ['COB', 19590], ['VIM', 16384], ['BTX', 8472], ['NUL', 0]];
const bestePruefen = (l) => { const g = l.filter((e) => Array.isArray(e) && typeof e[0] === 'string' && /^.{1,3}$/.test(e[0]) && Number.isFinite(e[1]) && e[1] >= 0).map(([n, p]) => [n, p]).sort((a, b) => b[1] - a[1]).slice(0, 8); return g.length ? g : HI0.slice(); };
let bestenliste = bestePruefen(Speicher.lies('best', HI0)); S.hi = bestenliste[0][1];
let geschafft = Speicher.lies('fertig', false);      // einmal durchgespielt: Die Klammer im Titel ist zu
const meld = (s, t = 220) => { Szenen.titel.msg = [s, t]; };
const GEHEIM = {
  LISP() { S.lisp = !S.lisp; meld(S.lisp ? 'LISP-MODUS. NUR NOCH RUNDE KLAMMERN. VIELE.' : 'ZURÜCK IN DER ZIVILISATION.', 260); Ton.fxAb('kommentar'); },
  PYTHON() { meld('KEINE KLAMMERN? DANN AUCH KEIN SPIEL. IMPORT THIS.', 260); Ton.fxAb('falsch'); },
  VIM() { Szenen.titel.vim = 1200; meld('DU BIST JETZT IN VIM. VIEL GLÜCK.', 400); Ton.fxAb('goto'); },
  EMACS() { meld('EIN SEHR GUTES BETRIEBSSYSTEM. NUR DER EDITOR FEHLT.', 260); Ton.fxAb('goto'); },
  ASTRA() { Szenen.titel.astra = 320; meld('PER ASPERA AD ASTRA. HALLO OLIVER.', 320); Ton.fxAb('stern'); },
  JOSHUA() { meld('EIN SELTSAMES SPIEL. DER SICHERSTE ZUG IST: ZUMACHEN.', 320); Ton.fxAb('koppler'); },
  BANANE() { S.affenzahn = !S.affenzahn; meld(S.affenzahn ? 'UNENDLICH LEBEN. DIE BESTENLISTE SCHAUT WEG.' : 'WIEDER STERBLICH.', 260); Ton.fxAb('banane'); },
  BROT() { S.band = !S.band; meld(S.band ? 'STIRNBAND AUS EINEM ANDEREN SPIEL ANGELEGT.' : 'STIRNBAND ABGELEGT. ES JUCKTE.', 240); Ton.fxAb('loesch', 3); },
  AFFE() { meld('UGH.', 120); Ton.fxAb('sprung'); Szenen.titel.huepf = 60; },
  SUDO() { meld('DU STEHST NICHT IN DER AFFEN-DATEI. DER VORFALL WIRD GEMELDET.', 300); Ton.fxAb('falsch'); },
  XYZZY() { meld('EINE HOHLE STIMME SAGT: ")".', 240); },
  '42'() { meld('RICHTIG. ABER WAS WAR DIE KLAMMER?', 220); Ton.fxAb('leben'); },
  WS() { los('logo'); },
  XMAS() { TAG.xmas = !TAG.xmas; meld(TAG.xmas ? 'O TANNENBAUM, O SYNTAXBAUM.' : 'BIS NÄCHSTES JAHR.', 240); Ton.stille(); Ton.musik(TAG.xmas ? 'tannenbaum' : 'titel'); },
  CHEF() { los('chef', 'titel'); },
  SYS64738() { Ton.fxAb('schalter'); los('auf'); },
};
const PFEILE = 'uuddlrlr';
function tonTasten(tasten = E.tipp) {   // 7 Ton, 8 leise, 9 Röhre, 0 Vollbild: überall gleich
  let s = null; for (const k of tasten) { if (k === '7') { Ton.schalte('an'); s = Ton.an ? 'TON AN' : 'TON AUS'; } if (k === '8') { Ton.schalte('psst'); s = Ton.psst ? 'PSST-MODUS. NEBENAN SCHLÄFT JEMAND.' : 'VOLLE LAUTSTÄRKE'; } if (k === '9') { S.crt = !S.crt; s = S.crt ? 'RÖHRE AN' : 'RÖHRE AUS'; } if (k === '0') vollbild(); }
  return s;
}
Szenen.titel = {
  start() { this.w = 0; this.buch = ''; this.pfeil = ''; this.msg = null; this.astra = 0; this.vim = 0; this.huepf = 0; this.goto = null; S.geschummelt = false; Ton.musik(TAG.xmas ? 'tannenbaum' : 'titel'); if (TAG.nacht) meld('ES IST SPÄT. DIE KLAMMERN SIND MORGEN NOCH OFFEN.', 400); if (TAG.april) meld('NEUE VERSION: ALLE KLAMMERN SIND SCHON ZU. APRIL.', 400); if (TAG.handtuch) meld('WIR HABEN AN DAS HANDTUCH GEDACHT.', 400); },
  menue() { return ['SPIEL STARTEN', 'WIE GEHT DAS?', 'BESTENLISTE', 'VORSPANN', geschafft ? (S.o2 ? 'TEMPO: -O2 (OPTIMIERT)' : 'TEMPO: -O0 (WIE GEDACHT)') : null].filter(Boolean); },
  schritt() {
    if (this.msg && --this.msg[1] <= 0) this.msg = null; if (this.astra) this.astra--; if (this.huepf) this.huepf--;
    // Ziffern, die zu GOTO 7 oder SYS64738 gehören, sind keine Schalter
    let vor = this.buch; const frei = E.tipp.filter((k) => { if (k.length === 1 && k !== ' ') vor += k.toUpperCase(); return !/(GOTO\d{1,2}|SYS(6|64|647|6473|64738))$/.test(vor); });
    const tippt = buchstabe(), m = tonTasten(frei); if (m) meld(m, 110);
    for (const k of E.tipp) if (k.length === 1 && k !== ' ') {
      this.buch = (this.buch + k.toUpperCase()).slice(-14);
      if (this.vim) { if (/:(Q|WQ|X)!?$/.test(this.buch)) { this.vim = 0; meld('DU HAST VIM VERLASSEN. NUR WENIGE SCHAFFEN DAS.', 320); Ton.fxAb('leben'); this.buch = ''; } continue; }
      for (const g in GEHEIM) if (this.buch.endsWith(g)) { this.buch = ''; GEHEIM[g](); if (szene !== this) return; break; }
      const q = this.buch.match(/GOTO(\d{0,2})$/); this.goto = q ? q[1] : null; if (q) meld(q[1] === '' ? 'GOTO WOHIN? 0 BIS 15, DANN RETURN.' : `GOTO ${q[1]}  (RETURN)`, 300);
    }
    if (this.vim) { this.vim--; if (E.n('esc') || E.weiter()) meld('NEIN. SO KOMMT MAN HIER NICHT RAUS. (:Q)', 260); if (!this.vim) meld('GUT. ICH MACH DAS FÜR DICH ZU. WIE IMMER.', 260); return; }
    if (E.n('start') && this.goto) { const n = +this.goto; this.goto = null; this.buch = ''; if (n < BILDER.length) return neuesSpiel(n); meld('?UNDEF\'D STATEMENT ERROR', 200); Ton.fxAb('falsch'); return; }
    if (tippt) return;
    for (const r of 'udlr') if (E.n(r)) { this.pfeil = (this.pfeil + r).slice(-8); if (this.pfeil === PFEILE) { meld('FALSCHES SPIEL. ABER SCHÖN, DASS DEINE FINGER ES NOCH KÖNNEN.', 320); Ton.fxAb('leben'); this.pfeil = ''; } }
    const M = this.menue(); if (E.n('d')) { this.w = (this.w + 1) % M.length; Ton.fxAb('zahl'); } if (E.n('u')) { this.w = (this.w + M.length - 1) % M.length; Ton.fxAb('zahl'); }
    if (T > 12 && E.weiter()) { Ton.fxAb('wahl'); [() => neuesSpiel(0), () => los('hilfe'), () => los('best'), () => los('auf'), () => { S.o2 = !S.o2; }][this.w](); return; }
    if (T > 1500 && !this.msg) los('demo');
  },
  male() {
    leer(); verlauf(0, 0, IW, 192, TAG.xmas ? [SCHWARZ, BLAU, BLAU, HELLBLAU] : [SCHWARZ, BLAU, LILA, LILA, HELLROT]);
    for (let i = 0; i < 60; i++) { const x = (fest(i) * 337) % IW, y = fest(i + 70) * 120; if ((T + i * 13) % 120 > 6) px(x, y, i % 4 ? HELLGRAU : WEISS); }
    if (this.astra) for (let i = 0; i < 40; i++) { const a = i * 2.4, r = (T * 2 + i * 17) % 220; text('★', 156 + Math.cos(a) * r, 80 + Math.sin(a) * r * 0.6, [GELB, WEISS, TUERKIS][i % 3]); }
    // Masten und Draht: Darauf läuft er
    poly([[0, 192], [0, 176], [70, 164], [150, 178], [240, 160], [320, 174], [320, 192]], SCHWARZ); for (const x of [16, 304]) { rect(x - 2, 128, 4, 64, SCHWARZ); rect(x - 12, 132, 24, 2, SCHWARZ); }
    const F = (j) => [WEISS, WEISS, GELB, GELB, HELLROT, HELLROT, ORANGE, ORANGE][clamp(j >> 2, 0, 7)], o = { schraeg: 0, tiefFarbe: ROT, abstand: 33 };
    logo('(KLAMMER', 26, 8, F, o); logo('AFFE', 92, 45, F, o);
    if (geschafft) logo(')', 224, 45, F, o); else { if (blink(4)) box(228, 46, 22, 30, HELLROT); }
    const M = this.menue(); M.forEach((s, i) => { schatten(s, 100, 88 + i * 13, i === this.w ? WEISS : HELLGRAU); if (i === this.w) schatten('@', 84 + (blink(3) ? 1 : 0), 88 + i * 13, GELB); });
    const x = 30 + Math.abs(((T * 1.1) % 520) - 260), r = (T * 1.1) % 520 > 260, by = 192 - (this.huepf ? Math.abs(Math.sin(this.huepf * 0.16)) * 26 : 0);
    affe(r ? 290 - (290 - x) : x, by, { blick: r ? -1 : 1, art: 'laeuft', lauf: T * 0.3, t: T }); const kx = x + (r ? 40 : -40); MALE.kaefer({ x: kx, y: 187, unten: 0 }, T, (c) => c);
    if (TAG.xmas) for (let i = 0; i < 50; i++) px((fest(i) * 320 + Math.sin(T * 0.02 + i) * 8 + 320) % 320, (fest(i + 9) * 190 + T * (0.3 + (i % 3) * 0.2)) % 190, WEISS);
    if (this.vim) { rect(0, 86, IW, 106, SCHWARZ); for (let i = 0; i < 8; i++) text('~', 4, 90 + i * 11, HELLBLAU); text(this.buch.includes(':') ? this.buch.slice(this.buch.lastIndexOf(':')) + '█' : '-- NORMAL --   (NICHTS IST NORMAL)', 4, 180, WEISS); }
    bodenMalen(); rahmenMalen(); bildVoll(); text(`HI ${String(S.hi).padStart(6, '0')}`, 32, 16, GELB); text('(C) 2026 WISSMANN + ASTRA', 152, 16, GRAU);
    if (this.msg) { const z = umbruch(this.msg[0], 46); z.forEach((s, i) => text(s, Math.round((W - s.length * 8) / 2), 242 + i * 10, HELLGRUEN)); }
    else { text(TOUCH ? 'STEUERKREUZ UND SPRUNG' : TAG.xmas && blink(7) ? 'FROHE WEIHNACHTEN! ♥' : '← →  LAUFEN   LEERTASTE  SPRINGEN', TOUCH ? 104 : TAG.xmas && blink(7) ? 112 : 56, 240, HELLBLAU); if (!TOUCH) text('7:TON  8:PSST  9:RÖHRE  0:VOLLBILD', 52, 254, DUNKELGRAU); }
  },
};

// ── 6. Btx: Hilfe und Bestenliste ──
function btx(titel, seite, preis, f = BLAU) {
  leer(); rect(0, 0, IW, 8, SCHWARZ); text('BILDSCHIRMTEXT', 0, 0, WEISS); text(preis, IW - preis.length * 8, 0, WEISS);
  rect(0, 10, IW, 22, f); text(titel, 8, 13, WEISS, 2); const F = [ROT, GELB, HELLGRUEN, TUERKIS, LILA]; for (let i = 0; i < 40; i++) rect(i * 8, 34, 7, 3, F[(i + (T >> 4)) % 5]); rect(0, 188, IW, 1, f); text(seite, IW - seite.length * 8, 192, WEISS);
}
Szenen.hilfe = {
  start() { this.s = 0; },
  schritt() { tonTasten(); if (T < 10) return; if (E.n('esc')) return los('titel'); if (E.n('l') && this.s) { this.s--; Ton.fxAb('klick'); } else if (E.weiter() || E.n('r')) { Ton.fxAb('klick'); if (++this.s > 3) los('titel'); } },
  male() {
    const s = Math.min(3, this.s), Z = (t, y, c = WEISS, x = 8) => text(t, x, y, c); btx(['SPIELREGELN', 'STEUERUNG', 'DIE ANDEREN', 'KLEINGEDRUCKTES'][s], `*1985${s + 1}#`, '0,00 DM', [BLAU, LILA, ROT, GRUEN][s]);
    if (s === 0) {
      klammerMalen(16, 52, 0, true, 'auf', 0); Z('LEUCHTET? ANFASSEN. ES KOMMT AUF', 44, WEISS, 32); Z('DEN STAPEL (UNTEN IM RAHMEN).', 54, WEISS, 32); klammerMalen(16, 76, 0, false, 'passt', T); Z('BLINKT? PASST. MACHT ZU, WAS DU', 68, WEISS, 32); Z('ZULETZT AUFGEMACHT HAST.', 78, WEISS, 32);
      klammerMalen(16, 100, 1, false, 'falsch', 0); Z('GRAU? FALSCHE REIHENFOLGE. KOSTET', 92, WEISS, 32); Z('NUR DEN BONUS, NICHT DAS LEBEN.', 102, WEISS, 32); klammerMalen(16, 124, 2, false, '', 0); Z('LEER? NOCH NICHTS OFFEN, WAS DAZU', 116, WEISS, 32); Z('PASST. EINFACH DURCHFLIEGEN.', 126, WEISS, 32);
      Z('TIEF SCHACHTELN BRINGT MEHR:', 146, GELB); Z('( ) ( ) ( )  =  100+100+100', 158, HELLGRAU); Z('( [ { } ] )  =  300+200+100', 168, HELLGRUEN); Z('WER STIRBT, DEM GEHT DER STAPEL AUF.', 178, HELLROT);
    } else if (s === 1) {
      [['← →', 'LAUFEN'], ['LEERTASTE', 'SPRINGEN. LANG = HOCH'], ['NOCHMAL', 'IN DER LUFT BREMSEN'], ['HALTEN', 'GLEITEN'], ['↓', 'DURCHFALLEN UND STURZFLUG'], ['P', 'PAUSE'], ['ESC', 'PAUSE, DANN AUFGEBEN'], ['C', 'DER CHEF KOMMT']].forEach(([a, b], i) => { Z(a, 46 + i * 12, GELB); Z(b, 46 + i * 12, WEISS, 88); });
      zeileMalen({ s: 'REM', art: 'rem', w: 24 }, { x: 8, y: 146, t: 0, weg: 0 }, false, T); Z('VERSCHWINDET UNTER DIR', 148, WEISS, 88); zeileMalen({ s: 'GOTO', art: 'goto', w: 32, still: true }, { x: 8, y: 160 }, false, 0); Z('↓ DRÜCKEN: WOANDERS', 162, WEISS, 88); zeileMalen({ s: 'SCROLL', art: 'scroll', w: 48 }, { x: 8, y: 174 }, false, 0); Z('BEWEGT SICH', 176, WEISS, 88);
    } else if (s === 2) {
      const L = [['kaefer', { unten: 0 }], ['kringel', { v: 1 }], ['semikolon', { ph: 'da' }], ['zeiger', { ph: 'fliegt', dx: 1, dy: 0 }], ['cursor', { t: T % 30 }], ['rekursion', { st: 1 }], ['wettlauf', null], ['spaghetti', { a: 0, spur: [] }]];
      L.forEach(([a, g], i) => { const y = 50 + i * 17; if (g) MALE[a]({ ...g, x: 16, y, v: g.v || 1 }, T, (c) => c); else { umriss(() => disc(16, y, 7, HELLROT)); text('A', 12, y - 3, SCHWARZ); } Z(GEGNER[a].name, y - 7, GELB, 32); Z(GEGNER[a].text, y + 1, HELLGRAU, 32); });
    } else {
      dingMalen({ art: 'kom', x: 18, y: 54, t: 0 }, T); Z('KOMMENTIERT ALLE GEGNER AUS.', 46, WEISS, 36); Z('DANN: ANFASSEN UND LÖSCHEN.', 56, WEISS, 36); dingMalen({ art: 'banane', x: 18, y: 82, t: 0 }, T); Z('AB TIEFE 5. DREI STÜCK = 1 LEBEN.', 74, WEISS, 36); Z('AFFEN RECHNEN NICHT DEZIMAL.', 84, WEISS, 36);
      Z('NACH 75 SEKUNDEN KOMMT DER CURSOR.', 104, HELLROT); Z('DER CHEF FRAGT, OB ES SCHON LÄUFT.', 114, HELLROT);
      Z('EIN EIGENSTÄNDIGES SPIEL IM GEIST DER', 134, HELLGRAU); Z('EIN-BILDSCHIRM-SPIELE DER ACHTZIGER.', 144, HELLGRAU); Z('KEIN NACHBAU. DIE KLAMMERN SIND', 154, HELLGRAU); Z('VON UNS. DIE FEHLER AUCH.', 164, HELLGRAU);
    }
    Z('← →  BLÄTTERN   ESC  ZURÜCK', 192, GELB, 0); rahmenMalen();
  },
};
Szenen.best = {
  start(neu = -1) { this.neu = neu; },
  schritt() { tonTasten(); if (T > 10 && (E.weiter() || E.n('esc'))) { Ton.fxAb('klick'); los('titel'); } },
  male() { btx('BESTENLISTE', '*8472#', '0,05 DM', LILA); bestenliste.slice(0, 8).forEach(([n, p], i) => { const c = i === this.neu && blink(3) ? WEISS : [GELB, HELLGRUEN, TUERKIS, WEISS, HELLGRAU, HELLGRAU, GRAU, GRAU][i]; text(`${i + 1}  ${n}  ${(n === 'NUL' && !p ? ' ZEIGT INS LEERE' : ' ' + p).padStart(23, '.')}`, 40, 50 + i * 16, c); }); text('EINE TASTE  ZURÜCK', 0, 192, GELB); rahmenMalen(); },
};

// ── 7. Der Chef kommt ──
Szenen.chef = {
  start(zurueck) { this.z = zurueck; Ton.stille(); },
  schritt() { if (T > 8 && (E.tipp.length || E.weiter() || E.n('esc'))) { const z = this.z; if (z === 'titel') los('titel'); else { szene = Szenen.spiel; T = 0; szene.pause = true; } } },
  male() {
    leer(); rect(0, 0, IW, 18, HELLGRAU); text('D9 (V) SUMME(D3...D8', 2, 1, SCHWARZ); text('C! 24', 276, 1, SCHWARZ); text('UMSATZPLANUNG BANANEN', 2, 10, SCHWARZ);
    'ABCDE'.split('').forEach((c, i) => { rect(24 + i * 60, 20, 59, 9, GRAU); text(c, 50 + i * 60, 21, WEISS); }); for (let i = 1; i < 17; i++) { rect(0, 20 + i * 10, 22, 9, GRAU); text(String(i).padStart(2), 2, 21 + i * 10, WEISS); }
    const Z = [['', 'Q1', 'Q2', 'Q3', 'Q4'], [], ['KRUMM', '1024', '2048', '4096', '8192'], ['GERADE', '0', '0', '1', '0'], ['REIF', '64', '128', '256', '512'], ['WEG', '-', '-', '?', '!'], ['AFFEN', '1', '1', '2', '3'], ['KAFFEE', '999', '999', '999', 'ERR'], ['SUMME', '2088', '3176', '5354', 'JA']];
    Z.forEach((r, j) => r.forEach((s, i) => { if (s) text(s, i ? 24 + i * 60 + 56 - s.length * 8 : 26, 31 + j * 10, HELLGRUEN); })); if (blink(4)) box(204, 110, 59, 10, WEISS); text('SEHR WICHTIG. BITTE NICHT STÖREN.', 2, 190, HELLGRUEN); rahmenMalen();
  },
};
