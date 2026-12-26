// Lädt das Spiel ohne Browser: DOM, Ton und Speicher sind Attrappen, die Spiellogik ist echt.
import vm from 'node:vm';
import { baue } from '../tools/build.mjs';
export function lade({ hash = '', datum = null, vorrat = {} } = {}) {
  const speicher = new Map(Object.entries(vorrat)), t = {}, hoerer = {};
  const Datum = datum ? class extends Date { constructor(...a) { super(...(a.length ? a : [datum])); } } : Date;
  const ctx = { console, Math, Date: Datum, performance, URLSearchParams, __KLAMMER_TEST: t, navigator: {}, location: { hash }, setTimeout, addEventListener(n, f) { (hoerer[n] ??= []).push(f); },
    localStorage: { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, v) }, matchMedia: () => ({ matches: false }), document: { addEventListener() {}, body: { style: {} } } };
  ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(baue().js, ctx, { filename: 'klammeraffe.js' });
  t.speicher = speicher; t.document = ctx.document; t.melde = (n, e = {}) => (hoerer[n] || []).forEach((f) => f({ preventDefault() {}, ...e })); return t;
}
