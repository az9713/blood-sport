#!/bin/bash
# The judge for the coach. It exits 0 only if all the expected results occur. It never starts the real `claude`:
# the judge gives the server the path of fake-claude.sh, and a `claude` that only fails is first on PATH.
set -u; cd "$(dirname "$0")" || exit 9; bad=0; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p out "$T/bin"
printf '#!/bin/sh\necho "the real claude is not permitted here" >&2; exit 9\n' >"$T/bin/claude"; chmod +x "$T/bin/claude"; export PATH="$T/bin:$PATH"
say() { if [ "$1" = 0 ]; then echo "PASS $2"; else echo "FAIL $2"; bad=1; fi; }
blood check >"$T/log" 2>&1; say $? "check"
blood lint >"$T/log" 2>&1; say $? "lint: $(tail -1 "$T/log")"
blood test >"$T/log" 2>&1; say $? "test: $(tail -1 "$T/log")"
blood build coach.main -o out/coach >"$T/log" 2>&1; say $? "build"
python3 judge.py out/coach & judge=$!

# One copy of the code gets one change at a time.
D=$PWD; mkdir "$T/w"; cd "$T/w" || exit 9
plant() { # plant NAME FILE SED
    cp -r "$D/workspace.blood" "$D/package.lock" "$D/core" "$D/server" .; sed -i "$3" "$2"
    if cmp -s "$2" "$D/$2"; then echo "FAIL $1 did not change the code"; bad=1; return 1; fi
}
# Code that the compiler must refuse, because `caps` does not contain the capability.
refuse() { # refuse NAME FILE SED MESSAGE
    plant "$@" || return
    if blood check >"$T/log" 2>&1; then echo "FAIL the compiler accepts: $1"; bad=1
    else grep -qF "$4" "$T/log"; say $? "the compiler refuses: $1: $(grep -F "$4" "$T/log" | head -1)"; fi
}
F='^pub fn prompt(s: Situation) -> str {'
refuse "a file read in core" core/advice.blood "s/$F/& let _ = std.sys.Fs.read(\"x\") ?? []\n/" 'std.sys.Fs'
refuse "a file read in core that asks its caller for the access" core/advice.blood "s/$F/pub fn prompt(s: Situation) -> str needs { std.sys.Fs } { let _ = std.sys.Fs.read(\"x\") ?? []\n/" 'std.sys.Fs'
refuse "a main that needs the terminal (.Tty)" server/main.blood 's/^    std.sys.Clock, std.sys.Env,/    std.sys.Tty, &/' 'package does not declare capability `.Tty`'
# `caps` of the server is as small as possible: without any one of them the compiler refuses the same code.
for c in Clock Fs Net Process Random Scheduler Env Stdio; do
    refuse "the server without .$c" server/package.blood "s/^\(    caps: .*\)\.$c\(, \|\]\)/\1\2/; s/, , /, /; s/\[, /[/; s/, \]/]/" "$c"
done
# Mistakes that compile. The judge must print FAIL for the named test.
mutant() { # mutant NAME FILE SED
    plant "$@" || return
    blood build coach.main -o "$T/$1" >"$T/log" 2>&1 || { echo "FAIL mutant $1 does not compile"; bad=1; }
}
caught() { # caught NAME EXPECTED-FAIL
    python3 "$D/judge.py" "$T/$1" >"$T/out-$1" 2>&1
    if grep -qF "FAIL $2" "$T/out-$1"; then echo "PASS mutant $1 is caught by $(grep -c ^FAIL "$T/out-$1") tests, for example: $2"
    else echo "FAIL mutant $1 survived"; return 1; fi
}
mutant no-origin-check server/main.blood 's/ && (req.header("Origin") ?? "") == "http:\/\/$host"$//'
mutant overage-ignored core/advice.blood '/if limit.overage/d'
mutant calls-not-counted server/main.blood '/^        s.calls += 1$/d'
wait $judge || bad=1
caught no-origin-check "403: Origin of a web page" >"$T/m1" & p1=$!
caught overage-ignored "stop: isUsingOverage" >"$T/m2" & p2=$!
caught calls-not-counted "--max-calls 2" >"$T/m3" & p3=$!
for p in $p1 $p2 $p3; do wait $p || bad=1; done; cat "$T"/m[123]
exit $bad
