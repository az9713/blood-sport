# Brief: port the football rules to Blood

You build step 1 of `SPEC.md` in this folder: the rules of a football game, from JavaScript to Blood 0.0.25 (pre-alpha: your memory of the language is not reliable, the compiler is the authority). I accept the work by running the judge myself. A false PASS is worse than "not done".

## Places
- Work on Windows in `projects/12-football/blood/` and `check.sh` only. Do not change `judge/`, `reference/`, `SPEC.md` or other folders, and do not use git. If you think that the judge is wrong, show me the evidence in the report.
- Run in WSL on a copy, always through the recorder (it logs each `blood` call for a build diary). From Git Bash in the project folder:
  `MSYS_NO_PATHCONV=1 wsl -- bash ./w.sh builder "COMMAND" 2>&1 | tr -d '\0'`
  It copies the folder to `~/football/12-football` and runs COMMAND there. First run `bash judge/setup.sh` one time. Put anything with `$` into a script file.
- Temporary files: a scratch folder outside the project (make it).

## Read first
- `SPEC.md`, `judge/layout.mjs`, `judge/ref.mjs`, `judge/blood.mjs`, `reference/src/sim/*.js`
- `~/blood-tools/src/skills/blood/SKILL.md` in WSL, and then what it sends you to and what you need

Use the tools of the language as you see fit. The diary measures what an agent does, so do not run commands only to fill it.

## Method that I expect
1. Ball functions, random generator and squad first, then match and ai together. `node judge/run.mjs OUT.wasm one SEED` names the first number that differs; correct that, then the next.
2. Then `node judge/run.mjs OUT.wasm 60 1 6` (about one minute), then other first seeds (1001, 2001), to at least 400 matches in total.
3. The tests, the native program, and `check.sh`.

## Rules
- Speed matters later (hundreds of matches in a page), so no needless copies or allocation in a step. Equality comes first.
- The smallest code that does the work, in readable files (one for each of ball, data, match, ai, border, tests). Short comments that say why. No names of people, no local paths.
- Overflow traps, bounds checks and the ownership checker stay on, except the wrap that the random generator needs. If you need `unsafe`, say where and why.
- `check.sh` takes about a minute: run independent parts at the same time, at most 6 processes. Never drop a check to save time. Kill only a process that you started, by its PID.
- No paid service, no global install, no change to Claude Code settings, no other agents.

## Report (short, facts only)
- files and line counts, the last output of `check.sh` and its time, number of matches compared
- the planted error and what found it; the original tests that you could not write
- what is not covered, each deviation from SPEC.md
- a list of the mistakes that the compiler found, those that only the judge found, and those that a trap found at run time (one line each, with the message). Include wrong guesses about the language, and the help that corrected them. This list goes into a public document, good or bad for Blood, so be exact and do not make it look better.
