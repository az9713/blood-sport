// The judge of the tactics, which the original does not have.
//   node judge/tactics.mjs WASM [fast steps matches]         forks, limits and substitutions (seconds); a fork each `steps` steps of `matches` matches with a user
//   node judge/tactics.mjs WASM table [matches] [workers]    what each tactic does (minutes); 300 matches, 5 workers and this process
import fs from 'node:fs'; import { spawn } from 'node:child_process'; import * as Y from './layout.mjs'; import { Bld, load } from './blood.mjs'; import { keys } from './run.mjs';
const [file, what, a1, a2] = process.argv.slice(2), e = load(fs.readFileSync(file)), SIZE = e.fb_size(), ALL = 0xffffffff;
const G = k => Y.G.indexOf(k), P = (p, k) => Y.GN + p * Y.PN + Y.P.indexOf(k), stat = (t, k) => G('bwz') + 1 + t * Y.STAT.length + Y.STAT.indexOf(k);
const FORM = [0, 1, 0, 2, 1, 0], USUAL = { form: 0, press: 1, line: 0, width: 1, risk: 1, shoot: 1 }, ENDS = { press: [0, 2], line: [-10, 10], width: [.7, 1.3], risk: [0, 2], shoot: [.5, 2] };
const game = (c = {}) => new Bld(e, { a: 0, b: 1, seed: 1, halfMin: 1, diff: 1, human: -1, mustWin: false, wet: 0, auto: false, ...c });
const tactic = (m, t, x) => { const v = { ...USUAL, ...x }; e.fb_tactic(m.m, t, v.form, v.press, v.line, v.width, v.risk, v.shoot); };
const bytes = m => Buffer.from(new Uint8Array(e.memory.buffer, m.m, SIZE)), state = m => Y.STATE[m.read()[G('state')]];
const fork = (m, seed) => { const f = game(); new Uint8Array(e.memory.buffer, f.m, SIZE).fill(255); e.fb_fork(f.m, m.m, seed); return f; }; // 255: the copy must not need clean memory
const same = (m, f) => { const x = [...m.read()], y = f.read(); return x.findIndex((v, i) => !Object.is(v, y[i]) && v !== y[i]); };

if (what === 'part') { part(JSON.parse(a1)); } else if (what === 'table') { await table(+a1 || 300, +a2 || 5); } else {
  let bad = 0; const say = (ok, s) => { console.log((ok ? 'PASS ' : 'FAIL ') + s); if (!ok) bad++; };
  { // forks of computer matches at many moments, some with other tactics
    let steps = 0, wrong = '', kept = true, ran = true; const ends = new Set(), at = {};
    for (let s = 1; s <= 12; s++) {
      const m = game({ seed: s, a: s % 6, b: (s + 1) % 6, wet: s % 2 }); if (s % 3 === 0) { tactic(m, 0, { form: 2, press: 1.7, line: 6, risk: 1.6 }); tactic(m, 1, { form: 0, press: .3, width: .8, shoot: 1.8 }); }
      e.fb_run(m.m, 500 + s * 531); m.events(); at[state(m)] = (at[state(m)] || 0) + 1;
      const f = fork(m, 0), g = fork(m, 0), others = [11, 12, 13].map(q => fork(m, q)), before = bytes(m), n = e.fb_run(g.m, ALL); for (const o of others) e.fb_run(o.m, ALL);
      if (!before.equals(bytes(m))) kept = false;
      let k = 0; while (state(m) !== 'full' && !wrong) { m.step(null); f.step(null); k++; const i = same(m, f); if (i >= 0) wrong = `seed ${s} step ${k} number ${i}`; if (JSON.stringify(m.events()) !== JSON.stringify(f.events())) wrong ||= `seed ${s} step ${k} events`; }
      steps += k; if (n !== k || same(m, g) >= 0 || g.events().length) ran = false; for (const x of [m, ...others]) ends.add(bytes(x).toString('latin1'));
      for (const x of [m, f, g, ...others]) x.free();
    }
    say(!wrong, `a fork with seed 0 continues equal in every number and event: 12 matches, ${steps} steps${wrong && ', first difference ' + wrong}; state at the fork ${JSON.stringify(at)}`);
    say(ran, 'fb_run gives the same numbers and the same count of steps as fb_step, and leaves no events'); say(kept, 'the original has the same bytes after the forks ran'); say(ends.size === 48, `forks with other seeds differ: ${ends.size} different ends of 48`);
  }
  { // what a fork leaves out
    const m = game({ human: 0, mustWin: true, seed: 3 }); for (let i = 0; i < 900; i++) m.step({ mx: 1, mz: .3, release: i % 40 ? {} : { pass: .2 } }); const f = fork(m, 0), none = f.events().length, d = f.read(), clean = d[G('ctrl')] === -1 && Array.from({ length: 22 }, (_, p) => d[P(p, 'input')]).every(v => v === 0); e.fb_run(f.m, ALL);
    say(!none && clean && state(f) === 'full', 'the fork of a match with a user has no user and no waiting events, and ends');
    { // the page forks at any moment of a match with a user, so do that: a fork that still waits for the user would not end
      const every = +a1 || 397, seen = {}; let forks = 0, stuck = ''; for (let q = 1; q <= (+a2 || 6); q++) { const c = { human: q % 2, mustWin: q % 3 > 0, seed: 100 + q, halfMin: .5, a: q % 6, b: (q + 2) % 6, auto: q % 4 > 1, style: q % 2 ? 'aim' : 'mash' }, u = game(c), k = keys(c, q);
        for (let n = 0; state(u) !== 'full' && n < 90000; n++) { u.step(k(n)); if (n % every) continue; const v = fork(u, n), at = state(u) + (u.read()[G('ctrl')] < 0 ? '' : ' user'); e.fb_run(v.m, 90000); forks++; seen[at] = (seen[at] || 0) + 1; if (state(v) !== 'full' || v.read()[G('ctrl')] >= 0) stuck ||= `match ${q} step ${n} ${at}`; v.free(); } u.free(); }
      say(!stuck && forks > 100, `forks of matches with a user end, and nobody is the user then: ${forks} forks, one each ${every} steps${stuck && ', not this one: ' + stuck}; state at the fork ${JSON.stringify(seen)}`); }
    let s = 0, x, y; do { x = game({ mustWin: true, seed: ++s, halfMin: .3 }); while (state(x) !== 'full' && !x.read()[G('pens')]) e.fb_run(x.m, 20); } while (!x.read()[G('pens')]); y = fork(x, 0); const r = y.read();
    say(state(y) === 'full' && !r[G('pens')] && r[G('score0')] === r[G('score1')] && e.fb_run(y.m, ALL) === 0, `the fork of a shoot-out (seed ${s}) is a match that ended with a draw`);
  }
  { // limits, seen in the bytes of the match
    const set = x => { const m = game(); tactic(m, 1, { form: 1, ...x }); const b = bytes(m); m.free(); return b; }, plain = game(); say(bytes(plain).equals(set({})), 'the default tactic of a club changes no byte');
    for (const [k, [lo, hi]] of [...Object.entries(ENDS), ['form', [0, 2]]]) {
      const ok = set({ [k]: hi + 1000 }).equals(set({ [k]: hi })) && !set({ [k]: hi }).equals(set({ [k]: k === 'form' ? 1 : hi - .01 })) && (k === 'form' || set({ [k]: lo - 1000 }).equals(set({ [k]: lo })) && set({ [k]: -Infinity }).equals(set({ [k]: lo })) && set({ [k]: Infinity }).equals(set({ [k]: hi })) && set({ [k]: NaN }).equals(set({})) && !set({ [k]: lo }).equals(set({ [k]: lo + .01 })));
      say(ok, `${k} stops at ${lo} and ${hi}`); }
  }
  { // substitutions
    const refused = (m, i, b, t = 0) => { const x = bytes(m); return e.fb_swap(m.m, t, i, b) === 0 && x.equals(bytes(m)); }, m = game({ seed: 4 }); e.fb_run(m.m, 2000); m.events();
    const ok = e.fb_swap(m.m, 0, 6, 14) === 1, d = m.read(), ev = m.events(); say(ok && d[P(6, 'sq')] === 14 && d[P(6, 'sta')] === 1 && d[G('subs0')] === 1 && ev.length === 1 && Y.EV[ev[0][0]] === 'sub' && ev[0][4] === 14, 'a player of the bench comes on, with the event');
    say(refused(m, 7, 14), 'refused: a bench player who is used'); say(refused(m, 7, 11), 'refused: the keeper of the bench for a field player'); say(refused(m, 0, 12), 'refused: a field player for the keeper');
    say([[11, 12], [7, 10], [7, 18], [ALL, 12], [7, ALL]].every(([i, b]) => refused(m, i, b)) && refused(m, 7, 12, 2), 'refused: numbers that are not a team, a player or a place on the bench');
    const four = [[1, 12], [2, 13], [3, 15], [0, 11]].every(([i, b]) => e.fb_swap(m.m, 0, i, b) === 1); say(four && refused(m, 7, 16), 'refused: a sixth substitution (the fifth one is the keeper for the keeper)');
    let s = 0, o = -1, x, n; do { x = game({ seed: ++s, halfMin: 2 }); while (state(x) !== 'full' && o < 0) { e.fb_run(x.m, 200); n = x.read(); o = Array.from({ length: 22 }, (_, p) => p).findIndex(p => p % 11 && n[P(p, 'out')]); } } while (o < 0);
    const t = o > 10 ? 1 : 0; say(n[G('subs' + t)] < 5 && refused(x, o % 11, 12, t), `refused: player ${o}, who was sent off (seed ${s}, ${n[G('subs' + t)]} substitutions used)`);
  }
  process.exit(bad ? 1 : 0);
}

// ---- the table: match i with one tactic for one team (team 0 and team 1 in turn) minus the same match with the default tactics
function part({ rows, from, to }) {
  const usual = new Map(), play = (i, form, x) => { // `form`: the changed team is a club that does not have this form already
    const t = i % 2, clubs = [0, 1, 2, 3, 4, 5].filter(c => FORM[c] !== form), own = clubs[(i >> 1) % clubs.length], other = (own + 1 + (i >> 1) % 5) % 6, m = game({ seed: 40000 + i, halfMin: 4, a: t ? other : own, b: t ? own : other });
    if (x) tactic(m, t, { form: FORM[own], ...x }); e.fb_run(m.m, ALL); const d = m.read(), of = (k, u = t) => d[stat(u, k)]; let sta = 0, n = 0; for (let p = t * 11 + 1; p < t * 11 + 11; p++) if (!d[P(p, 'out')]) { sta += d[P(p, 'sta')]; n++; }
    if (Y.STATE[d[G('state')]] !== 'full') throw Error('match ' + i + ' did not end'); m.free();
    return { goals: d[G('score' + t)] - d[G('score' + (1 - t))], shots: of('shots'), shotsA: of('shots', 1 - t), xg: of('xg'), xgA: of('xg', 1 - t), sta: 100 * sta / n, pass: of('pass'), done: of('done'), poss: of('poss') / (of('poss') + of('poss', 1 - t)), fouls: of('fouls'), offs: of('offs') }; };
  for (let i = from; i < to; i++) for (const [r, x] of rows.entries()) { const key = `${i} ${x?.form ?? ''}`; if (!usual.has(key)) usual.set(key, play(i, x?.form)); console.log(JSON.stringify([r, i, usual.get(key), x ? play(i, x.form, x) : usual.get(key)])); }
}
async function table(N, W) {
  const rows = [null, ...Object.entries(ENDS).flatMap(([k, v]) => v.map(q => ({ [k]: q }))), { form: 0 }, { form: 1 }, { form: 2 }], got = rows.map(() => []), t0 = Date.now();
  await Promise.all(Array.from({ length: W }, (_, w) => new Promise((done, fail) => { const p = spawn(process.execPath, [process.argv[1], file, 'part', JSON.stringify({ rows, from: Math.floor(N * w / W), to: Math.floor(N * (w + 1) / W) })], { stdio: ['ignore', 'pipe', 'inherit'] }); let o = ''; p.stdout.on('data', d => o += d); p.on('close', c => { if (c) return fail(Error('a worker stopped')); for (const l of o.trim().split('\n')) { const [r, i, a, b] = JSON.parse(l); got[r].push([a, b]); } done(); }); })));
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length, err = a => { const m = mean(a); return 1.96 * Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1) / a.length); }, KEYS = ['goals', 'shots', 'shotsA', 'xg', 'xgA', 'sta'];
  console.log(`${N} matches for each row, 2 x 4 minutes, all clubs, Professional, dry. Change = with the tactic - the same match without it, for the team that has the tactic, with the 95% error; * = larger than the error.`);
  console.log(['tactic', 'goal difference', 'shots', 'shots against', 'expected goals', 'exp. goals against', 'stamina at end, %', '| the team itself: shots', 'passes', 'arrive', 'ball', 'fouls', 'offsides', 'matches that changed'].join(' ; '));
  for (const [r, x] of rows.entries()) { const g = got[r]; if (g.length !== N) throw Error('matches are missing'); const own = k => mean(g.map(q => q[1][k])), name = x ? Object.entries(x).map(([k, v]) => k === 'form' ? 'form ' + ['4-3-3', '4-4-2', '3-5-2'][v] : `${k} ${v}`)[0] : 'default';
    const cells = KEYS.map(k => { const d = g.map(q => q[1][k] - q[0][k]), m = mean(d), s = err(d); return x ? `${m < 0 ? '' : '+'}${m.toFixed(2)} ±${s.toFixed(2)}${Math.abs(m) > s ? '*' : ' '}` : own(k).toFixed(2); });
    console.log([name.padEnd(12), ...cells.map(c => c.padEnd(14)), '| ' + own('shots').toFixed(1), own('pass').toFixed(0), (100 * own('done') / own('pass')).toFixed(0) + '%', (100 * own('poss')).toFixed(0) + '%', own('fouls').toFixed(1), own('offs').toFixed(1), g.filter(q => JSON.stringify(q[0]) !== JSON.stringify(q[1])).length].join(' ; ')); }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s, ${W} workers`);
}
