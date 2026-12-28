// One line for each match: seed, steps, score, and a hash of all numbers and events after every step.   node trace.mjs JUDGE-FOLDER js|WASM SEED...
// Substitutions: every 5000 steps for the user, and in extra time every 200 steps for each team in turn: up to five in half 3, without a limit in half 4.
// EXPECT=FILE: stop after the first match that is not in the file.
// The judge folder is a copy of judge/ beside out/ref, so that `js` is the version in out/ref.
import fs from 'node:fs'; import crypto from 'node:crypto'; import { pathToFileURL } from 'node:url';
const [dir, what, ...seeds] = process.argv.slice(2), at = f => import(pathToFileURL(fs.realpathSync(dir) + '/' + f));
const Y = await at('layout.mjs'), { plan, keys } = await at('run.mjs'), { Ref } = await at('ref.mjs'), { Bld, load } = await at('blood.mjs'), G = k => Y.G.indexOf(k), want = process.env.EXPECT && fs.readFileSync(process.env.EXPECT, 'utf8');
for (const seed of seeds.map(Number)) {
  const h = crypto.createHash('sha256'); let n = 0, s;
  try {
    const c = plan(seed), k = keys(c, seed), m = what === 'js' ? new Ref(c) : new Bld(load(fs.readFileSync(what)), c);
    do { m.step(k(++n)); const t = n / 200 % 2; if (n % 200 === 0 && (s[G('half')] > 3 || s[G('half')] > 2 && s[G('subs' + t)] < 5)) m.subs(t); if (c.human >= 0 && n % 5000 === 0) m.subs(c.human); for (const e of m.events()) h.update(new Uint8Array(Float64Array.from(e, v => v !== v ? NaN : v + 0).buffer)); s = m.read(); h.update(new Uint8Array(Float64Array.from(s, v => v !== v ? NaN : v + 0).buffer)); } while (Y.STATE[s[G('state')]] !== 'full' && n < 90000);
    const line = `${seed} ${n} ${s[G('score0')]}-${s[G('score1')]} ${h.digest('hex').slice(0, 16)}`; console.log(line); if (want && !want.includes(line)) break;
  } catch (e) { console.log(`${seed} ${n} crash ${String(e.message).replace(/\s+/g, ' ').slice(0, 120)}`); }
}
