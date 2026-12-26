// ─── Das Spiel als Szene: Welt rechnen, Ereignisse hörbar und sichtbar machen ─
const TODESMELDUNG = {
  kaefer: 'ES WAR KEIN FEATURE.', kringel: 'ABBRUCH NACH UNENDLICH VIELEN RUNDEN.', semikolon: '";" ERWARTET. ABER NICHT DORT.', zeiger: 'NULLZEIGER-AUSNAHME. ER ZEIGTE AUF DICH.',
  cursor: 'MARKIERT. GELÖSCHT.', rekursion: 'STAPELÜBERLAUF. SIEHE: STAPELÜBERLAUF.', wettlauf: 'DEADLOCK. IN ALLEN SPRACHEN.', spaghetti: 'IM SPAGHETTICODE VERHEDDERT. AL DENTE.', auge: 'OW-9000: DAS WAR MENSCHLICHES VERSAGEN.',
};
const NEU_AB = { 0: 'kaefer', 2: 'kringel', 3: 'semikolon', 5: 'zeiger', 7: 'cursor', 9: 'rekursion', 11: 'wettlauf', 12: 'spaghetti', 15: 'auge' };
const LOB = ['0 FEHLER, 0 WARNUNGEN. VERDÄCHTIG.', 'LÄUFT. BEIM ERSTEN MAL. NIEMAND GLAUBT DIR.', 'SAUBER. DAS HÄLT MINDESTENS BIS MONTAG.', 'SO STAND DAS NICHT IM HANDBUCH. GUT.'];
const TADEL = ['LÄUFT. BITTE NICHT HINEINSEHEN.', 'KOMPILIERT. WARUM, KLÄREN WIR SPÄTER.', 'WARNUNGEN SIND NUR MEINUNGEN.', 'AUF MEINEM RECHNER GING ES.'];

function neuesSpiel(bild = 0) {
  Object.assign(S, { score: 0, leben: 3, bild, kette: 0, energie: 0, bananen: 0, naechstesLeben: 0, fehler: 0, tiefste: 0, tode: 0, ticks: 0 });
  S.geschummelt = S.affenzahn || S.lisp || bild > 0; los('spiel');
}

const Anzeige = {   // Rahmen oben und unten. Sprites im Rahmen waren früher schwarze Kunst.
  male(w, sz) {
    rahmenMalen(); bildVoll();
    text(String(S.score + w.punkte).padStart(6, '0'), 32, 12, WEISS); text('HI ' + String(Math.max(S.hi, S.score + w.punkte)).padStart(6, '0'), 156, 12, GRAU);
    text(`0X${w.nr.toString(16)} ${BILDER[w.nr].datei}`, 32, 23, HELLBLAU);
    if (S.affenzahn) text('@ ∞'.replace('∞', '~'), 320, 12, HELLROT); else for (let i = 0; i < Math.min(6, w.leben - 1); i++) text('@', 344 - i * 10, 12, HELLROT);
    for (let i = 0; i < S.bananen; i++) bild(BANANE, 340 - i * 14, 23);
    // Stapel
    const n = w.stapel.length, kl = BILDER[w.nr].kl;
    for (let i = 0; i < STAPEL_MAX; i++) { rect(32 + i * 15, 256, 12, 1, i < n ? HELLGRAU : DUNKELGRAU); if (i < n) klBild(klArt(w, kl[w.stapel[i]]), true, 38 + i * 15, 246, () => (i === n - 1 ? KL_FARBE[klArt(w, kl[w.stapel[i]])] : GRAU)); }
    if (n) { const a = klArt(w, kl[w.stapel[n - 1]]); text('→', 156, 243, blink(3) ? WEISS : GRAU); klBild(a, false, 174, 246, () => (blink(3) ? WEISS : KL_FARBE[a])); }
    if (w.kette > 1) text(`KETTE ${w.kette}`, 196, 243, w.kette >= 20 ? GELB : HELLGRAU);
    // Vorrat für den nächsten Kommentar
    text('//', 280, 243, w.kom ? (blink(2) ? WEISS : HELLGRUEN) : HELLGRUEN); const v = w.kom ? w.kom / KOMMENTAR_DAUER : Math.min(1, w.energie / ENERGIE_MAX); rect(300, 243, 52, 8, DUNKELGRAU); rect(301, 244, 50, 6, SCHWARZ); rect(301, 244, Math.round(50 * v), 6, w.kom ? WEISS : HELLGRUEN);
    if (sz.zeile) text(sz.zeile[0], Math.round((W - sz.zeile[0].length * 8) / 2), 260, sz.zeile[2] || GRAU);
  },
};

Szenen.spiel = {
  start(demo) {
    this.demo = demo || null; const nr = demo ? demo.nr : S.bild;
    this.w = neueWelt(nr, demo ? {} : { leben: S.leben, kette: S.kette, energie: S.energie, o2: S.o2, lisp: S.lisp, affenzahn: S.affenzahn });
    this.teile = []; this.zettel = []; this.wackel = 0; this.pause = false; this.ende = 0; this.bericht = null; this.lauf = 0; this.dreh = 0; this.i = 0;
    const b = BILDER[nr]; this.zeile = [b.witz, 260, HELLGRAU]; this.danach = NEU_AB[nr] ? [`NEU: ${GEGNER[NEU_AB[nr]].name}. ${GEGNER[NEU_AB[nr]].text}`, 320, GELB] : null;
    if (!demo) Ton.musik(b.musik);
  },
  anhalten() { this.pause = true; T = 0; E.weg = false; Ton.ruhe(true); },
  // Wer gerade stirbt oder abrechnet, wird angehalten, sobald wieder gespielt wird: siehe E.weg in schritt()
  fokusWeg() { if (szene === this && !this.demo && !this.pause && this.w.status === 'spiel') this.anhalten(); },
  uebernehmen() { const w = this.w; S.score += w.punkte; w.punkte = 0; S.fehler += w.fehler; S.tode += w.tode; S.tiefste = Math.max(S.tiefste, w.tiefste); },
  sag(s, t = 150, c = HELLGRAU) { this.zeile = [s, t, c]; this.danach = null; },
  funken(x, y, c, n = 10, v = 2) { for (let i = 0; i < n; i++) { const a = rnd(6.28), q = 0.5 + rnd(v); this.teile.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 0.5, t: 14 + irnd(16), c: Array.isArray(c) ? pick(c) : c }); } },
  schritt() {
    const w = this.w;
    if (this.demo) { if (E.weiter() || E.n('esc') || E.tipp.length) return los('titel'); }
    else {
      if (E.weg && !this.pause && w.status === 'spiel') this.anhalten();
      const m = tonTasten(); if (m) this.sag(m, 90);
      if (this.pause) { if (E.n('esc')) { this.uebernehmen(); return this.schluss(); } if (T > 8 && (E.n('pause') || E.weiter())) { this.pause = false; w.alt = 15; Ton.musik(w.kom ? 'kommentar' : BILDER[w.nr].musik); } return; }
      if (E.tipp.some((k) => k === 'c' || k === 'C') && w.status === 'spiel') return los('chef', 'spiel');
      if ((E.n('pause') || E.n('esc')) && w.status === 'spiel') { this.anhalten(); Ton.fxAb('klick'); return; }
    }
    if (this.zeile && --this.zeile[1] <= 0) { this.zeile = this.danach; this.danach = null; }
    this.teile = this.teile.filter((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.09; return --p.t > 0; });
    this.zettel = this.zettel.filter((z) => { z.y -= 0.45; return --z.t > 0; }); if (this.wackel) this.wackel--;
    if (this.bericht) return this.berichtSchritt();
    schritt(w, this.demo ? this.demo.b[this.i++] || 0 : E.bits());
    for (const e of w.ev.slice()) this.ereignis(e, w);
    const p = w.p; if (p.boden > -2) { this.lauf += Math.abs(p.vx) * 0.22; this.dreh = Math.abs(this.dreh) < 0.02 ? 0 : this.dreh * 0.7; } else this.dreh += p.gleitet ? 0.075 : 0.018;
    if (this.dreh > 1) this.dreh -= 1;
    if (p.gleitet && T % 5 === 0) this.teile.push({ x: p.x + rnd(16) - 8, y: p.y - 20, vx: 0, vy: 0.5, t: 8, c: WEISS });
    if (!this.demo) {
      if (w.status === 'spiel') S.ticks++;
      if (p.still === 420) this.sag('DER AFFE WARTET AUF EINGABE.', 200);
      const pkt = S.score + w.punkte; if (S.naechstesLeben < LEBEN_BEI.length && pkt >= LEBEN_BEI[S.naechstesLeben]) { const g = LEBEN_BEI[S.naechstesLeben++]; w.leben++; Ton.fxAb('leben'); this.sag(g === 64738 ? 'SYS 64738: RESET FÜR DEN AFFEN. +1 LEBEN' : `${g} PUNKTE. +1 LEBEN`, 200, GELB); }
    }
    if (w.status === 'fertig' && ++this.ende > 45) { if (this.demo) return los('titel'); this.auswerten(); }
    if (w.status === 'vorbei') { if (this.demo) return los('titel'); this.uebernehmen(); this.schluss(); }
    if (this.demo && T > 1900) los('titel');
  },
  ereignis(e, w) {
    if (!this.demo) Ton.fxAb(e.n, e.n === 'auf' || e.n === 'zu' ? e.tiefe : e.n === 'loesch' ? w.komSerie : undefined);
    const auf = (s, c) => this.zettel.push({ s, x: e.x, y: e.y - 14, t: 45, c });
    switch (e.n) {
      case 'auf': this.funken(e.x, e.y, KL_FARBE[klArt(w, e)], 5, 1.2); if (e.tiefe === STAPEL_MAX) this.sag('STAPEL VOLL. ERST MAL WAS ZUMACHEN.', 160, HELLROT); break;
      case 'zu': this.funken(e.x, e.y, [KL_FARBE[klArt(w, e)], WEISS], 7 + e.tiefe * 3, 1.5 + e.tiefe * 0.3); auf('+' + e.pkt, e.tiefe >= 4 ? GELB : WEISS); if (e.tiefe === 6) this.sag('TIEFE 6. LISP-PROGRAMMIERER NICKEN ANERKENNEND.', 180, GELB); break;
      case 'falsch': this.funken(e.x, e.y, [GRAU, HELLGRAU], 8, 1.4); auf('?SYNTAX', HELLROT); this.sag('FALSCHE REIHENFOLGE. DIE KETTE REISST.', 150, HELLROT); break;
      case 'sprung': case 'landen': for (const q of [-1, 1]) this.teile.push({ x: e.x + q * 4, y: e.y - 1, vx: q * 0.8, vy: -0.4, t: 9, c: GRAU }); break;
      case 'bremse': for (const q of [-1, 0, 1]) this.teile.push({ x: e.x + q * 5, y: e.y + 1, vx: q * 0.4, vy: 1, t: 9, c: WEISS }); break;
      case 'kommentar': this.sag('/* ALLE GEGNER AUSKOMMENTIERT. LÖSCHEN! */', 240, HELLGRUEN); if (!this.demo) Ton.musik('kommentar'); break;
      case 'kommentarEnde': if (!this.demo) Ton.musik(BILDER[w.nr].musik); break;
      case 'loesch': this.funken(e.x, e.y, [HELLGRUEN, WEISS, GRUEN], 18, 2.6); auf('+' + e.pkt, HELLGRUEN); break;
      case 'banane': this.funken(e.x, e.y, [GELB, WEISS], 14, 2); auf('+500', GELB); if (!this.demo && ++S.bananen >= 3) { S.bananen = 0; w.leben++; Ton.fxAb('leben'); this.sag('DREI BANANEN. +1 LEBEN', 180, GELB); } break;
      case 'goto': case 'goto2': this.funken(e.x, e.y - 8, [LILA, HELLROT, WEISS], 14, 2); break;
      case 'weg': for (let i = -e.w / 2; i < e.w / 2; i += 5) this.teile.push({ x: e.x + i, y: e.y + 4, vx: rnd(0.6) - 0.3, vy: rnd(0.5), t: 22, c: GRUEN }); break;
      case 'tot': this.wackel = 14; this.funken(e.x, e.y - 8, [HELLROT, ORANGE, WEISS], 24, 2.8); this.sag(TODESMELDUNG[e.art], 190, HELLROT); break;
      case 'hetze': this.sag('DER CHEF FRAGT, OB ES SCHON LÄUFT.', 240, HELLROT); break;
      case 'fertig': if (!this.demo) { Ton.stille(); Ton.musik('fertig'); } for (const k of BILDER[w.nr].pl.keys()) this.funken(w.pl[k].x + BILDER[w.nr].pl[k].w / 2, w.pl[k].y, [GELB, WEISS], 5, 1.5); this.zeile = null; break;
    }
  },
  auswerten() {
    const w = this.w, sek = Math.floor(w.t / 50), rein = w.fehler === 0;
    this.bericht = { t: 0, z: [['KLAMMERPAARE', w.ks.length / 2, 0], ['TIEFSTE EBENE', w.tiefste, w.tiefste * 200], ['WARNUNGEN', w.fehler, rein ? 2000 : 0], [`LAUFZEIT ${sek} S`, '', Math.max(0, 60 - sek) * 25]], spruch: rein ? (w.tiefste >= 7 ? 'SO TIEF SCHACHTELT SONST NUR LISP.' : LOB[w.nr & 3]) : TADEL[w.nr & 3], n: 0 };
    this.uebernehmen();
  },
  berichtSchritt() {
    const b = this.bericht; b.t++;
    if (b.t % 22 === 12 && b.n < b.z.length) { S.score += b.z[b.n][2]; b.n++; Ton.fxAb('zeile'); }
    const skip = E.weiter(); if (skip && b.n < b.z.length) { while (b.n < b.z.length) S.score += b.z[b.n++][2]; Ton.fxAb('zeile'); b.t = 120; return; }
    if ((skip && b.t > 20) || b.t > 330) { const w = this.w; S.leben = w.leben; S.kette = w.kette; S.energie = w.energie; if (++S.bild >= BILDER.length) los('ende'); else los('spiel'); }
  },
  schluss() { Ton.stille(); S.hi = Math.max(S.hi, S.geschummelt ? 0 : S.score); los('vorbei', this.w.nr); },
  male() {
    const w = this.w, b = BILDER[w.nr], p = w.p, fertig = w.status === 'fertig'; rahmen = w.kom ? DUNKELGRAU : SCHWARZ;
    fb.fill(0); kulisse(w.nr); bildInnen(this.wackel ? irnd(5) - 2 : 0, this.wackel ? irnd(5) - 2 : 0); bodenMalen();
    if (TAG.xmas && w.nr === 0) for (let i = 0; i < 24; i++) px(30 + fest(i) * 72, 24 + (fest(i + 9) * 62 + T * 0.4) % 62, HELLGRAU);
    b.pl.forEach((d, i) => zeileMalen(d, w.pl[i], fertig, T));
    b.kl.forEach((k, i) => { const z = klZustand(w, i); if (z !== 'weg') klammerMalen(k.x, k.y, klArt(w, k), k.auf, z, T, i); });
    if (!fertig) for (const d of w.dinge) dingMalen(d, T);
    if (!fertig) for (const g of w.g) if (!(w.ruhe > 0 && (T >> 1) & 1)) gegnerMalen(g, T, w);
    if (!(w.schutz && (T >> 1) & 1)) affe(p.x, p.y, { blick: p.blick, t: T, art: w.status === 'tot' ? 'tot' : fertig ? 'jubelt' : p.boden < -1 ? 'springt' : p.still > 420 ? 'schlaeft' : Math.abs(p.vx) > 0.3 ? 'laeuft' : 'steht', lauf: this.lauf, dreh: p.boden < -1 ? this.dreh : 0 });
    if (p.still > 420) schatten('Z', p.x + 8 + (T >> 4) % 3, p.y - 24 - ((T >> 2) % 10), WEISS);
    // Welche Klammer passt gerade? Schwebt klein über dem Kopf, damit der Blick beim Affen bleiben darf.
    if (w.stapel.length && w.status === 'spiel') { const a = klArt(w, b.kl[w.stapel[w.stapel.length - 1]]), y = p.y < 34 ? p.y + 3 : p.y - 31; umriss(() => text(ART_ZU[a], Math.round(p.x) - 4, Math.round(y), KL_FARBE[a])); }
    for (const q of this.teile) px(q.x, q.y, q.c);
    for (const z of this.zettel) { const x = clamp(z.x - z.s.length * 4, 0, IW - z.s.length * 8); umriss(() => text(z.s, x, Math.max(1, z.y), z.c)); }
    if (w.t < 80 && !this.demo) { const s = b.name, br = Math.max(s.length * 16, 96) + 16, x = (IW - br) / 2, y = 84; rect(x, y, br, 34, SCHWARZ); box(x, y, br, 34, HELLBLAU); mitte(s, y + 6, WEISS, br > 330 ? 1 : 2); mitte(`BILD 0X${w.nr.toString(16)} VON 0XF${S.o2 ? '  -O2' : ''}`, y + 24, HELLBLAU); }
    if (this.bericht) this.berichtMalen();
    if (this.pause) this.pauseMalen();
    if (this.demo && blink(5)) mitteS('VORFÜHRUNG', 6, WEISS);
    Anzeige.male(w, this);
  },
  berichtMalen() {
    const b = this.bericht, x = 32, y = 44, br = 256, h = 112; rect(x, y, br, h, SCHWARZ); box(x, y, br, h, HELLGRUEN); rect(x, y, br, 12, GRUEN); text(BILDER[this.w.nr].datei + ' ÜBERSETZT', x + 6, y + 2, WEISS);
    b.z.slice(0, b.n).forEach(([n, a, p], i) => { text(n, x + 10, y + 20 + i * 13, HELLGRAU); text(String(a), x + 128, y + 20 + i * 13, WEISS); if (p) text('+' + p, x + br - 12 - String(p).length * 8 - 8, y + 20 + i * 13, GELB); });
    if (b.n === b.z.length) { umbruch(b.spruch, 30).forEach((s, i) => text(s, x + 10, y + 78 + i * 10, HELLGRUEN)); if (blink(4)) rect(x + 10, y + 100, 8, 8, HELLGRUEN); }
  },
  pauseMalen() {
    const w = this.w, x = 56, y = 40, Z = [['AFFE.X', w.p.x.toFixed(1)], ['AFFE.Y', w.p.y.toFixed(1)], ['STAPEL', w.stapel.map((i) => ART_AUF[klArt(w, BILDER[w.nr].kl[i])]).join('') || 'LEER'], ['KETTE', w.kette], ['WARNUNGEN', w.fehler], ['LAUFZEIT', (w.t / 50).toFixed(1) + ' S'], ['MUT', 'UNDEFINED']];
    rect(x, y, 208, 122, SCHWARZ); box(x, y, 208, 122, HELLROT); rect(x, y, 208, 12, ROT); text('● HALTEPUNKT'.replace('●', '★'), x + 6, y + 2, WEISS); Z.forEach(([a, b], i) => { text(a, x + 10, y + 18 + i * 10, HELLGRAU); text(String(b), x + 104, y + 18 + i * 10, WEISS); }); text('P    WEITER', x + 10, y + 96, HELLGRUEN); text('ESC  AUFGEBEN', x + 10, y + 107, HELLROT);
  },
};

// ── Vorführung: abgespielte Tastendrücke, wie früher auf dem Automaten ──
Szenen.demo = { start() { this.n = ((this.n ?? -1) + 1) % DEMO.length; const d = DEMO[this.n]; S.score = 0; S.bananen = 0; los('spiel', { nr: d.nr, b: auspacken(d.s) }); }, schritt() {}, male() {} };

// ── Spielende und Eintrag ──
Szenen.vorbei = {
  start(nr) { this.nr = nr; Ton.musik('vorbei'); },
  schritt() { if ((T > 30 && E.weiter()) || T > 500) { const r = bestenliste.findIndex(([, p]) => S.score > p); if (!S.geschummelt && S.score > 0 && (r >= 0 || bestenliste.length < 8)) los('eintrag', r < 0 ? bestenliste.length : r); else los('titel'); } },
  male() { leer(); const Z = [['?OUT OF AFFEN ERROR IN ' + BILDER[this.nr].datei, HELLROT], ['', 0], [`${S.score} PUNKTE`, WEISS], [`TIEFSTE EBENE ${S.tiefste}, ${S.fehler} WARNUNGEN`, HELLGRAU], ['', 0], [S.geschummelt ? 'TESTLAUF. ZÄHLT NICHT, WAR ABER SCHÖN.' : 'NOCH OFFEN: MINDESTENS EINE KLAMMER.', HELLGRAU], ['', 0], ['READY.', WEISS]]; Z.forEach(([s, c], i) => { if (T > i * 12) text(s, 8, 40 + i * 12, c); }); if (T > 96 && blink(4)) rect(8, 136, 8, 8, WEISS); affe(290, 192, { art: 'schlaeft', t: T, blick: -1 }); bodenMalen(); rahmenMalen(); },
};
Szenen.eintrag = {
  Z: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@♥()',
  start(r = 0) { this.r = r; this.n = (Speicher.lies('name', 'AFF') + 'AFF').slice(0, 3).split('').map((c) => Math.max(0, this.Z.indexOf(c))); this.i = 0; Ton.musik('leise'); },
  schritt() {
    for (const k of E.tipp) if (k.length === 1 && k !== ' ' && this.i < 3) { const j = this.Z.indexOf(k.toUpperCase()); if (j >= 0) { this.n[this.i++] = j; Ton.fxAb('klick'); } } else if (k === 'Backspace' && this.i) this.i--;
    if (!E.tipp.some((k) => k.length === 1 && k !== ' ')) { const L = this.Z.length; if (this.i < 3) { if (E.n('u')) { this.n[this.i] = (this.n[this.i] + 1) % L; Ton.fxAb('zahl'); } if (E.n('d')) { this.n[this.i] = (this.n[this.i] + L - 1) % L; Ton.fxAb('zahl'); } } if (E.n('l') && this.i) this.i--; if (E.n('r') && this.i < 3) this.i++; if (T > 10 && E.weiter()) { Ton.fxAb('wahl'); if (this.i < 2 && !E.n('start')) this.i++; else this.i = 9; } }
    if (this.i === 9 && (S.geschummelt || !(S.score > 0))) return los('titel');   // über die Hintertür: ansehen ja, eintragen nein
    if (this.i === 9) { const s = this.n.map((j) => this.Z[j]).join(''); Speicher.schreib('name', s); bestenliste.splice(this.r, 0, [s, S.score]); bestenliste.length = Math.min(8, bestenliste.length); Speicher.schreib('best', bestenliste); S.hi = bestenliste[0][1]; los('best', this.r); }
  },
  male() { btx('GÄSTEBUCH', '*8472#', '0,05 DM', GRUEN); mitte(`${S.score} PUNKTE. PLATZ ${this.r + 1}.`, 56, WEISS); mitte('BITTE MIT DREI BUCHSTABEN UNTERSCHREIBEN', 72, HELLGRAU); this.n.forEach((j, i) => { text(this.Z[j], 112 + i * 34, 100, i === this.i && blink(3) ? WEISS : GELB, 3); if (i === this.i) rect(112 + i * 34, 128, 24, 2, HELLROT); }); mitte('↑ ↓ WÄHLEN, SPRUNG = WEITER', 156, HELLGRAU); rahmenMalen(); },
};
