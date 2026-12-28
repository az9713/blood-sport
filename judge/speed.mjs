// Speed: the same computer matches in Blood (WebAssembly) and in JavaScript, in this Node. node judge/speed.mjs [seconds each]
//   js-original = the rules as published; js-sqrt = the judge's reference (hypot is a square root, math from Blood)
import fs from 'node:fs'; import { load, Bld } from './blood.mjs'; const S = +process.argv[2] || 5;
const O = await import('../reference/src/sim/match.js'), OC = (await import('../reference/src/sim/data.js')).CLUBS, P = await import('../out/ref/match.js'), PC = (await import('../out/ref/data.js')).CLUBS, e = load(fs.readFileSync(new URL('../out/football.wasm', import.meta.url)));
const js = (M, C) => s => { const m = new M({ clubs: [C[0], C[1]], seed: s, halfMin: 2 }); let n = 0; while (m.state !== 'full') { m.step(); m.events.length = 0; n++; } return n; };
const bl = s => { const m = new Bld(e, { a: 0, b: 1, seed: s, halfMin: 2, diff: 1, human: -1, wet: 0 }), one = new Float64Array(e.memory.buffer, m.o, 6); let n = 0; for (;;) { e.fb_step(m.m, 0, 0, 0, 0, 0, -1, -1, -1, -1, -1); if (++n % 60 === 0 && m.read()[5] === 5) break; } m.free(); return n; };
const run = { 'js-original': js(O.Match, OC), 'js-sqrt': js(P.Match, PC), blood: bl }, res = {}; for (const k in run) { run[k](1); run[k](2); }
for (let round = 0; round < 3; round++) for (const k in run) { const t = performance.now(); let n = 0, s = 1; while (performance.now() - t < S * 1000 / 3) n += run[k](s++); (res[k] ??= []).push(n / 60 / ((performance.now() - t) / 1000)); }
for (const k in res) console.log(k.padEnd(12), res[k].map(x => x.toFixed(0) + 'x').join('  '), ' median', res[k].sort((a, b) => a - b)[1].toFixed(0) + 'x real time');
