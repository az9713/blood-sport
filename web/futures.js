// Plays the rest of a match many times. The same code runs in the page's workers and in Node.
import * as Y from '../judge/layout.mjs';
const I = k => Y.G.indexOf(k), S0 = I('score0'), S1 = I('score1');
export const put = (e, m, t, x) => e.fb_tactic(m, t, x.form, x.press, x.line, x.width, x.risk, x.shoot);
/** options: [null | {t, tac}] ; the same seeds for each option. Returns for each option the goal difference (team 0 minus team 1) for each seed. */
export function play(e, bytes, options, seeds) {
  const n = e.fb_size(), al = k => { const p = e.blood_alloc(k, 16) >>> 0; if (!p) throw Error('no memory'); return p; }, src = al(n), dst = al(n), out = al(Y.LEN * 8);
  new Uint8Array(e.memory.buffer, src, n).set(bytes);
  const r = options.map(o => seeds.map(s => { e.fb_fork(dst, src, s); if (o) put(e, dst, o.t, o.tac); e.fb_run(dst, 200000); e.fb_read(dst, out, Y.LEN); const f = new Float64Array(e.memory.buffer, out, Y.LEN); return f[S0] - f[S1]; }));
  e.blood_free(src, n); e.blood_free(dst, n); e.blood_free(out, Y.LEN * 8); return r;
}
/** Chances for team t, with the 95% error of the win chance, and the mean points (3, 1, 0). */
export function chances(gd, t) { const s = t ? -1 : 1, n = gd.length || 1, win = gd.filter(g => g * s > 0).length / n, draw = gd.filter(g => g === 0).length / n; return { n: gd.length, win, draw, loss: 1 - win - draw, err: 1.96 * Math.sqrt(win * (1 - win) / n), points: 3 * win + draw }; }
/** Is option b better than a for team t? Same seeds, so compare seed by seed. Returns the mean gain in points and its standard error. */
export function gain(a, b, t) { const p = g => (g *= t ? -1 : 1) > 0 ? 3 : g === 0 ? 1 : 0, d = a.map((x, i) => p(b[i]) - p(x)), n = d.length, m = d.reduce((x, y) => x + y, 0) / n, v = d.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, n - 1); return { mean: m, se: Math.sqrt(v / n) }; }
/** The rule of the coach: the best option, if it gains more than one standard error against "no change" (option 0). */
export function choose(res, t) { let best = 0, g = { mean: 0, se: 0 }; for (let i = 1; i < res.length; i++) { const q = gain(res[0], res[i], t); if (q.mean > q.se && q.mean > g.mean) { best = i; g = q; } } return { best, gain: g }; }
/** What the coach may know: only numbers and fixed words. tac = the tactics of both teams. */
export function report(m, t, tac, ch) { const side = k => { const s = m.stats[k], xi = m.teams[k].xi.filter(p => !p.out), tp = m.stats[0].poss + m.stats[1].poss || 1; return { ...tac[k], stamina: Math.round(100 * xi.reduce((a, p) => a + p.sta, 0) / xi.length), shots: s.shots, xg: +s.xg.toFixed(2), possession: Math.round(100 * s.poss / tp) }; };
  const r = x => +x.toFixed(2); return { minute: Math.min(90, Math.floor(m.clock / 60)), score: [m.score[t], m.score[1 - t]], us: side(t), them: side(1 - t), chance: { win: r(ch.win), draw: r(ch.draw), loss: r(ch.loss) }, bench: [] }; } // the server also accepts the bench; the coach does not change players yet
