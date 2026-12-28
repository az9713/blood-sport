# Brief: the coach server, in Blood

Read `SPEC-2.md` part 3 for the purpose. You build one small Blood program in `coach/`. It serves the game page on this PC and asks Claude Opus for tactics through the program `claude`. Blood 0.0.25 is pre-alpha: your memory of the language is not reliable, the compiler is the authority. I accept the work by running the checks myself. A false PASS is worse than "not done".

## Places and method
- Change only `coach/`. Another agent works in `blood/` at the same time. Do not touch `blood/`, `judge/`, `web/`, `reference/`, `w.sh`, and do not use git.
- Edit on Windows. Run in WSL on a copy, always through the recorder: from Git Bash in the project folder
  `MSYS_NO_PATHCONV=1 wsl -- bash ./w.sh coach-builder "cd coach && COMMAND" 2>&1 | tr -d '\0'`
  Put anything with `$` into a script file.
- Read first: `~/blood-tools/src/skills/blood/SKILL.md` in WSL, what it sends you to, `~/blood-tools/src/pkg/http/README.md` and `~/blood-tools/src/pkg/json` or what exists for JSON. `projects/03-approval-gate` and `projects/05*` show how an accepted project depends on a package of the Blood repo at tag v0.0.25.
- Temporary files: a scratch folder outside the project.

## The program
`coach --page DIR [--port 5272] [--claude PATH] [--max-calls 20]`, listening on 127.0.0.1 only.

- `GET /...`: the files of DIR (html, js, css, wasm, json, png, jpg, webp, glb, bin, with the correct content type). No path may leave DIR.
- `GET /coach`: `{"calls":n,"max":n,"stopped":null or "reason"}`.
- `POST /coach`: the body is a JSON object with numbers and short fixed words only (at most 16 KB). Fields: `minute, score:[us,them], us:{form,press,line,width,risk,shoot,stamina,shots,xg,possession}, them:{the same}, chance:{win,draw,loss}, bench:[{role,rating}]`. Unknown or wrong fields give 400. The program writes the prompt itself; no text from the request goes into the prompt, only checked numbers and words from a fixed list.
  It runs `claude -p PROMPT --model claude-opus-5-6 --tools "" --setting-sources "" --strict-mcp-config --disable-slash-commands --output-format stream-json --verbose` as an argument list, never through a shell, in an empty folder, with a time limit of 60 s.
  Opus answers with JSON: up to 3 tactics (`name` at most 40 characters, `why` at most 200, `form` 0 to 2, `press` 0 to 2, `line` -10 to 10, `width` 0.7 to 1.3, `risk` 0 to 2, `shoot` 0.5 to 2). The program checks it, moves numbers to the nearest limit, removes control characters, and returns `{"tactics":[...],"ms":n}`. An answer that is not usable gives 502 with a reason.

## No extra cost: the most important rule
The user pays for a Claude subscription and permits no other cost.
- The program refuses to start if `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN` or a cloud provider switch of Claude Code (`CLAUDE_CODE_USE_BEDROCK`, `CLAUDE_CODE_USE_VERTEX`) is set. Never use `--bare`.
- In the output of `claude`, the first `system`/`init` event must have `"apiKeySource":"none"`. If a rate limit event says `"isUsingOverage":true`, or a limit is reached, or the source is not `none`, the program stops all later calls until it is started again (`stopped` gives the reason).
- At most `--max-calls` calls in one run, one at a time, no automatic retry.
- **You must not call the real `claude`, not one time, not even for a test.** Write a small fake `claude` (a shell script) that prints recorded-style events. I do the first real call.

## Safety on this PC
Any web page that the user opens can send a request to 127.0.0.1. So `POST /coach` needs `Content-Type: application/json`, a `Host` of `127.0.0.1:PORT` or `localhost:PORT`, and an `Origin` that is the same host. Everything else gets 403. No CORS headers.

## Done means
- `coach/check.sh` runs `blood check`, `blood lint`, `blood test`, the build, and a script that starts the server on a free port with the fake `claude` and tests: page files, path escape (also encoded), each refusal, a good answer, a bad answer, a slow answer (time limit, with a shorter limit for the test), an API key in the environment, `apiKeySource` that is not `none`, `isUsingOverage`, the maximum of calls, and that quotes or line breaks cannot change the arguments. One line `PASS` or `FAIL` for each, about one minute in total. Plant one error in a copy of the code (for example the `Origin` check removed) and show that a test finds it.
- The capabilities (`caps`) in `package.blood` are as small as the packages permit. Show what the compiler says if the code tries to use one that is not in the list; this is one of the claims about Blood that we want to test.
- Smallest code that does the work. No personal names or local paths in files. Kill only a process that you started, by its PID. No global install, no other agents, no changes to Claude Code settings.

## Report (short, facts only)
Files and line counts, the last output of `check.sh` with its time, what is not covered, deviations, and a list of your mistakes about the language: which the compiler found, which only a test found, and which help corrected them. The list goes into a public document, good or bad for Blood, so be exact.
