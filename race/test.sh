#!/bin/bash
# The hidden tests, in Linux with blood and node:   test.sh TASK js|blood FOLDER   where FOLDER is what an agent leaves: src/sim (js) or *.blood.
# They build the program, run the original tests, and compare 24 complete matches with the correct solution.   PROJECT = the football project
set -u; P=${PROJECT:-$(cd "$(dirname "$0")/.." && pwd)}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; bad=0
say() { if [ "$1" = 0 ]; then echo "PASS $2"; else echo "FAIL $2"; bad=1; fi; }
# In the matches for the harder tasks, the rule acts often: many fouls, or level after the second half.
case $1 in
bench) S=(5002 5019 5028 5036 5054 5117 5017 5026 5029 5031 5033 5039 5041 5043 5049 5052 5058 5059 5158 5221 5032 5042 5035 5332);;
extra) S=(5471 5492 5516 5243 5329 5177 5007 5158 5239 5113 5012 5129 5167 5188 5279 5297 5402 5404 5426 5464 5114 5117 5010 5045);;
*) S=($(seq 5001 5024));; esac
N=${#S[@]}; W=${W:-6}
trace() { for i in $(seq 0 $((W - 1))); do node "$P/race/trace.mjs" "$T/$1/judge" "$2" $(for ((k = i; k < N; k += W)); do echo ${S[k]}; done) >"$T/$1.$i" & done; wait; cat "$T/$1".[0-9]*; }
for v in base right mine; do mkdir -p "$T/$v/out"; cp -r "$P/judge" "$T/$v/"; cp -r "$OUT/ref" "$OUT/fmath.wasm" "$T/$v/out/"; done
python3 "$P/race/solve.py" "$1" js "$T/right/out/ref" || exit 9
# The matches of the original and of the correct solution are played one time only.
V=$(cat "$P/race/trace.mjs" "$P/race/solve.py" "$0" | cksum | cut -d' ' -f1); B="$OUT/race-$1-base-$V"; R="$OUT/race-$1-right-$V"
[ -s "$B" ] || { trace base js >"$T/b.all"; mv "$T/b.all" "$B"; }
[ -s "$R" ] || { trace right js >"$T/r.all"; mv "$T/r.all" "$R"; }
[ "$2" = prepare ] && exit 0
if [ "$2" = js ]; then
    what=js; rm -r "$T/mine/out/ref"; cp -r "$3/src/sim" "$T/mine/out/ref"
    mkdir -p "$T/t/src"; cp -r "$3/src/." "$T/t/src/"; cp -r "$P/reference/tests" "$T/t/"; [ "$1" = extra ] && sed -i 's/m.half = 2;/m.half = 4;/' "$T/t/tests/rules.test.mjs"; echo '{"type":"module"}' >"$T/t/package.json"
    ( cd "$T/t" && node --test tests/rules.test.mjs tests/human.test.mjs ) >"$T/log" 2>&1; say $? "original tests: $(grep -cE '^(ok|✔|    ✔)' "$T/log") ok"
else
    what="$T/mine.wasm"; mkdir "$T/b"; cp "$3"/*.blood "$T/b/"; cp "$P/blood/football_tests.blood" "$T/b/"; [ "$1" = extra ] && sed -i 's/^    m.half = 2$/    m.half = 4/' "$T/b/football_tests.blood"
    ( cd "$T/b" && blood build football.fb_size -o "$what" --cdylib --target wasm32-unknown-unknown ) >"$T/log" 2>&1; say $? "build: $(tail -1 "$T/log")"
    ( cd "$T/b" && blood test ) >"$T/log" 2>&1; say $? "original tests: $(tail -1 "$T/log")"
fi
[ -n "${QUICK:-}" ] && export EXPECT="$R" # for a planted mistake, the first match that is different is enough
trace mine "$what" >"$T/mine.all"
active=$(diff "$B" "$R" | grep -c '^>'); good=$(comm -12 <(sort "$R") <(sort "$T/mine.all") | wc -l)
hit=$(comm -12 <(diff "$B" "$R" | sed -n 's/^> //p' | sort) <(sort "$T/mine.all") | wc -l)
[ "$good" = $N ]; say $? "matches: $good of $N equal to the correct solution; the rule acts in $active of them, and $hit of these are equal"
grep -m2 crash "$T/mine.all"; exit $bad
