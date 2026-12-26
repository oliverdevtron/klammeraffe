// ─── Eingabe ─────────────────────────────────────────────────────────────────
// Tastatur, Gamepad und Touch landen in denselben Namen: l r u d, F (Sprung), start, esc, pause.
const E = {
  halten: {}, neu: {}, touch: {}, pad: {}, tipp: [],
  weg: false,           // Fokus verloren, und seither hat niemand etwas gedrückt
  BELEGUNG: { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'F', KeyX: 'F', KeyK: 'F', Enter: 'start', NumpadEnter: 'start', Escape: 'esc', KeyP: 'pause' },
  init() {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const a = this.BELEGUNG[e.code];
      if (a || e.key === 'Backspace' || e.key === "'" || e.key === '/') e.preventDefault();
      if (e.repeat) return;   // eine gehaltene Taste ist ein Tastendruck, nicht dreißig
      this.weg = false;
      if (a) { this.halten[a] = 1; this.neu[a] = 1; }
      if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') this.tipp.push(e.key);
      Ton.init();
    });
    addEventListener('keyup', (e) => { const a = this.BELEGUNG[e.code]; if (a) this.halten[a] = 0; });
    const weg = () => { this.halten = {}; this.touch = {}; this.weg = true; if (szene && szene.fokusWeg) szene.fokusWeg(); };
    addEventListener('blur', weg);
    addEventListener('focus', () => { this.weg = false; });
    addEventListener('pointerdown', () => { this.weg = false; }, true);
    addEventListener('pointerup', () => Ton.init(), true);   // manche Handys geben den Ton erst beim Loslassen frei
    document.addEventListener('visibilitychange', () => { if (document.hidden) weg(); });
  },
  lies() {   // einmal pro 1/50 s
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    if (!gp) { this.pad = {}; return; }
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), [x = 0, y = 0] = gp.axes;
    const n = { l: x < -0.4 || b(14), r: x > 0.4 || b(15), u: y < -0.6 || b(12), d: y > 0.6 || b(13), F: b(0) || b(1) || b(2), start: b(9), pause: b(9), esc: b(8) };
    for (const k in n) if (n[k] && !this.pad[k]) this.neu[k] = 1;
    this.pad = n;
  },
  h(k) { return !!(this.halten[k] || this.touch[k] || this.pad[k]); },   // gehalten
  n(k) { return !!this.neu[k]; },                                         // gerade gedrückt
  weiter() { return this.n('start') || this.n('F') || this.n('klick'); },
  // Die vier Bits, die der Spielkern versteht: 1 links, 2 rechts, 4 Sprung, 8 runter
  bits() { return (this.h('l') ? 1 : 0) | (this.h('r') ? 2 : 0) | (this.h('F') || this.h('u') ? 4 : 0) | (this.h('d') ? 8 : 0); },
  ende() { this.neu = {}; this.tipp.length = 0; },
};
