// The Blood rules in WebAssembly, behind the same small interface as ref.mjs.
import * as Y from './layout.mjs';
export function load(bytes) { const mod = new WebAssembly.Module(bytes), im = WebAssembly.Module.imports(mod); if (im.length) throw Error('the module wants imports: ' + JSON.stringify(im)); const e = new WebAssembly.Instance(mod, {}).exports; e.__wasm_call_ctors?.(); return e; }
export class Bld {
  constructor(e, c) { this.e = e; const al = k => { const p = e.blood_alloc(k, 16) >>> 0; if (!p) throw Error('no memory'); return p; }; this.m = al(e.fb_size()); this.o = al(Math.max(Y.LEN, 64 * Y.EN, 36 * Y.SQ.length) * 8); e.fb_init(this.m, c.a, c.b, c.seed, c.halfMin, c.diff, c.human, +!!c.mustWin, c.wet, +!!c.auto); }
  free() { this.e.blood_free(this.m, this.e.fb_size()); this.e.blood_free(this.o, Math.max(Y.LEN, 64 * Y.EN, 36 * Y.SQ.length) * 8); }
  view(k) { return new Float64Array(this.e.memory.buffer, this.o, k); }
  step(i) { const r = i?.release || {}, p = i?.press || {}; let bits = 0; for (const k in p) if (p[k]) bits |= Y.PRESS[k] || 0; this.e.fb_step(this.m, i?.mx || 0, i?.mz || 0, +!!i?.sprint, +!!i?.held?.jockey, bits, r.pass ?? -1, r.through ?? -1, r.lob ?? -1, r.shoot ?? -1, i?.to ?? -1); }
  subs(t) { this.e.fb_subs(this.m, t); }
  read() { this.e.fb_read(this.m, this.o, Y.LEN); return this.view(Y.LEN); }
  events() { const k = this.e.fb_events(this.m, this.o, 64 * Y.EN), v = this.view(k * Y.EN), o = []; for (let i = 0; i < k; i++) o.push([...v.subarray(i * Y.EN, i * Y.EN + Y.EN)]); return o; }
  squad() { this.e.fb_squad(this.m, this.o, 36 * Y.SQ.length); return [...this.view(36 * Y.SQ.length)]; }
  land() { return this.e.fb_land(this.m, this.o, 2) ? [...this.view(2)] : null; }
}
