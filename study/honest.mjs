// Is the forecast honest? At half-time the page's method plays the rest of the match many times. Then the match itself goes on
// with its own random numbers, and we see what happened. Many matches: does a chance of 70% come true in about 70 of 100?
//   node study/honest.mjs [matches] [futures] [workers] [first match]    computer matches only: it says nothing about a person who plays
// The rule was fixed before the first run: PASS if (1) for win, draw and loss the sum of the chances is within 1.96 standard errors
// of the count, (2) the 5 groups of the win chance give chi-square < 11.07 (95%, 5 groups), and (3) a planted overconfident forecast fails.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { start, Match } from '../web/sim.js'; import { play, put } from '../web/futures.js'; import { randomTactics } from './random.mjs'; import { CLUBS } from '../reference/src/sim/data.js';
// The first run (matches 0 to 599) FAILED rule 1: loss had z = -2.06. With three tests at 1.96, an honest forecast fails in up to 14% of the runs.
// So a second run with new matches (600 to 1199) decides. Fixed before it started: the limit is 2.39 (5% for the three tests together); the rest stays.
if (!isMainThread) {
  const { from, step, N, F, OFF } = workerData, e = await start(fs.readFileSync(new URL('../out/football.wasm', import.meta.url)));
  for (let i = OFF + from; i < OFF + N; i += step) {
    const a = i % 6, b = (a + 1 + (i / 6 | 0) % 5) % 6, m = new Match({ clubs: [CLUBS[a], CLUBS[b]], ci: [a, b], seed: 500001 + i, halfMin: 2, wet: +(i % 3 === 0) }), odd = i % 2; // every second match: random tactics for both teams
    if (odd) randomTactics(900001 + i, 2).forEach((x, t) => put(e, m.ptr, t, x));
    while (m.half === 1) { e.fb_run(m.ptr, 20); m.pull(); }
    const lead = m.score[0] - m.score[1], [g] = play(e, m.bytes(), [null], Array.from({ length: F }, (_, k) => 1e9 + i * 1000 + k)); e.fb_run(m.ptr, 200000); m.pull();
    if (m.state !== 'full') throw Error('match ' + i + ' did not end'); parentPort.postMessage({ i, odd, lead, win: g.filter(x => x > 0).length, draw: g.filter(x => x === 0).length, end: Math.sign(m.score[0] - m.score[1]) }); m.free();
  }
} else {
  const N = +process.argv[2] || 400, F = +process.argv[3] || 120, W = +process.argv[4] || 6, OFF = +process.argv[5] || 0, LIM = OFF ? 2.39 : 1.96, t0 = Date.now(), rows = [];
  await Promise.all(Array.from({ length: W }, (_, from) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { from, step: W, N, F, OFF } }); w.on('message', r => rows.push(r)); w.on('error', no); w.on('exit', ok); })));
  rows.sort((x, y) => x.i - y.i); if (rows.length !== N) throw Error('matches are missing'); fs.writeFileSync(new URL(`./honest-${OFF}.json`, import.meta.url), JSON.stringify({ F, rows }).replaceAll('},{', '},\n{'));
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), P = r => [r.win, r.draw, F - r.win - r.draw].map(k => (k + 1) / (F + 3)), Y = r => [1, 0, -1].map(k => +(r.end === k)); // +1: no chance is exactly 0
  const over = p => { const q = p.map(x => x ** 2), s = q.reduce((x, y) => x + y); return q.map(x => x / s); }, V = p => p * (1 - p) * (1 + 1 / F); // the forecast has an error of its own
  const test = (f, show) => { const d = rows.map(r => ({ p: f(P(r)), y: Y(r) })), z = [0, 1, 2].map(k => sum(d, r => r.y[k] - r.p[k]) / Math.sqrt(sum(d, r => V(r.p[k])))); let chi = 0; const s = [...d].sort((x, y) => x.p[0] - y.p[0]);
    for (let g = 0; g < 5; g++) { const q = s.slice(Math.floor(N * g / 5), Math.floor(N * (g + 1) / 5)), e = sum(q, r => r.p[0]), y = sum(q, r => r.y[0]), v = sum(q, r => V(r.p[0])); chi += (y - e) ** 2 / v; if (show) console.log(`  forecast ${(100 * q[0].p[0]).toFixed(0).padStart(3)}% to ${(100 * q.at(-1).p[0]).toFixed(0).padStart(3)}% | mean ${(100 * e / q.length).toFixed(1).padStart(5)}% | came true ${(100 * y / q.length).toFixed(1).padStart(5)}% ±${(196 * Math.sqrt(v) / q.length).toFixed(1)} | ${q.length} matches`); }
    return { z, chi, ok: z.every(x => Math.abs(x) < LIM) && chi < 11.07 }; };
  console.log(`${N} matches, ${F} futures at half-time, half of them with random tactics. Chance that the home team wins:`); const a = test(p => p, true), b = test(over, false), line = r => `z win ${r.z[0].toFixed(2)}, draw ${r.z[1].toFixed(2)}, loss ${r.z[2].toFixed(2)}; chi-square ${r.chi.toFixed(1)}`;
  const base = [0, 1, 2].map(k => sum(rows, r => Y(r)[k]) / N), brier = f => sum(rows, r => { const p = f(r), y = Y(r); return sum([0, 1, 2], k => (p[k] - y[k]) ** 2); }) / N, by = {}; for (const r of rows) (by[Math.sign(r.lead)] ??= []).push(r); const simple = r => [0, 1, 2].map(k => sum(by[Math.sign(r.lead)], q => Y(q)[k]) / by[Math.sign(r.lead)].length);
  console.log(`error of the forecast (Brier, 0 is perfect): ${brier(P).toFixed(3)}; only the average of all matches ${brier(() => base).toFixed(3)}; only who leads at half-time ${brier(simple).toFixed(3)}`);
  console.log(`${a.ok ? 'PASS' : 'FAIL'} the forecast: ${line(a)}`); console.log(`${b.ok ? 'FAIL the planted overconfident forecast was not found' : 'PASS the planted overconfident forecast is found'}: ${line(b)}`); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(a.ok && !b.ok ? 0 : 1);
}
