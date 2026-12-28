// The page's futures, in Node threads. run(bytes, options, n, base) -> for each option the goal difference for each seed.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { start } from '../web/sim.js'; import { play } from '../web/futures.js';
const CH = 10;
if (!isMainThread && workerData?.wasm) { const e = await start(workerData.wasm); parentPort.on('message', q => parentPort.postMessage({ id: q.id, k: q.k, r: play(e, q.bytes, q.options, q.seeds) })); }
export class Pool {
  constructor(n = 6) { const wasm = fs.readFileSync(new URL('../out/football.wasm', import.meta.url)); this.q = []; this.jobs = new Map(); this.id = 0; this.w = Array.from({ length: n }, () => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm } }); w.free = true; w.on('error', x => { console.error(x); process.exit(1); }); w.on('message', d => { w.free = true; const j = this.jobs.get(d.id); d.r.forEach((g, o) => g.forEach((v, i) => { j.res[o][d.k * CH + i] = v; })); if (!--j.left) { this.jobs.delete(d.id); j.ok(j.res); } this.feed(); }); return w; }); }
  feed() { for (const w of this.w) if (w.free && this.q.length) { w.free = false; w.postMessage(this.q.shift()); } }
  run(bytes, options, n, base) { const id = ++this.id, parts = Math.ceil(n / CH); return new Promise(ok => { this.jobs.set(id, { res: options.map(() => []), left: parts, ok }); for (let k = 0; k < parts; k++) this.q.push({ id, k, bytes, options, seeds: Array.from({ length: CH }, (_, i) => base + k * CH + i) }); this.feed(); }); }
  end() { for (const w of this.w) w.terminate(); }
}
