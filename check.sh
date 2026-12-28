#!/bin/bash
# All checks of the rules: step 1 and the tactics of step 2. It exits 0 only if every one gives the expected result.
#   bash check.sh [MATCHES] [FIRST SEED]        in Linux, with blood and node on the PATH; at most 6 processes
set -u; cd "$(dirname "$0")" || exit 1
N=${1:-60}; SEED=${2:-1}; bad=0; T=$(mktemp -d); start=$SECONDS
say() { if [ "$1" = 0 ]; then echo "PASS $2"; else echo "FAIL $2"; bad=1; fi; }
# All `fb_*` exports are in the module, whichever of them is the entry.
wasm() { blood build football.fb_size -o "$1" --cdylib --target wasm32-unknown-unknown; }

bash judge/setup.sh >"$T/log" 2>&1; say $? "setup of the judge: $(tail -1 "$T/log")"
cd blood || exit 1
blood check >"$T/log" 2>&1; say $? "blood check: $(tail -1 "$T/log")"
blood lint >"$T/log" 2>&1; say $? "blood lint: $(grep -c ' advice ' "$T/log") advices, $(grep -c ' warning ' "$T/log") warnings"
rm -f ../out/football.wasm ../out/football
wasm ../out/football.wasm >"$T/log" 2>&1; say $? "build for WebAssembly: $(tail -1 "$T/log")"

# At the same time: the tests, the native program, and a copy with two planted errors, one for each judge.
BLOOD_NO_VERDICT_CACHE=1 blood test >"$T/test" 2>&1 & p1=$!
blood build football.main -o ../out/football >"$T/native" 2>&1 & p2=$!
# This port really had the first one: a player who stumbles does not lose speed. The second one lets a
# player of the bench come on two times.
( cp -r . "$T/planted" && cd "$T/planted" && sed -i 's/\.Tumble | \.Stumble | \.Throwin/.Tumble | .Throwin/' match.blood &&
  ! cmp -s match.blood "$OLDPWD/match.blood" && cp match.blood one && sed -i 's/ && m\.benched\[a\]//' match.blood && ! cmp -s match.blood one && wasm "$T/planted.wasm" ) >"$T/build" 2>&1 & p3=$!
wait $p1; say $? "blood test: $(tail -1 "$T/test")"
wait $p2; say $? "native build: $(tail -1 "$T/native")"
wait $p3; say $? "build with the planted errors: $(tail -1 "$T/build")"
cd ..

# The judge must find the planted error as a wrong number, not as a crash.
node judge/run.mjs "$T/planted.wasm" 6 1 2 >"$T/planted.log" 2>&1; r=$?
[ $r = 1 ] && grep -q "^FAIL seed .* numbers differ" "$T/planted.log"
say $? "the judge finds the first planted error: $(grep -m1 '^FAIL seed' "$T/planted.log" | cut -c1-120)"

# The native program against the module and the reference: the same line for each seed.
cat >"$T/hash.mjs" <<'JS'
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const at = f => import(pathToFileURL(process.cwd() + '/judge/' + f)), Y = await at('layout.mjs'), { Ref } = await at('ref.mjs'), { Bld, load } = await at('blood.mjs');
const [who, ...seeds] = process.argv.slice(2), G = k => Y.G.indexOf(k);
for (const seed of seeds.map(Number)) {
  const c = { a: 0, b: 1, seed, halfMin: 2, diff: 1, human: -1, mustWin: false, wet: 0, auto: false }, m = who === 'js' ? new Ref(c) : new Bld(load(fs.readFileSync(who)), c);
  let h = 0xCBF29CE484222325n, s;
  do { m.step(null); m.events(); s = m.read(); if (s[G('tick')] % 100 === 0) for (const b of new Uint8Array(Float64Array.from(s).buffer)) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001B3n); } while (Y.STATE[s[G('state')]] !== 'full');
  console.log(`${seed} ${s[G('tick')]} ${s[G('score0')]}-${s[G('score1')]} ${h.toString(16).padStart(16, '0')}`);
}
JS
node "$T/hash.mjs" out/football.wasm 1 2 3 4 5 6 >"$T/w" 2>&1 & p2=$!
node "$T/hash.mjs" js 1 2 3 4 5 6 >"$T/j" 2>&1 & p3=$!
node judge/tactics.mjs out/football.wasm >"$T/t" 2>&1 & p4=$!
node judge/tactics.mjs "$T/planted.wasm" >"$T/tp" 2>&1 & p5=$!
out/football 1 2 3 4 5 6 >"$T/n" 2>&1; r=$?
wait $p2 $p3
[ $r = 0 ] && [ "$(wc -l <"$T/n")" = 6 ] && cmp -s "$T/n" "$T/w"; say $? "native and WebAssembly give the same hash for 6 matches: $(tail -1 "$T/n")"
cmp -s "$T/n" "$T/j"; say $? "native and the reference give the same hash for 6 matches"

wait $p4; r=$?; sed 's/^/  /' "$T/t"; say $r "judge of the tactics: $(grep -c '^PASS' "$T/t") of $(wc -l <"$T/t") parts"
wait $p5; r=$?; [ $r = 1 ] && grep -q '^FAIL refused: a bench player who is used' "$T/tp"
say $? "the judge of the tactics finds the second planted error: $(grep -m1 '^FAIL' "$T/tp")"

node judge/run.mjs out/football.wasm "$N" "$SEED" 5 >"$T/log" 2>&1; r=$?; sed '$d' "$T/log"; say $r "judge: $(tail -1 "$T/log")"
rm -rf "$T"; echo "$((SECONDS - start)) s"; exit $bad
