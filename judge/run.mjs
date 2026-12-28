// The judge. Plays the same match in the reference and in Blood, and compares every number after every step, bit for bit.
//   node judge/run.mjs WASM [matches] [first seed] [workers]      node judge/run.mjs WASM one SEED   (one match, stops at the first difference)
//   node judge/run.mjs --self   : no Blood; checks that the judge itself is repeatable and finds a planted difference
import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
import * as Y from './layout.mjs'; import { Ref } from './ref.mjs'; import { Bld, load } from './blood.mjs';
const mul = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function plan(seed) { const r = mul(seed * 7919 + 13), pick = a => a[Math.floor(r() * a.length)], a = Math.floor(r() * 6), b = (a + 1 + Math.floor(r() * 5)) % 6; return { a, b, seed: Math.floor(r() * 1e9), halfMin: seed % 5 ? pick([1, 2, 2, 4]) : .3, diff: pick([.45, .75, 1, 1.3]), human: pick([-1, 0, 0, 1]), mustWin: r() < .5 || seed % 5 === 0, wet: r() < .3 ? 1 : 0, auto: r() < .5, style: pick(['mash', 'tap', 'aim']) }; }
export function keys(c, seed) { // a human who mashes buttons, taps team-mates, or steers at the goal
  const r = mul(seed * 31 + 5), B = ['pass', 'shoot', 'lob', 'through', 'tackle', 'slide', 'switch']; let i = {}; const every = c.style === 'aim' ? 45 : 18; if (c.style === 'aim') B.push('shoot', 'slide', 'slide');
  return n => { if (c.human < 0) return null; if (n % every) return { ...i, press: {}, release: {}, to: -1 }; const b = B[Math.floor(r() * B.length)], dir = c.human ? -1 : 1; i = { mx: c.style === 'aim' ? dir * (r() < .9 ? 1 : -1) : r() * 2 - 1, mz: (r() * 2 - 1) * (c.style === 'aim' ? .5 : 1), sprint: r() < .5, held: { jockey: r() < .15 }, press: { [b]: true }, release: { [b]: r() * 1.1 }, to: -1 }; if (r() < .1) i.mx = i.mz = 0; if (c.style === 'tap' && r() < .6) i.to = c.human * 11 + Math.floor(r() * 11); return i; }; }
const eq = (x, y) => x === y || (x !== x && y !== y), field = i => i < Y.GN ? Y.G[i] : `player ${Math.floor((i - Y.GN) / Y.PN)}.${Y.P[(i - Y.GN) % Y.PN]}`;
export function duel(seed, make) {
  const c = plan(seed), A = new Ref(c), B = make(c), k = keys(c, seed), ev = {}; let n = 0; const bad = w => ({ seed, tick: n, bad: w, c });
  const same = () => { const x = A.read(), y = B.read(); const d = []; for (let i = 0; i < Y.LEN; i++) if (!eq(x[i], y[i])) d.push(`${field(i)}: js ${x[i]} blood ${y[i]}`); if (d.length) return `${d.length} numbers differ: ` + d.slice(0, 12).join(' | ');
    const e = A.events(), f = B.events(); for (const q of e) ev[Y.EV[q[0]]] = (ev[Y.EV[q[0]]] || 0) + 1; if (e.length !== f.length || e.some((q, i) => q.some((v, j) => !eq(v, f[i][j])))) return 'events differ: js ' + JSON.stringify(e) + ' blood ' + JSON.stringify(f);
    if (n % 7 === 0) { const l = A.land(), h = B.land(); if (JSON.stringify(l) !== JSON.stringify(h)) return `landing point: js ${l} blood ${h}`; } };
  const sq = () => { const x = A.squad(), y = B.squad(), i = x.findIndex((v, i) => !eq(v, y[i])); if (i >= 0) return `squad player ${Math.floor(i / Y.SQ.length)}.${Y.SQ[i % Y.SQ.length]}: js ${x[i]} blood ${y[i]}`; };
  let w = sq() || same(); if (w) return bad(w);
  while (A.m.state !== 'full' && n < 60 * 60 * 25) { const i = k(n); n++; A.step(i); B.step(i); if (c.human >= 0 && n % 5000 === 0) { A.subs(c.human); B.subs(c.human); } w = same(); if (w) return bad(w); }
  w = sq(); if (w) return bad(w); B.free?.(); return { seed, tick: n, ev, score: A.m.score, full: A.m.state === 'full' };
}
const [what, a1, a2, a3] = process.argv.slice(2);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (what === '--self') { const ok = duel(3, c => new Ref(c)); console.log(ok.bad ? 'FAIL the reference is not repeatable: ' + ok.bad : `PASS the reference repeats itself (${ok.tick} steps)`);
    const t = duel(3, c => { const x = new Ref(c), s = x.step; let n = 0; x.step = function (i) { s.call(this, i); if (++n === 2000) this.m.all[7].vx += 1e-15; }; return x; }); console.log(t.bad ? `PASS a planted change of 1e-15 at step 2000 is found at step ${t.tick}: ${t.bad.slice(0, 90)}` : 'FAIL the planted change is not found'); process.exit(ok.bad || !t.bad ? 1 : 0); }
  const e = load(fs.readFileSync(what)), make = c => new Bld(e, c);
  if (a1 === 'one') { const r = duel(+a2, make); console.log(r.bad ? `FAIL seed ${r.seed} step ${r.tick} (${JSON.stringify(r.c)})\n  ${r.bad.split(' | ').join('\n  ')}` : `PASS seed ${r.seed}: ${r.tick} steps equal, score ${r.score}`); process.exit(r.bad ? 1 : 0); }
  if (a1 === 'part') { for (let s = +a2; s < +a2 + +a3; s++) { let r; try { r = duel(s, make); } catch (x) { r = { seed: s, bad: 'crash: ' + x.message }; } console.log(JSON.stringify(r)); } process.exit(0); }
  const N = +a1 || 40, S = +a2 || 1, W = Math.min(+a3 || 6, N), t0 = Date.now(), rows = [];
  await Promise.all(Array.from({ length: W }, (_, w) => new Promise(done => { const from = S + Math.floor(N * w / W), to = S + Math.floor(N * (w + 1) / W), p = spawn(process.execPath, [process.argv[1], what, 'part', from, to - from], { stdio: ['ignore', 'pipe', 'inherit'] }); let o = ''; p.stdout.on('data', d => o += d); p.on('close', () => { for (const l of o.trim().split('\n')) if (l) rows.push(JSON.parse(l)); done(); }); })));
  rows.sort((a, b) => a.seed - b.seed); const bad = rows.filter(r => r.bad), good = rows.filter(r => !r.bad), ev = {}; for (const r of good) for (const k in r.ev) ev[k] = (ev[k] || 0) + r.ev[k];
  for (const r of bad.slice(0, 5)) console.log(`FAIL seed ${r.seed} step ${r.tick}: ${String(r.bad).slice(0, 400)}`); console.log('events seen:', Y.EV.map(k => `${k} ${ev[k] || 0}`).join(', '));
  console.log(`${bad.length || rows.length !== N ? 'FAIL' : 'PASS'} ${good.length} of ${N} matches are equal in every number of every step (${good.reduce((s, r) => s + r.tick, 0)} steps x ${Y.LEN} numbers), ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(bad.length || rows.length !== N ? 1 : 0);
}
