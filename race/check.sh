#!/bin/bash
# The judge of the judge:   check.sh TASK...   The hidden tests must accept the correct solution in both languages, and refuse the unchanged rules and
# each planted mistake (solve.py mistakes). LANGS="js" checks one language, and JOBS (now 4) is the number of tests at the same time. The two solutions were written apart from each other, each from the text.
set -u; cd "$(dirname "$0")/.." || exit 9; export PROJECT=$PWD OUT; OUT=$PWD/out; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; bash judge/setup.sh >/dev/null || exit 9
one() { # one TASK LANGUAGE right|nothing|NUMBER [NAME]
    d="$T/$1-$2-$3"; mkdir -p "$d/src"; if [ $2 = js ]; then cp -r out/ref "$d/src/sim"; cp out/fmath.wasm "$d/src/"; s="$d/src/sim"; else cp blood/*.blood "$d/"; s=$d; fi
    case $3 in right) python3 race/solve.py $1 $2 "$s";; nothing) ;; *) python3 race/solve.py $1 $2 "$s" $3;; esac || { echo "FAIL $1 $2 $3 does not apply"; return; }
    if [ $3 = right ]; then W=12 bash race/test.sh $1 $2 "$d" >"$d.log" 2>&1; else W=4 QUICK=1 bash race/test.sh $1 $2 "$d" >"$d.log" 2>&1; fi; r=$?
    if [ $3 = right ]; then [ $r = 0 ]; else [ $r = 1 ] && grep -q '^FAIL matches' "$d.log" && ! grep -qE '^FAIL (build|orig)|crash' "$d.log"; fi && echo "PASS $1 $2 $3 ${4:-}" || { echo "FAIL $1 $2 $3 ${4:-}"; cat "$d.log"; }
}
export -f one; export T
for t in "$@"; do W=12 bash race/test.sh $t prepare; for l in ${LANGS:-js blood}; do one $t $l right; done; done >"$T/all"
python3 race/solve.py mistakes | while read -r t l i name; do case " $* | ${LANGS:-js blood} " in *" $t "*"|"*" $l "*) echo "$t $l $i $name";; esac; done >"$T/list"
for t in "$@"; do for l in ${LANGS:-js blood}; do echo "$t $l nothing the unchanged rules" >>"$T/list"; done; done
xargs -P "${JOBS:-4}" -d '\n' -I{} bash -c 'read -r t l i n <<<"$1"; one $t $l $i "$n"' _ {} <"$T/list" >>"$T/all"; cat "$T/all"; ! grep -q '^FAIL' "$T/all"
