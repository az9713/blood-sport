import { start } from './sim.js'; import { play } from './futures.js'; let e; // a promise: a question can come while the module still loads
onmessage = async ({ data: q }) => { try { if (q.wasm) e = start(q.wasm); else postMessage({ id: q.id, k: q.k, r: play(await e, q.bytes, q.options, q.seeds) }); } catch (x) { postMessage({ id: q.id, k: q.k, error: String(x.message || x) }); } };
