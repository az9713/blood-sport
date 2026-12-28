"""The race: race.py OUT_FOLDER TASK...     for example: race.py out/race lead press
For each task, one run in Blood and one in JavaScript start at the same time. Each run is a new Claude Code process with no
settings, hooks, skills, memory or MCP servers. It works in its own folder and its shell can start only ./x, which runs one
command in Linux in that folder. The hidden tests stay outside and run after the end (test.sh).
Cost: the subscription only. A run is stopped at the first event that shows an API key, extra usage or a refused limit."""
import json, os, re, shutil, subprocess, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE)
MODEL, MINUTES, DOLLARS = "claude-opus-5-6", 45, 10 # the same limits for each run
NAME = {"blood": "Blood 0.0.25", "js": "JavaScript (Node.js 22)"}
DOCS = {"blood": "The rules are in *.blood, and the tests are in football_tests.blood. `blood check`, `blood lint` and `blood test` work in this folder. Blood is new, so do not trust your memory of it. Its guide for agents is ~/blood-tools/src/skills/blood/SKILL.md, and `blood guide` prints more. Read them with ./x.",
        "js": "The rules are in src/sim/*.js, and the tests are in tests/. `node --test tests/rules.test.mjs tests/human.test.mjs` works in this folder. Do not change src/sim/m.js."}
PROMPT = """Read TASK.md in this folder. Make the change in {name}, in the files of this folder, and test it well before you stop. Hidden tests will check it.
The commands run on Linux. Your shell accepts only this form: ./x 'COMMAND' . It runs COMMAND with sh on Linux in this folder. Use one ./x for each call, with no pipe or && outside the quotes.
{docs}
Stay in this folder, except to read the documentation of the language. There is no network. Nobody can answer questions. You have at most {minutes} minutes."""

def wsl(path): return re.sub(r"^([A-Za-z]):", lambda m: "/mnt/" + m[1].lower(), path.replace("\\", "/"))
def write(path, text):
    with open(path, "w", encoding="utf8", newline="\n") as f: f.write(text)

def stop_reason(e):
    if e.get("type") == "system" and e.get("subtype") == "init" and e.get("apiKeySource") != "none": return "an API key"
    if e.get("type") == "rate_limit_event":
        i = e.get("rate_limit_info", {})
        if i.get("isUsingOverage"): return "extra usage"
        if i.get("status") == "rejected": return "a plan limit"

def refusals(content):
    """How many commands with `blood` the compiler refused. Texts of the guide do not count."""
    runs = {c["id"] for c in content if c.get("type") == "tool_use" and re.search(r"\bblood (check|lint|test|build|run)\b", c["input"].get("command", ""))}
    return sum(c.get("type") == "tool_result" and c["tool_use_id"] in runs and bool(re.search(r"\[\w+\] (rejected|unsupported) \w+", json.dumps(c.get("content")))) for c in content)

def run(out, task, lang):
    name = f"{task}-{lang}"; work = os.path.join(out, name)
    if os.path.exists(work): sys.exit(f"{work} exists. A run is not repeated or replaced.")
    os.makedirs(work); write(os.path.join(work, "TASK.md"), "".join(open(os.path.join(HERE, f), encoding="utf8").read() for f in ("common.md", task + ".md")))
    if lang == "blood":
        for f in os.listdir(os.path.join(GAME, "blood")): shutil.copy(os.path.join(GAME, "blood", f), work)
    else:
        shutil.copytree(os.path.join(GAME, "out", "ref"), os.path.join(work, "src", "sim")); shutil.copy(os.path.join(GAME, "out", "fmath.wasm"), os.path.join(work, "src"))
        shutil.copytree(os.path.join(GAME, "reference", "tests"), os.path.join(work, "tests")); write(os.path.join(work, "package.json"), '{"type":"module"}\n')
    if task == "extra": # this test starts a shoot-out: with the new rule it must start from half 4, and this also passes with the old rules
        t = os.path.join(work, "football_tests.blood" if lang == "blood" else "tests/rules.test.mjs"); x = open(t, encoding="utf8").read(); assert x.count("m.half = 2") == 1; write(t, x.replace("m.half = 2", "m.half = 4"))
    write(os.path.join(out, name + ".sh"), f". ~/blood-tools/env.sh\ncd '{wsl(work)}' && exec sh \"$1\"\n")
    write(os.path.join(work, "x"), f"#!/bin/sh\nprintf '%s\\n' \"$1\" > .x-$$\nMSYS_NO_PATHCONV=1 wsl -d Ubuntu -- bash '{wsl(out)}/{name}.sh' .x-$$ </dev/null 2>&1; r=$?; rm .x-$$; exit $r\n")
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "ANTHROPIC"))} | {"CLAUDE_CODE_DISABLE_AUTO_MEMORY": "1", "BASH_DEFAULT_TIMEOUT_MS": "300000"}
    start = time.monotonic(); end = "finished"
    p = subprocess.Popen([shutil.which("claude"), "-p", PROMPT.format(name=NAME[lang], docs=DOCS[lang], minutes=MINUTES), "--model", MODEL, "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--tools", "Bash,Read,Write,Edit,Glob,Grep",
        "--allowedTools", "Bash(./x:*)", "Read(./**)", "Write(./**)", "Edit(./**)", "Glob", "Grep", "--permission-mode", "dontAsk", "--max-budget-usd", str(DOLLARS), "--output-format", "stream-json", "--verbose"],
        cwd=work, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, encoding="utf8", errors="replace")
    late = threading.Timer(MINUTES * 60, p.kill); late.start(); events = []
    with open(os.path.join(out, name + ".jsonl"), "w", encoding="utf8") as log:
        for line in p.stdout:
            log.write(line); log.flush()
            if not line.startswith("{"): continue
            e = json.loads(line); events.append(e); why = stop_reason(e)
            if why: end = "stopped: " + why; p.kill()
    p.wait(); late.cancel(); seconds = round(time.monotonic() - start)
    if end == "finished" and seconds >= MINUTES * 60: end = "time limit"
    last = next((e for e in reversed(events) if e.get("type") == "result"), {}); u = last.get("usage", {})
    content = [c for e in events if e.get("type") in ("assistant", "user") for c in (e["message"]["content"] if isinstance(e["message"]["content"], list) else [])]
    calls = [json.dumps(c["input"]) for c in content if c.get("type") == "tool_use"]
    d = {"task": task, "language": NAME[lang], "model": MODEL, "end": end if last.get("subtype") == "success" else f"{end}, {last.get('subtype')}", "seconds": seconds, "turns": last.get("num_turns"),
         "tokens": {k: u.get(k) for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens")}, "list_price_usd": round(last.get("total_cost_usd", 0), 2),
         "shell_calls": sum("./x" in c for c in calls), "guide_calls": sum("blood guide" in c or "SKILL.md" in c for c in calls), "compiler_refusals": refusals(content),
         "denied_calls": len(last.get("permission_denials", [])), "looked_outside": sorted({m for c in calls for m in re.findall(r"football/|solve\.py|test\.sh|race-\w+|(?:lead|press|bench|extra)-(?:blood|js)", c)} - {name})}
    write(os.path.join(out, name + ".json"), json.dumps(d, indent=1) + "\n"); print(json.dumps(d), flush=True)

if __name__ == "__main__":
    out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True)
    for task in sys.argv[2:]:
        both = [threading.Thread(target=run, args=(out, task, lang)) for lang in ("blood", "js")]
        for t in both: t.start()
        for t in both: t.join()
        if any("stopped" in open(os.path.join(out, f"{task}-{l}.json")).read() for l in ("blood", "js")): sys.exit("A cost guard stopped a run. No more runs start.")
