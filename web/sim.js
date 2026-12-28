// The rules run in Blood (WebAssembly). This file gives the drawing code the same objects that the JavaScript rules gave.
import * as Y from '../judge/layout.mjs'; import { ACT as ACT0, clamp } from '../reference/src/sim/match.js';
export { clamp }; export const ACT = ACT0;
const SUR = 'Adeyo Barras Calder Dovic Ekström Farrow Gastov Halloran Ishida Jorvik Kamara Lindqvist Moreau Nakato Okonjo Petrakis Quill Rosvall Sandoval Tavener Ulloa Varga Westley Xanthos Yilmazer Zubiri Abara Brandvold Castellane Drummore Eszter Fontane Grieve Holloway Ivarsson Jessop Kowal Lacroix Mbeki Norling Oduya Pelham Rydell Soares Thorne Umarov Venter Wolde Yoon Zeman'.split(' ');
export let wasm = null; // the exports of the module
export async function init(src = new URL('./football.wasm', document.baseURI)) { wasm = await start(await (await fetch(src)).arrayBuffer()); }
export async function start(bytes) { const e = (await WebAssembly.instantiate(bytes, {})).instance.exports; e.__wasm_call_ctors?.(); return wasm = e; }
const OUT = Math.max(Y.LEN, 64 * Y.EN, 36 * Y.SQ.length), gi = Object.fromEntries(Y.G.map((k, i) => [k, i])), pi = Object.fromEntries(Y.P.map((k, i) => [k, i]));
export class Match {
  constructor({ clubs, ci, seed = 1, halfMin = 4, diff = 1, human = -1, mustWin = false, wet = 0, auto = false }) {
    const e = this.e = wasm; this.ptr = e.blood_alloc(e.fb_size(), 16) >>> 0; this.out = e.blood_alloc(OUT * 8, 16) >>> 0; if (!this.ptr || !this.out) throw Error('no memory for a match');
    Object.assign(this, { clubs, human, wet, events: [], goals: [], ball: {}, ref: { act: null }, score: [0, 0], dir: [1, -1], stats: [{}, {}], line: [0, 0], scorer: null }); e.fb_init(this.ptr, ci[0], ci[1], seed, halfMin, diff, human, +mustWin, wet, +auto);
    const sq = this.squad(); this.sq = sq; this.all = Array.from({ length: 22 }, (_, id) => ({ id, t: id / 11 | 0, i: id % 11, gk: id % 11 === 0, a: sq[(id / 11 | 0) * 18 + id % 11], act: null })); this.teams = [0, 1].map(t => ({ t, club: clubs[t], subs: 0, xi: this.all.slice(t * 11, t * 11 + 11) })); this.pull();
  }
  free() { this.e.blood_free(this.ptr, this.e.fb_size()); this.e.blood_free(this.out, OUT * 8); }
  view(n) { return new Float64Array(this.e.memory.buffer, this.out, n); }
  squad() { const n = Y.SQ.length; this.e.fb_squad(this.ptr, this.out, 36 * n); const f = this.view(36 * n); return Array.from({ length: 36 }, (_, i) => { const v = k => f[i * n + Y.SQ.indexOf(k)]; const a = { sq: i % 18, name: SUR[v('name')], role: Y.ROLE[v('role')], look: { left: !!v('left') } }; for (const k of ['num', 'pace', 'pass', 'shot', 'tackle', 'touch', 'head', 'gk']) a[k] = v(k); for (const k of ['face', 'skin', 'hair', 'hairTone', 'h', 'boots']) a.look[k] = v(k); return a; }); }
  step(i = {}) { const r = i.release || {}, q = i.press || {}; let bits = 0; for (const k in q) if (q[k]) bits |= Y.PRESS[k] || 0; this.e.fb_step(this.ptr, i.mx || 0, i.mz || 0, +!!i.sprint, +!!i.held?.jockey, bits, r.pass ?? -1, r.through ?? -1, r.lob ?? -1, r.shoot ?? -1, i.to ? i.to.id : -1); this.pull(); }
  bytes() { return new Uint8Array(this.e.memory.buffer, this.ptr, this.e.fb_size()).slice(); } // the whole match: a copy of these bytes is a copy of the match
  subs(t) { this.e.fb_subs(this.ptr, t); this.pull(); }
  land() { if (!this.e.fb_land(this.ptr, this.out, 2)) return null; const f = this.view(2); return { x: f[0], z: f[1] }; }
  minute() { return Math.min(this.half * 45, Math.floor(this.clock / 60) + 1); }
  pull() { // the state of the module -> the objects
    this.e.fb_read(this.ptr, this.out, Y.LEN); const f = this.view(Y.LEN), g = k => f[gi[k]], who = v => v < 0 ? null : this.all[v];
    for (let id = 0; id < 22; id++) { const p = this.all[id], o = Y.GN + id * Y.PN; for (const k of ['x', 'z', 'vx', 'vz', 'h', 'sta', 'yellow', 'run']) p[k] = f[o + pi[k]]; p.out = !!f[o + pi.out]; const a = f[o + pi.act], kd = f[o + pi.kind]; p.act = a < 0 ? null : { n: Y.ACTS[a], t: f[o + pi.actT], mirror: !!f[o + pi.mirror], kind: kd < 0 ? undefined : Y.KIND[kd] }; }
    for (const k of ['tick', 't', 'clock', 'added', 'half', 'gt']) this[k] = g(k); this.state = Y.STATE[g('state')]; this.score[0] = g('score0'); this.score[1] = g('score1'); this.dir[0] = g('dir0'); this.dir[1] = -g('dir0'); this.line[0] = g('line0'); this.line[1] = g('line1');
    this.owner = who(g('owner')); this.hold = !!g('hold'); this.last = who(g('last')); this.target = who(g('target')); this.ctrl = who(g('ctrl')); this.scorer = who(g('scorer')); this.teams[0].subs = g('subs0'); this.teams[1].subs = g('subs1');
    this.pens = g('pens') ? { n: [g('n0'), g('n1')], s: [g('s0'), g('s1')], turn: g('turn') } : null; this.rs = g('rs') ? { type: Y.RS[g('rsType')], t: g('rsT'), x: g('rsx'), z: g('rsz'), at: g('rsAt'), taker: who(g('taker')), ready: !!g('rsReady') } : null;
    for (const k of ['x', 'z', 'vx', 'vz', 'h']) this.ref[k] = g('ref' + k); this.ref.act = g('refAct') ? { n: 'card', t: g('refActT'), card: g('refCard') === 1 ? 'yellow' : 'red' } : null; for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'wx', 'wy', 'wz']) this.ball[k] = g('b' + k); for (const t of [0, 1]) for (const k of Y.STAT) this.stats[t][k] = g(k + t);
    const n = this.e.fb_events(this.ptr, this.out, 64 * Y.EN); if (n) { const v = [...this.view(n * Y.EN)]; for (let i = 0; i < n; i++) this.event(v.slice(i * Y.EN, i * Y.EN + Y.EN), who); }
  }
  event([ty, p, q, a, b, c], who) {
    const type = Y.EV[ty], e = { type, t: this.t, clock: this.clock }; if (p >= 0) e.p = who(p);
    switch (type) { case 'pass': case 'kick': e.v = a; e.to = who(q); break; case 'shot': e.v = a; e.xg = b; break; case 'bounce': case 'post': case 'net': case 'block': case 'save': e.v = a; break; case 'tackle': e.slide = !!a; break; case 'miss': e.xg = a; e.near = !!b; break; case 'goal': e.t = q; e.own = !!a; e.xg = b; this.goals.push({ t: q, p: e.p.a.name, own: e.own, min: c }); break;
      case 'whistle': e.why = Y.WHY[a]; break; case 'foul': e.o = who(q); e.pen = !!a; break; case 'card': e.card = Y.CARD[a]; break; case 'restart': e.team = q; e.kind = Y.RS[a]; break; case 'added': e.min = a; break; case 'pen': e.t = q; e.ok = !!a; break; case 'advantage': e.t = q; break; case 'ready': e.kind = Y.RS[a]; break;
      case 'sub': { e.t = q; e.off = this.sq[q * 18 + a]; const on = this.sq[q * 18 + b]; on.role = e.off.role; e.on = on; e.p.a = on; break; } }
    this.events.push(e);
  }
}
