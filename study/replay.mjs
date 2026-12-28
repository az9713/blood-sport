// A record must give the same match again: node study/replay.mjs NAME
import fs from 'node:fs'; import { start, Match } from '../web/sim.js'; import { put } from '../web/futures.js'; import { CLUBS } from '../reference/src/sim/data.js';
const r = JSON.parse(fs.readFileSync(new URL(`../rec/${process.argv[2]}.json`, import.meta.url))), c = r.conf; await start(fs.readFileSync(new URL('../out/football.wasm', import.meta.url)));
const m = new Match({ clubs: [CLUBS[c.a], CLUBS[c.b]], ci: [c.a, c.b], seed: r.seed, halfMin: c.half }); while (m.state !== 'full') { for (const o of r.orders) if (o.step === m.tick) put(m.e, m.ptr, o.team, o.tac); m.step(); m.events.length = 0; }
const ok = m.tick === r.steps && m.score.join() === r.score.join(); console.log(ok ? 'PASS' : 'FAIL', 'replay', m.score.join('-'), m.tick, 'record', r.score.join('-'), r.steps); process.exit(ok ? 0 : 1);
