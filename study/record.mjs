// Plays one computer match with the coach and saves it for the public page: settings, seed and the orders. The match waits for Opus.
//   node study/record.mjs NAME A B SEED TEAM [server]     without a server: coach "random" (for tests of this file)
import fs from 'node:fs'; import { start, Match } from '../web/sim.js'; import { chances, choose, gain, report, put } from '../web/futures.js'; import { Pool } from './pool.mjs'; import { randomTactics } from './random.mjs'; import { CLUBS } from '../reference/src/sim/data.js';
const [name, A, B, SEED, TEAM, server] = process.argv.slice(2), a = +A, b = +B, seed = +SEED, t = +TEAM, HALF = 4, N = 200, FORMS = ['4-3-3', '4-4-2', '3-5-2'], BASE = { press: 1, line: 0, width: 1, risk: 1, shoot: 1 };
await start(fs.readFileSync(new URL('../out/football.wasm', import.meta.url))); const pool = new Pool(6), m = new Match({ clubs: [CLUBS[a], CLUBS[b]], ci: [a, b], seed, halfMin: HALF }), tac = [a, b].map(c => ({ form: FORMS.indexOf(CLUBS[c].form), ...BASE })), orders = []; let next = 1;
while (m.state !== 'full') {
  if (m.clock / 60 >= next && m.clock / 60 < 85) { next += 15; const bytes = m.bytes(), at = 3e8 + m.tick * 1000, [g0] = await pool.run(bytes, [null], 100, at), ask = report(m, t, tac, chances(g0, t)); let tips, ms = 0;
    if (server) { const r = await fetch(server + '/coach', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: server }, body: JSON.stringify(ask) }), j = await r.json(); if (!r.ok) throw Error(r.status + ' ' + j.error); tips = j.tactics; ms = j.ms; } else tips = randomTactics(seed + m.tick, 3);
    const res = await pool.run(bytes, [null, ...tips.map(tc => ({ t, tac: tc }))], N, at + 500), { best } = choose(res, t); if (best) { const { name: _n, why: _w, ...x } = tips[best - 1]; tac[t] = x; put(m.e, m.ptr, t, x); }
    orders.push({ step: m.tick, team: t, minute: m.minute(), best, tac: tac[t], ms, n: N, base: chances(res[0], t).win, tips: tips.map((x, i) => ({ ...x, ...gain(res[0], res[i + 1], t), win: chances(res[i + 1], t).win })) }); console.log(`minute ${m.minute()} ${m.score.join('-')} ${ms} ms, chosen: ${best ? tips[best - 1].name : 'no change'}`); }
  m.step(); m.events.length = 0;
}
pool.end(); fs.mkdirSync(new URL('../rec/', import.meta.url), { recursive: true }); fs.writeFileSync(new URL(`../rec/${name}.json`, import.meta.url), JSON.stringify({ conf: { a, b, half: HALF, diff: 1, me: -1, win: 'draw', time: 'night', coach: 'none', auto: 0 }, seed, score: m.score, steps: m.tick, orders }, null, 1)); console.log('saved', name, m.score.join('-'), m.tick, 'steps');
