# Blood Sport

**An 11 against 11 football (soccer) game for the browser. The [Blood](https://github.com/anomalyco/blood) language runs the match, forecasts the result, and tests the tactics of an AI coach.**

[![A goal replay in the match that Claude Opus coached. The panel on the left shows the win chance from Blood and the tactics that Blood tested](shot-play.jpg)](https://az9713.github.io/blood-sport/play/)

**Click the picture to play, or open [az9713.github.io/blood-sport](https://az9713.github.io/blood-sport/play/).** In the menu, "Kick off" starts your own match. "Watch the match that Claude Opus coached" plays a recorded match.

This game is based on [Opus 5.6 Football](https://github.com/az9713/opus-5.6-football-game), my original JavaScript game ([play the original](https://az9713.github.io/opus-5.6-football-game/)). The drawing, the players and the stadium come from there. The rules now run in Blood, and the forecast and the coach are new.

## What Blood does here

| Part | Made with | Role |
|---|---|---|
| **Match rules, ball and computer players** | **Blood**, as WebAssembly | Blood decides everything that happens in a match, 60 times per second |
| **Win forecast** | **Blood** | The page copies the current match and Blood plays the rest 120 times. The panel shows how often each team won |
| **Test of the tactics** | **Blood** | Blood plays 120 futures for each suggested tactic and for "no change". The team uses the best one if its gain is large enough |
| **Coach server** (on your own PC) | **Blood** | It serves the page, asks Claude for tactics, checks the answer, and stops at the first sign of an extra cost |
| Ideas for tactics | Claude Opus 5.6 | It suggests three tactics, with reasons |
| Picture, sound, menus | JavaScript and three.js | They show the match that Blood calculates |

## What Blood contributed

| Contribution | Evidence |
|---|---|
| **Speed: about 7 times the original** | One second of computer time plays 3,572 seconds of football in Blood, and 513 in the original JavaScript rules. An equality-test copy of the JavaScript rules reaches 788 (Node.js, Linux) |
| **The speed makes the coach work** | Random tactics that Blood tested gained +0.34 points per match. Opus tactics that nobody tested gained +0.17. Opus tactics with the test gained +0.51 |
| **An exact copy of the game** | 200 of 200 matches are equal to the JavaScript rules in 628 numbers after every step. The comparison uses a JavaScript copy with the same mathematics as Blood |
| **A match is one block of memory** | A copy of 18,928 bytes is a copy of the match. The forecast depends on this |
| **The same result everywhere** | The Linux program and the browser module gave the same check number in 6 of 6 matches. A recorded match needs only its settings, seed and tactic changes |
| **Rights that the compiler checks** | The code that reads the text from Opus has no right to use files, the network or programs. A file read in it does not compile |
| **Mistakes found early** | The compiler and its tools found 27 mistakes of the AI agents that wrote the Blood code. Five more appeared when a program ran |

**See it in the code:** [Read Blood through a football game](https://az9713.github.io/blood-sport/blood-code.html) explains five pieces of code from this project. You do not need to know Blood. The full guide to the language is my [Blood tutorial](https://az9713.github.io/blood-tutorial/).

### What Blood did not do

- It did not find two mistakes that were correct Blood code with the wrong meaning. The comparison with the original found one, and the measurements of the tactics found the other.
- The forecast and coach results do not show that Blood is better than another language. The same rules in Rust or Go would give the same chances. We did not measure the speed of other languages than JavaScript.
- The original JavaScript was not written for maximum speed. A careful JavaScript version could be faster than this one.

## Results of the studies

- **The forecast works.** In 1,200 matches, the forecasts agreed with the results. The first of the two runs failed one part of its rule by a small amount, and the second run passed.
- **Opus helps, but one fixed rule is better.** Opus gained more than random tactics (+0.17 ±0.09 points per match). "Always press high and stand far forward" gained more than Opus (+0.25 ±0.10), because high press is too strong in this game.

### Language trial: 8 runs, not the full race

Claude Opus added four new football rules, each one time in Blood and one time in JavaScript. **The planned full race of 60 runs was not done**, so this trial does not show which language is better for AI agents.

- **All 8 runs were correct**, 4 of 4 in each language. Hidden tests compared 24 complete matches for each run.
- **Blood used 1.32 times the output tokens** (42,761 against 32,432) and less time (457 against 565 seconds). With one run for each task and language, these differences can be chance.
- **The Blood compiler does not find a wrong football rule.** We planted 32 wrong rules, and all of them compiled. The hidden tests found all 32.

Read the [language trial page](https://az9713.github.io/blood-sport/trial.html).

## Web pages

| Page | Content |
|---|---|
| [**Play the game**](https://az9713.github.io/blood-sport/play/) | The game with the live forecast |
| [**The recorded Opus match**](https://az9713.github.io/blood-sport/play/?rec=opus-1) | Starts the match that Opus coached |
| [**Read the Blood code**](https://az9713.github.io/blood-sport/blood-code.html) | Five examples: a rule, a copy of a match, rights, and mistakes that Blood found and did not find |
| [**Player mathematics**](https://az9713.github.io/blood-sport/player-math.html) | The rules of the computer players as formulas, with links to the Blood code |
| [**Study report**](https://az9713.github.io/blood-sport/report.html) | Both studies, how to read them, and what they say about Blood |
| [**Language trial**](https://az9713.github.io/blood-sport/trial.html) | Blood and JavaScript, 8 runs with Claude Opus. The full race was not done |
| [Tactics report](https://az9713.github.io/blood-sport/diary/report-tactics.html) | The effect of each tactic, 300 matches for each row |
| [Mistakes in the rules](https://az9713.github.io/blood-sport/diary/mistakes-port.html) | Each mistake of the agent, and what found it |
| [Mistakes in the coach server](https://az9713.github.io/blood-sport/diary/mistakes-coach.html) | The same for the server, with the messages about rights |
| [Plan and idea log](https://az9713.github.io/blood-sport/brainstorm.html) | The plan before the build, and what is built |
| [Learn Blood](https://az9713.github.io/blood-tutorial/docs/learn-blood.html) | The guide to the language, in my Blood tutorial |
| [Original JavaScript game](https://az9713.github.io/opus-5.6-football-game/) | The game before Blood |

The public page has no server, so Opus does not coach live there. The game was tested in Chrome on a computer. The phone layout of the new panel is not tested.

## Folders

| Folder | Content |
|---|---|
| [`blood/`](blood) | **The rules in Blood**, with 31 tests |
| [`coach/`](coach) | **The coach server in Blood**, with its judge |
| [`judge/`](judge) | The programs that compare Blood with JavaScript and measure the tactics and the speed |
| [`study/`](study) | The two studies, with all raw results and the 90 tactics from Opus |
| [`race/`](race) | The language trial: tasks, hidden tests and the results of 8 runs |
| [`web/`](web) | The page. [`play/`](play) is the built version |
| [`reference/`](reference) | A copy of the original game, which is the reference for the rules |
| [`diary/`](diary) | Instructions for the agents and their reports |
| [`SPEC.md`](SPEC.md), [`SPEC-2.md`](SPEC-2.md) | What was ordered: the rules, then the tactics, the forecast and the coach |

## Run it yourself

You need Linux (we used WSL Ubuntu 24.04), [Blood 0.0.25](https://github.com/anomalyco/blood#readme) and Node.js 22.

```sh
bash check.sh                 # builds the rules and runs all checks, one to two minutes
node judge/speed.mjs 9        # the speed of Blood and JavaScript
npm install && bash pub-play.sh   # builds the page in play/
```

No line of `check.sh` may start with `FAIL`.

To play against a live coach, you need Claude Code with your own plan. The calls use the limits of your plan.

```sh
(cd coach && mkdir -p out && blood build coach.main -o out/coach)
coach/out/coach --page play --max-calls 8     # then open http://127.0.0.1:5272/
```

## Credits and licences

The code has the [MIT licence](LICENSE). The other parts come from the [original game](https://github.com/az9713/opus-5.6-football-game#credits-and-licences) and keep their own licences.

| Part | Source | Licence |
|---|---|---|
| Recorded movement | Carnegie Mellon University motion capture database, BVH conversion by B. Hahne, from [una-dinosauria/cmu-mocap](https://github.com/una-dinosauria/cmu-mocap) | Free for research and commercial projects. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217 |
| Base body, skin and hair images | MakeHuman system assets | CC0 (public domain) |
| three.js, Vite | npm | MIT |

All clubs, players and sponsors are invented. This is an independent project. The Blood team did not write it.
