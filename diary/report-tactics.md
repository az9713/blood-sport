> **Note of the main session, 2026-12-27:** the open decision on `press 0` is closed. Below 1, players also ran 30% slower and tackled less; at 0 they never tackled (0.0 fouls in 300 matches). `SPEC-2.md` asks only for waiting, so `blood/ai.blood` now uses at least 1 for running and tackling. New `press 0`: goal difference -2.17 ±0.28, 2.4 fouls. The other rows did not change. The table of the accepted build (sha256 starts with 95bf8848) is `table-tactics.txt`.

# Report: step 2, part 1 (tactics, forks, substitutions)

The part is done. `check.sh` gives all PASS, exit 0, 63 s, with the judge of step 1 unchanged. `press 0` looks broken, and `shoot` has no measurable effect. One decision is open: see the end.

## Files

| File | Lines |
|---|---|
| `blood/ai.blood` | 1110 |
| `blood/match.blood` | 1696 |
| `blood/football_tests.blood` (not changed) | 446 |
| `blood/ball.blood` | 260 |
| `blood/data.blood` | 246 |
| `blood/border.blood` | 210 |
| `blood/package.blood` (not changed) | 7 |
| `check.sh` | 60 |
| `judge/tactics.mjs` (new) | 77 |
| `diary/mistakes-port.md` (new) | 56 |

The builder did not make or change `judge/adapter.mjs`, `judge/speed.mjs` or the new files in `web/`.

## Checks on the final build (sha256 starts with 1e6c7c63)

- **Judge of step 1:** 460 matches are equal in every number of every step: 60 in `check.sh` and 400 new ones (seeds 90001 to 90400, 8,496,408 steps).
- **Forks with seed 0:** 12 matches, 77,592 steps, equal in every number and event. The original keeps the same bytes after the forks run.
- **Forks with other seeds:** 48 different ends of 48.
- **Forks of a match with a user:** 116 forks in `check.sh` and 2,645 in one wider run. All ended, and none had a user.
- **Limits and `fb_swap`:** each limit holds, and each case in the SPEC is refused.
- **Planted errors:** `check.sh` plants one error for each judge, and both are found. Four more were planted by hand. The judge found three at once: a new generator at seed 0, a wrong `press` limit, and one step too many in `fb_run`. It missed the fourth, a fork that keeps its user. The judge was corrected and now finds all four.

## Speed of `fb_run`

40 matches from the kick-off, `halfMin` 2, WebAssembly in Node, best of 12 runs.

| | us a step | ms a match |
|---|---|---|
| Before | 4.68 | 89.1 |
| After | 4.29 | 81.6 |

- The gain is about 8%. It comes from four changes in the step itself, so `fb_step` has them too: the values of a runner are calculated once for each search, sine and cosine come from one call, pairs of players who are far apart skip the square root, and the test for a header stops early.
- Event records are still built, but the full list does not store them. The referee still moves. A version that skips both gave no measurable gain, so it was removed.

## What each tactic does

Command: `node judge/tactics.mjs out/football.wasm table 300 5` (272 s, 5 workers). Each row is 300 matches of 2 x 4 minutes, with the same seeds and the two sides changed in turn. A value is the change against the same match with the default tactic, for the team that has the tactic, with the 95% error. `*` means larger than the error. There are 78 cells, so about 4 stars can come from chance.

| Tactic | Goal difference | Shots | Shots against | Expected goals | Expected goals against | Stamina at end, % |
|---|---|---|---|---|---|---|
| press 0 | -3.00 ±0.29* | -4.99 ±0.52* | +11.39 ±0.69* | -0.40 ±0.05* | +0.84 ±0.07* | +3.52 ±0.22* |
| press 2 | +1.86 ±0.30* | +7.19 ±0.80* | -3.81 ±0.61* | +0.80 ±0.09* | -0.25 ±0.06* | -3.69 ±0.30* |
| line -10 | -1.22 ±0.28* | -2.88 ±0.56* | +3.59 ±0.74* | -0.22 ±0.05* | +0.22 ±0.07* | -2.91 ±0.30* |
| line 10 | +1.43 ±0.28* | +2.76 ±0.70* | -5.34 ±0.54* | +0.27 ±0.07* | -0.38 ±0.05* | +3.46 ±0.21* |
| width 0.7 | +0.03 ±0.29 | +0.51 ±0.66 | -0.18 ±0.65 | +0.05 ±0.06 | -0.02 ±0.06 | +0.67 ±0.25* |
| width 1.3 | -0.51 ±0.28* | -1.30 ±0.61* | +0.71 ±0.66* | -0.09 ±0.06* | +0.03 ±0.06 | -0.68 ±0.26* |
| risk 0 | -0.59 ±0.28* | -1.49 ±0.62* | +0.02 ±0.64 | -0.14 ±0.06* | +0.02 ±0.06 | +2.02 ±0.25* |
| risk 2 | -1.27 ±0.29* | -1.74 ±0.61* | +5.71 ±0.75* | -0.11 ±0.06* | +0.38 ±0.07* | +0.23 ±0.24 |
| shoot 0.5 | -0.07 ±0.21 | -0.38 ±0.50 | +0.10 ±0.51 | +0.04 ±0.05 | +0.01 ±0.05 | -0.01 ±0.21 |
| shoot 2 | +0.00 ±0.11 | -0.02 ±0.22 | +0.05 ±0.22 | -0.01 ±0.02 | +0.01 ±0.02 | -0.05 ±0.09 |
| form 4-3-3 | -0.21 ±0.29 | -0.20 ±0.64 | +0.24 ±0.69 | -0.03 ±0.06 | +0.02 ±0.06 | -1.03 ±0.25* |
| form 4-4-2 | -0.14 ±0.30 | -0.22 ±0.70 | +0.18 ±0.66 | -0.00 ±0.06 | +0.00 ±0.06 | +0.42 ±0.25* |
| form 3-5-2 | +0.38 ±0.31* | +0.73 ±0.69* | -1.26 ±0.68* | +0.08 ±0.07* | -0.12 ±0.06* | +0.49 ±0.24* |

The team itself, mean of a match:

| Tactic | Shots | Passes | Passes that arrive | Has the ball | Fouls | Offsides | Matches that changed, of 300 |
|---|---|---|---|---|---|---|---|
| default | 8.5 | 128 | 74% | 50% | 5.2 | 1.2 | 0 |
| press 0 | 3.6 | 129 | 77% | 52% | 0.0 | 1.0 | 300 |
| press 2 | 15.7 | 139 | 72% | 53% | 10.8 | 1.6 | 300 |
| line -10 | 5.7 | 135 | 76% | 53% | 5.3 | 1.1 | 300 |
| line 10 | 11.3 | 112 | 68% | 41% | 5.1 | 2.0 | 300 |
| width 0.7 | 9.1 | 132 | 74% | 49% | 5.2 | 1.3 | 300 |
| width 1.3 | 7.2 | 132 | 74% | 52% | 5.1 | 1.2 | 300 |
| risk 0 | 7.0 | 129 | 78% | 55% | 4.8 | 0.0 | 300 |
| risk 2 | 6.8 | 143 | 70% | 47% | 5.6 | 1.7 | 300 |
| shoot 0.5 | 8.2 | 129 | 73% | 50% | 5.4 | 1.2 | 275 |
| shoot 2 | 8.5 | 129 | 74% | 50% | 5.1 | 1.2 | 71 |
| form 4-3-3 | 7.8 | 127 | 74% | 50% | 5.1 | 1.1 | 300 |
| form 4-4-2 | 8.7 | 131 | 74% | 50% | 5.2 | 1.3 | 300 |
| form 3-5-2 | 8.8 | 132 | 74% | 49% | 5.0 | 1.4 | 300 |

The clubs that play in the three `form` rows are not the same: the team that changes is always a club that does not have this form already.

No number was tuned after the table.

- **No measurable effect:** `shoot` at both ends. The value 2 changed 71 of 300 matches, and 0.5 changed 275. It multiplies the shot only in the decision of the player with the ball. Headers and volleys do not read it.
- **Stamina only:** `width 0.7`, and the forms 4-3-3 and 4-4-2.
- **Looks broken:** `press 0`. The team makes 0.0 fouls because it never tackles, and it gets 11.39 more shots against it.
- **Unusual, but there is play:** `risk 0` gives 0.0 offsides. With `line 10` the team has the ball 41% of the time. Passes continue in every row (112 to 143 a match).

## Not covered

- There are no new Blood tests (31, as before). The 21 new parts are in `judge/tactics.mjs`.
- The native program was compared only without tactics.
- The table has only dry matches at one level of difficulty (Professional).
- Equality of a fork was shown only for computer matches that can end with a draw.

## Deviations and choices

- `fb_tactic` with a team number above 1 stops with a trap. `fb_swap` returns 0 for wrong numbers.
- NaN in `fb_tactic` becomes the default value, because it has no nearest limit.
- A fork of a shoot-out is a match that ended with a draw. A fork of a must-win match has no shoot-out.
- `Unsafe` is in two places: `fb_init` and `fb_fork`. Both write to memory that nobody has filled.
- `Match` is 18,928 bytes (it was 18,848). The field `club` is gone, because the tactic holds the formation.

## Mistakes

The full list of both steps is in `mistakes-port.md`. In step 2:

- **Found by the compiler:** 2 (`.min` does not exist on `u64`; `view` in the wrong place).
- **Found by a judge or a trap:** 0.
- **Not about Blood:** the first `judge/tactics.mjs` missed a planted fork that keeps its user; one wrong expectation in `check.sh`; two wrong guesses about speed.

## Temporary files, not deleted

- In WSL, in `~/football/`: `probe`, `mut`, `prof`, `many.wasm`, `base.wasm`, `t.wasm`, `dbg.mjs`, `det.mjs`, `perf.mjs`, `mem.mjs`, `speed.mjs`, `profsum.mjs`.
- In the WSL copy, in `out/`: `f.wasm`, `o.wasm`, `sym.wasm`.
- The folder `12` in the scratchpad of the session.

## Open decision: must a team with `press` below 1 still tackle?

Now the chance of a tackle is multiplied by `press`, so 0 means no tackles. The SPEC asks for more tackles above 1. It does not ask for fewer below 1.

1. **Normal chance of a tackle below 1 (recommended).** This is closer to the text of the SPEC. The team still waits, because of the other `press` rules: only the nearest player goes, and later. It is a change of one line. Then `check.sh` and the table must run again. How much of the -3.00 goals this removes is not known.
2. **Keep it as it is.** No work. `press 0` stays a tactic that loses 3.00 goals a match against the default, with no tackles.

The code is as in option 2 until there is a decision.
