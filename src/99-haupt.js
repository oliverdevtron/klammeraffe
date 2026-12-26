// ─── Hauptprogramm ───────────────────────────────────────────────────────────
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
function vollbild() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch { /* dann eben nicht */ } }

function touchEinrichten() {
  const pad = document.getElementById('pad'); if (!pad) return; if (TOUCH) document.body.classList.add('touch');
  const kreuz = document.getElementById('kreuz'), setz = (k, an) => { if (an && !E.touch[k]) E.neu[k] = 1; E.touch[k] = an; };
  // Links und rechts nach Fingerposition, runter (und in Menüs hoch) nur bei deutlichem Ausschlag
  const richte = (e) => {
    const r = kreuz.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 2 - 1, y = ((e.clientY - r.top) / r.height) * 2 - 1, steil = Math.abs(y) > 0.5 && Math.abs(y) > Math.abs(x) * 1.2;
    setz('l', x < -0.18 && !steil); setz('r', x > 0.18 && !steil); setz('d', y > 0.5); setz('u', steil && y < 0 && szene !== Szenen.spiel);
  };
  const frei = () => ['l', 'r', 'u', 'd'].forEach((k) => setz(k, false));
  kreuz.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.init(); kreuz.setPointerCapture(e.pointerId); richte(e); });
  kreuz.addEventListener('pointermove', (e) => { if (kreuz.hasPointerCapture(e.pointerId)) richte(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) kreuz.addEventListener(t, frei);
  for (const b of pad.querySelectorAll('button')) {
    const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.init(); if (b.dataset.t) E.tipp.push(b.dataset.t); else setz(k, true); });
    if (k) for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => setz(k, false));
  }
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
}

function tick() { E.lies(); T++; szene.schritt(); E.ende(); }

function start() {
  const cv = document.getElementById('schirm'), platz = document.getElementById('platz');
  Schirm.init(cv); E.init(); touchEinrichten();
  cv.addEventListener('pointerdown', () => { window.focus(); Ton.init(); if (szene !== Szenen.spiel || szene.pause || szene.bericht) E.neu.klick = 1; });
  const passen = () => Schirm.passen(platz.clientWidth, platz.clientHeight);
  addEventListener('resize', passen); document.addEventListener('fullscreenchange', passen); if (window.ResizeObserver) new ResizeObserver(passen).observe(platz); passen();
  los('auf');
  // Entwickler-Hintertür: index.html#bild=7 springt zu Bildschirm 7, #szene=ende&arg=1 zu einer Szene. Beides ohne Bestenliste.
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has('bild')) { neuesSpiel(clamp(+h.get('bild') || 0, 0, BILDER.length - 1)); S.geschummelt = true; }
  else if (h.has('szene') && Szenen[h.get('szene')]) { S.geschummelt = true; los(h.get('szene'), h.has('arg') ? +h.get('arg') : undefined); }
  let letzte = performance.now(), rest = 0;
  const bild1 = (jetzt) => {
    rest += Math.min(200, Math.max(0, jetzt - letzte)); letzte = jetzt; const dt = 1000 / HZ; let neu = false;
    while (rest >= dt) { tick(); rest -= dt; neu = true; }
    if (neu) { szene.male(); Schirm.zeigen(); }
    Ton.takt(); requestAnimationFrame(bild1);
  };
  requestAnimationFrame(bild1);
}
// Für die Tests in Node: alles herausreichen statt starten
if (globalThis.__KLAMMER_TEST) Object.assign(globalThis.__KLAMMER_TEST, { S, E, Ton, T: () => T, BILDER, GEGNER, DEMO, MUSIK, FX, FONT, PAL, TAG, Szenen, GEHEIM, TODESMELDUNG, NEU_AB, LAUFTEXT, wsLogo, DRUCK, PHYS, HETZE_NACH, STAPEL_MAX, schritt, kopie, neueWelt, klZustand, packen, auspacken, los, tick, neuesSpiel, gross, hz, fb, affe, bildInnen, szene: () => szene, bestenliste: () => bestenliste, geschafft: () => geschafft, geschafftSetzen: (v) => { geschafft = v; } });
else start();
