# Football in Blood, step 2: tactics, forecast, coach

Step 1 (`SPEC.md`) must be accepted first. Everything here is new: the original game does not have it.

## 1. Tactics (in the rules, `blood/`)

Each team has one tactic. With the default values the match must stay equal to the reference in every number (the judge of step 1 runs again without a change).

| Field | Range | Default | Effect |
|---|---|---|---|
| `form` | 0, 1, 2 = 4-3-3, 4-4-2, 3-5-2 | the club's | Positions. The players keep their number `i`; their role becomes the role of that place |
| `press` | 0 to 2 | 1 | Below 1: the team waits, only the nearest player goes to the ball, and later. Above 1: more players go to the ball, faster and with more tackles. This costs stamina through the running, not through a special rule |
| `line` | -10 to 10 metres | 0 | Moves the shape forward or back when the other team has the ball |
| `width` | 0.7 to 1.3 | 1 | Multiplies the sideways distance when the team attacks |
| `risk` | 0 to 2 | 1 | How much the team accepts a pass that can fail, and how often players run behind the defence |
| `shoot` | 0.5 to 2 | 1 | Multiplies the value of a shot in the decision |

New exports:

| Export | Meaning |
|---|---|
| `fb_tactic(m, t u32, form u32, press f64, line f64, width f64, risk f64, shoot f64)` | sets the tactic; values outside the range move to the nearest limit |
| `fb_swap(m, t u32, i u32, bench u32) -> u32` | substitution of player `i` by the player at place `bench` (11 to 17 in the squad order); returns 0 if not allowed (5 used, player out, bench player used, keeper for field player) |
| `fb_fork(dst, src, seed u32)` | copies the match. A seed of 0 keeps the random generator as it is; another seed starts it new. The copy has no human player, no shoot-out and no waiting events |
| `fb_run(m, steps u32) -> u32` | plays without input until `full` or for `steps` steps; returns the steps played |

## 2. Forecast (in the page)

Web Workers hold copies of the match bytes. They play the rest of the match many times with different seeds and count win, draw and loss. The page shows the three chances, the number of futures and the 95% error. The human player is replaced by the computer in a forecast, and the page says so.

To compare tactics, each tactic gets the same seeds.

## 3. Coach

At a stoppage, the page sends the situation (minute, score, statistics, stamina, tactics, forecast) to a small server on this PC. The server runs `claude -p` with the subscription login and returns up to three tactics with reasons. The page plays the futures of each one and of "no change", and uses the best one if it is better than "no change" by more than one standard error (not the 95% error). If the server does not answer, the match goes on without a coach.

The public page has no server. It plays recorded matches: seed, settings, and the orders of the coach with their step numbers. The same seed and orders give the same match.

## 4. Proof that must exist before we claim something

- Extreme tactics change results: at least 300 matches for each, with the 95% error.
- A forecast is honest: over many matches, the chance shown at half-time agrees with how often the team then won.
- "Opus helps" is tested against two others in the same situations and with the same seeds: no change, and three random tactics with the same selection.
