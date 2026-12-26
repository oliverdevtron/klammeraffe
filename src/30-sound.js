// ─── Klang ───────────────────────────────────────────────────────────────────
// Alles entsteht live per Web Audio. Vorbild ist der Soundchip von damals:
// Pulswelle mit wandernder Breite, Dreieck, Sägezahn, Rauschen, Filter und Arpeggios im 50-Hz-Takt.
const NOTEN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function hz(n) {   // 'A4', 'D#5', 'Bb3'
  let i = 1, s = NOTEN[n[0]];
  if (n[i] === '#') { s++; i++; } else if (n[i] === 'b') { s--; i++; }
  return 440 * 2 ** ((s + 12 * (parseInt(n.slice(i), 10) + 1) - 69) / 12);
}

const Ton = {
  ctx: null, an: Speicher.lies('ton', true), psst: Speicher.lies('psst', false), song: null, waves: {},
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = (this.ctx = new AC());
    this.master = c.createGain(); this.pegel();
    const komp = c.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 5;
    this.master.connect(komp); komp.connect(c.destination);
    this.fx = c.createGain(); this.fx.gain.value = 0.55; this.fx.connect(this.master);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
    let v = 0; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }   // gehaltene Zufallswerte rauschen körniger
    this.rausch = n;
    if (this.wunsch) { const w = this.wunsch; this.wunsch = null; this.musik(w); }
  },
  pegel() { if (this.master) this.master.gain.value = !this.an ? 0 : this.psst ? 0.12 : 0.6; },
  schalte(was) { this[was] = !this[was]; Speicher.schreib(was === 'an' ? 'ton' : was, this[was]); this.pegel(); },
  puls(d) {
    if (!this.waves[d]) {
      const N = 40, re = new Float32Array(N), im = new Float32Array(N);
      for (let n = 1; n < N; n++) { re[n] = (2 / (n * Math.PI)) * Math.sin(2 * Math.PI * n * d); im[n] = (2 / (n * Math.PI)) * (1 - Math.cos(2 * Math.PI * n * d)); }
      this.waves[d] = this.ctx.createPeriodicWave(re, im);
    }
    return this.waves[d];
  },
  // Ein Ton. f2: Zielfrequenz, w: 'p' (Puls, Breite d), 'sawtooth', 'triangle', 'square'
  t({ f, f2, w = 'p', d = 0.5, at = 0, dur = 0.1, v = 0.3, a = 0.003, aus = this.fx, arp, vib, cut }) {
    if (!this.ctx) return;
    const c = this.ctx, t0 = Math.max(c.currentTime, at || c.currentTime), o = c.createOscillator(), g = c.createGain();
    if (w === 'p') o.setPeriodicWave(this.puls(d)); else o.type = w;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    if (arp) for (let i = 0, t = t0; t < t0 + dur; i++, t += 0.02) o.frequency.setValueAtTime(f * 2 ** (arp[i % arp.length] / 12), t);
    if (vib && dur > 0.22) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6; lg.gain.setValueAtTime(0, t0 + 0.15); lg.gain.linearRampToValueAtTime(f * vib, t0 + 0.35); l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.setValueAtTime(v, t0 + Math.max(a, dur * 0.55)); g.gain.linearRampToValueAtTime(0, t0 + dur);
    if (cut) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 7; fl.frequency.setValueAtTime(cut[0], t0); fl.frequency.exponentialRampToValueAtTime(cut[1], t0 + dur); o.connect(fl); fl.connect(g); } else o.connect(g);
    g.connect(aus); o.start(t0); o.stop(t0 + dur + 0.03);
  },
  // Pulsweitenmodulation: Sägezahn minus verzögerter Sägezahn, die Verzögerung wandert
  pwm(f, at, dur, v, aus) {
    const c = this.ctx, o = c.createOscillator(), dl = c.createDelay(0.05), inv = c.createGain(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), vb = c.createOscillator(), vg = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; dl.delayTime.value = 0.38 / f; l.frequency.value = 0.9; lg.gain.value = 0.22 / f; inv.gain.value = -1;
    vb.frequency.value = 5.6; vg.gain.setValueAtTime(0, at + 0.18); vg.gain.linearRampToValueAtTime(f * 0.009, at + 0.4); vb.connect(vg); vg.connect(o.frequency);
    l.connect(lg); lg.connect(dl.delayTime); o.connect(g); o.connect(dl); dl.connect(inv); inv.connect(g);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.008); g.gain.linearRampToValueAtTime(v * 0.6, at + dur * 0.7); g.gain.linearRampToValueAtTime(0, at + dur);
    g.connect(aus); for (const q of [o, l, vb]) { q.start(at); q.stop(at + dur + 0.05); }
  },
  r({ f = 2000, f2, q = 1, typ = 'bandpass', at = 0, dur = 0.1, v = 0.3, aus = this.fx }) {
    if (!this.ctx) return;
    const c = this.ctx, t0 = Math.max(c.currentTime, at || c.currentTime), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.rausch; s.loop = true; fl.type = typ; fl.Q.value = q; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(aus); s.start(t0, rnd(0.9)); s.stop(t0 + dur + 0.02);
  },
  fxAb(n, x) { const f = FX[n]; if (f && this.ctx) f(this, this.ctx.currentTime, x); },

  // ── Musik ──
  musik(name) {
    if (!this.ctx) { this.wunsch = name; return; }
    if (this.song && this.song.name === name) { if (this.ruht) this.ruhe(false); return; }
    this.stille();
    const q = MUSIK[name]; if (!q) return;
    const g = this.ctx.createGain(); g.gain.value = q.v || 0.5; g.connect(this.master);
    const s = { name, g, q, plan: new Map(), len: 0, i: 0, next: this.ctx.currentTime + 0.06, dt: 60 / q.bpm / 4 };
    const add = (i, e) => { if (!s.plan.has(i)) s.plan.set(i, []); s.plan.get(i).push(e); };
    for (const sp of ['lead', 'zwei', 'arp', 'bass']) if (q[sp]) {
      let i = 0;
      for (const tok of q[sp].split(/[\s|]+/).filter(Boolean)) { const [n, l] = tok.split(':'); const L = +l || 1; if (n !== '-') add(i, { sp, n, l: L }); i += L; }
      s.len = Math.max(s.len, i);
    }
    if (q.wurzel) q.wurzel.split(' ').forEach((w, takt) => { [0, 0, 12, 0, 0, 12, 7, 12].forEach((o, k) => add(takt * 16 + k * 2, { sp: 'bass', n: w, o, l: 2 })); });
    if (q.drum) for (let i = 0; i < s.len; i++) { const z = q.drum[i % q.drum.length]; if (z !== '-') add(i, { sp: 'drum', n: z, l: 1 }); }
    this.song = s;
  },
  // Pause: Das Stück hält an und geht später an derselben Stelle weiter
  ruhe(an) {
    if (!this.song) return; const g = this.song.g.gain, t = this.ctx.currentTime; this.ruht = an;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(an ? 0 : this.song.q.v || 0.5, t + 0.05);
  },
  stille() {
    this.ruht = false;
    if (!this.song) return; const g = this.song.g, t = this.ctx.currentTime; this.song = null; this.wunsch = null;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.06); setTimeout(() => g.disconnect(), 400);
  },
  takt() {   // wird jedes Bild aufgerufen und plant ein kleines Stück voraus
    const s = this.song; if (!s || this.ruht || !this.ctx || this.ctx.state !== 'running') return;
    const jetzt = this.ctx.currentTime; if (s.next < jetzt - 0.3) s.next = jetzt + 0.03;
    while (s.next < jetzt + 0.18) {
      if (s.i >= s.len) { if (s.q.einmal) { this.song = null; return; } s.i = 0; }
      for (const e of s.plan.get(s.i) || []) this.note(e, s, s.next, e.l * s.dt);
      s.i++; s.next += s.dt;
    }
  },
  note(e, s, at, dur) {
    const aus = s.g;
    if (e.sp === 'lead') this.pwm(hz(e.n), at, dur * 0.96, 0.2, aus);
    else if (e.sp === 'zwei') this.t({ f: hz(e.n), d: 0.25, at, dur: dur * 0.9, v: 0.13, aus, vib: 0.008 });
    else if (e.sp === 'bass') this.t({ f: hz(e.n) * 2 ** ((e.o || 0) / 12), w: 'sawtooth', at, dur: dur * 0.92, v: 0.34, aus, cut: [900, 220] });
    else if (e.sp === 'arp') { const m = e.n.slice(-1); this.t({ f: hz(e.n.slice(0, -1)), d: 0.125, at, dur: dur * 0.97, v: 0.1, aus, arp: m === 'm' ? [0, 3, 7, 12] : m === 'o' ? [0, 3, 6, 9] : [0, 4, 7, 12] }); }
    else if (e.n === 'k') { this.t({ f: 160, f2: 38, w: 'triangle', at, dur: 0.13, v: 0.7, aus }); this.r({ f: 900, at, dur: 0.02, v: 0.25, aus }); }
    else if (e.n === 's') { this.r({ f: 1900, q: 0.6, at, dur: 0.12, v: 0.42, aus }); this.t({ f: 220, f2: 110, w: 'triangle', at, dur: 0.07, v: 0.4, aus }); }
    else if (e.n === 'h') this.r({ f: 7000, typ: 'highpass', at, dur: 0.035, v: 0.13, aus });
  },
};

// Klammern klingen: Jede Tiefe hat ihren Ton. Aufmachen steigt die Leiter hinauf, richtig Zumachen
// kommt dieselbe Leiter wieder herunter. Gute Verschachtelung ist also immer ein kleines Palindrom.
const LEITER = ['C4', 'E4', 'G4', 'A4', 'C5', 'E5', 'G5', 'A5'];
const FX = {
  auf: (s, t, n = 1) => { const f = hz(LEITER[clamp(n - 1, 0, 7)]); s.t({ f, d: 0.25, dur: 0.09, v: 0.24 }); s.t({ f: f * 1.5, d: 0.125, at: t + 0.04, dur: 0.07, v: 0.12 }); },
  zu: (s, t, n = 1) => { const f = hz(LEITER[clamp(n - 1, 0, 7)]); s.t({ f: f * 2, d: 0.5, dur: 0.07, v: 0.24 }); s.t({ f: f * 3, d: 0.25, at: t + 0.05, dur: 0.07, v: 0.2 }); s.t({ f: f * 4, d: 0.125, at: t + 0.1, dur: 0.16, v: 0.16, vib: 0.01 }); },
  falsch: (s, t) => { s.t({ f: 208, w: 'square', dur: 0.09, v: 0.2 }); s.t({ f: 147, w: 'square', at: t + 0.09, dur: 0.18, v: 0.2 }); },
  sprung: (s) => s.t({ f: 170, f2: 610, d: 0.25, dur: 0.15, v: 0.15 }),
  bremse: (s) => { s.t({ f: 520, f2: 340, d: 0.125, dur: 0.07, v: 0.12 }); s.r({ f: 1700, f2: 700, q: 2, dur: 0.07, v: 0.16 }); },
  landen: (s) => s.r({ f: 240, q: 0.8, dur: 0.05, v: 0.3 }),
  tot: (s, t) => { for (let i = 0; i < 9; i++) s.t({ f: 780 * 0.84 ** i, d: 0.25, at: t + i * 0.055, dur: 0.05, v: 0.24 }); s.r({ f: 500, f2: 70, q: 0.5, at: t + 0.5, dur: 0.4, v: 0.6 }); },
  kommentar: (s, t) => ['G4', 'B4', 'D5', 'G5', 'B5', 'D6'].forEach((n, i) => s.t({ f: hz(n), d: 0.25, at: t + i * 0.035, dur: 0.12, v: 0.2 })),
  kommentarEnde: (s, t) => { s.t({ f: 620, f2: 240, d: 0.25, dur: 0.22, v: 0.18 }); },
  loesch: (s, t, n = 1) => { s.r({ f: 3200, f2: 500, dur: 0.12, v: 0.5 }); s.t({ f: 330 * 1.19 ** Math.min(n, 10), f2: 990 * 1.19 ** Math.min(n, 10), d: 0.25, dur: 0.14, v: 0.22 }); },
  erscheint: (s, t) => { s.t({ f: 880, w: 'triangle', dur: 0.08, v: 0.2 }); s.t({ f: 1320, w: 'triangle', at: t + 0.09, dur: 0.14, v: 0.2 }); },
  banane: (s, t) => ['E5', 'A5', 'C#6', 'E6'].forEach((n, i) => s.t({ f: hz(n), d: 0.5, at: t + i * 0.05, dur: 0.08, v: 0.2 })),
  leben: (s, t) => ['D5', 'F#5', 'A5', 'D6', 'A5', 'D6'].forEach((n, i) => s.t({ f: hz(n), d: 0.25, at: t + i * 0.07, dur: 0.1, v: 0.22 })),
  goto: (s, t) => { s.t({ f: 300, f2: 1800, d: 0.125, dur: 0.1, v: 0.18 }); s.t({ f: 1800, f2: 420, d: 0.125, at: t + 0.1, dur: 0.12, v: 0.18 }); },
  rem: (s) => s.t({ f: 420, f2: 380, w: 'triangle', dur: 0.06, v: 0.2 }),
  weg: (s) => s.r({ f: 1400, f2: 240, q: 1, dur: 0.22, v: 0.3 }),
  warnt: (s, t) => { for (const i of [0, 1]) s.t({ f: 1180, d: 0.125, at: t + i * 0.12, dur: 0.04, v: 0.1 }); },
  pfeil: (s) => { s.t({ f: 1500, f2: 420, d: 0.125, dur: 0.16, v: 0.13 }); s.r({ f: 3600, f2: 1200, dur: 0.1, v: 0.14 }); },
  steckt: (s) => { s.r({ f: 700, q: 2, dur: 0.05, v: 0.3 }); s.t({ f: 120, f2: 90, w: 'square', dur: 0.09, v: 0.1 }); },
  tick: (s) => s.t({ f: 1000, d: 0.5, dur: 0.012, v: 0.08 }),
  teilt: (s, t) => { s.t({ f: 440, f2: 660, d: 0.25, dur: 0.09, v: 0.13 }); s.t({ f: 440, f2: 330, d: 0.25, at: t + 0.02, dur: 0.1, v: 0.13 }); },
  return: (s) => s.t({ f: 220, f2: 880, w: 'triangle', dur: 0.2, v: 0.2 }),
  blitz: (s) => { s.r({ f: 5200, f2: 900, q: 0.6, dur: 0.26, v: 0.4 }); s.t({ f: 90, w: 'sawtooth', dur: 0.24, v: 0.14 }); },
  strahl: (s) => { s.t({ f: 110, f2: 104, w: 'sawtooth', dur: 1.2, v: 0.09, cut: [500, 1200] }); s.t({ f: 1660, w: 'triangle', dur: 0.12, v: 0.1 }); },
  hetze: (s, t) => { for (let i = 0; i < 4; i++) s.t({ f: i & 1 ? 740 : 988, w: 'square', at: t + i * 0.11, dur: 0.09, v: 0.14 }); },
  zeile: (s, t) => { for (let i = 0; i < 10; i++) s.r({ f: 2300 + (i % 3) * 300, q: 4, at: t + i * 0.021, dur: 0.014, v: 0.4 }); },
  zahl: (s) => s.t({ f: 1175, d: 0.125, dur: 0.025, v: 0.12 }),
  klick: (s) => s.r({ f: 2600, q: 3, dur: 0.016, v: 0.35 }),
  wahl: (s, t) => { s.t({ f: 587, d: 0.25, dur: 0.05, v: 0.18 }); s.t({ f: 880, d: 0.25, at: t + 0.05, dur: 0.08, v: 0.18 }); },
  // ── Fernmeldetechnik ──
  scheibe: (s, t, n = 5) => { s.r({ f: 900, f2: 1500, q: 2, dur: 0.2, v: 0.14 }); for (let i = 0; i < n; i++) s.r({ f: 1500, q: 5, at: t + 0.24 + i * 0.062, dur: 0.02, v: 0.55 }); },
  tuut: (s) => s.t({ f: 425, w: 'triangle', dur: 0.8, v: 0.18, a: 0.02 }),
  hallo: (s, t) => { s.t({ f: 190, f2: 240, w: 'sawtooth', dur: 0.13, v: 0.2, cut: [700, 1100] }); s.t({ f: 230, f2: 330, w: 'sawtooth', at: t + 0.16, dur: 0.24, v: 0.2, cut: [600, 500] }); },
  gelegt: (s, t) => { s.r({ f: 500, q: 1, dur: 0.05, v: 0.7 }); s.r({ f: 320, q: 1, at: t + 0.07, dur: 0.05, v: 0.5 }); },
  koppler: (s, t) => { s.t({ f: 2100, w: 'triangle', dur: 0.7, v: 0.17, a: 0.02 }); for (let i = 0; i < 24; i++) s.t({ f: [1270, 1070, 2225, 2025][irnd(4)], w: 'triangle', at: t + 0.75 + i * 0.033, dur: 0.033, v: 0.15 }); s.r({ f: 1800, q: 0.7, at: t + 1.55, dur: 0.4, v: 0.16 }); },
  baud: (s) => s.t({ f: irnd(2) ? 1270 : 1070, w: 'triangle', dur: 0.03, v: 0.06 }),
  nadel: (s, t) => { for (let i = 0; i < 6; i++) s.t({ f: 1900 + (i & 1) * 340, w: 'square', at: t + i * 0.013, dur: 0.009, v: 0.05 }); s.r({ f: 3100, q: 3, dur: 0.07, v: 0.16 }); },
  vorschub: (s, t) => { for (let i = 0; i < 5; i++) s.r({ f: 420, q: 2, at: t + i * 0.022, dur: 0.016, v: 0.35 }); },
  stern: (s, t) => ['A5', 'C6', 'E6', 'A6', 'C7', 'E7'].forEach((n, i) => s.t({ f: hz(n), w: 'triangle', at: t + i * 0.09, dur: 0.3, v: 0.16 })),
  schalter: (s) => { s.r({ f: 1800, q: 1.5, dur: 0.02, v: 0.6 }); s.r({ f: 260, q: 1, dur: 0.05, v: 0.4 }); },
};
