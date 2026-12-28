# Football in Blood: specification

Source: `reference/` is a copy of github.com/az9713/opus-5.6-football-game (MIT). Its rules are 523 lines of JavaScript in `reference/src/sim/` (match, ai, ball, data). They do not draw anything.

## Step 1: the rules in Blood (`blood/`)

One Blood package, `football`, that gives the same match as the reference in every number of every step. It builds to one WebAssembly module without imports, and to a native program.

### The judge

`judge/patch.mjs` makes the reference `out/ref/` from the original with three changes, because a step-by-step comparison is impossible without them:

1. `sin`, `cos`, `atan2`, `exp` and `**` are the functions of Blood (`std.f64.*`, compiled in `judge/fmath`). The functions of JavaScript differ in the last digit for about 1 in 10 inputs. `hypot(a, b[, c])` is `sqrt(a*a + b*b + c*c)`, added from left to right.
2. Each sort is one fixed algorithm, binary insertion (see `isort` in `out/ref/m.js`). Two sorts call the random generator inside the comparator, so the number and order of comparator calls must be the same.
3. The random generator counts its calls (`rnd` in the state).

The patched reference passes the 30 original tests, and its match statistics over 90 matches are close to those of the original (2.96 and 2.92 goals, 17.20 and 17.14 shots).

`judge/run.mjs` plays matches with different clubs, difficulty, weather, shoot-outs and human input in both versions. It compares 628 numbers after every step, and all events, bit for bit. `node judge/run.mjs WASM one SEED` stops at the first difference and names the field. The judge does not reach the places in `judge/not-reached.txt`.

### The border (exports)

`m` is the address of one match: plain data in one block of `fb_size()` bytes, without pointers inside, so that a copy of the bytes is a copy of the match. The caller allocates it with `blood_alloc`. Player numbers are 0 to 21 (`t * 11 + i`), -1 is "nobody". The order of all fields is in `judge/layout.mjs`, and `judge/ref.mjs` shows how each number comes from the JavaScript objects.

| Export | Meaning |
|---|---|
| `fb_size() -> u32` | bytes of one match |
| `fb_init(m, a u32, b u32, seed u32, halfMin f64, diff f64, human i32, mustWin u32, wet f64, auto u32)` | `new Match(...)`; a and b are club numbers |
| `fb_step(m, mx f64, mz f64, sprint u32, jockey u32, press u32, rPass f64, rThrough f64, rLob f64, rShoot f64, to i32)` | one step; `press` bits are in `PRESS`; a release of -1 means "not released" (0 is a real value); `to` is a tapped player or -1 |
| `fb_read(m, out f64*, len u32)` | the state in the order of `G`, then 22 times `P` |
| `fb_events(m, out f64*, len u32) -> u32` | copies the waiting events (7 numbers each, at most 64 wait) and clears them; returns how many |
| `fb_squad(m, out f64*, len u32)` | 36 players x `SQ` (team 0: 11 + 7, team 1: 11 + 7), in the order of creation |
| `fb_subs(m, t u32)` | `m.subs(t)`: the user's substitution |
| `fb_land(m, out f64*, len u32) -> u32` | the landing point as in `land()` of `judge/ref.mjs`; returns 0 or 1 |

Native program: `football SEED...` prints one line for each seed: the seed, the number of steps, the score, and a 64-bit FNV-1a hash. The hash takes the bits of all `fb_read` numbers (8 bytes, little end first) after every 100th step. Match: clubs 0 and 1, `halfMin` 2, `diff` 1, no human, `wet` 0, played until `full`. This shows if native and WebAssembly give the same bits.

### Known facts about the reference

- `ai.js:101` calls `m.af(m.ball)`. The ball has no team, so the result is `NaN` and the rest of the line never runs. It is a bug in the original: the attackers never go to the far post for a cross. The port must have the same behaviour, so leave the line out and say so in one comment.
- `Math.round(x)` is `floor(x + 0.5)`. `Math.sign(0)` is 0. `x || 1` replaces 0 and NaN. `shot.z` can be infinite or NaN.
- Expressions are evaluated from left to right, and `&&`, `||` and `?:` skip random calls. The order of the random calls is part of the behaviour.
- `noTouch`, `shot`, `lead`, `backpass`, `pathA` and others stay after the state changes. `Object.assign(ball, solve(...))` sets only the speed and the spin.

### Tests

- The 30 original tests (`reference/tests/`) as Blood tests, with the same meaning. If one cannot be written, say which and why.
- `check.sh`: `blood check`, `blood lint`, `blood test`, both builds, the judge, native against WebAssembly, and one planted error that the judge must find.
