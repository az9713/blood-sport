# Coverage of many matches: a place counts as not reached only if NO part reached it.
N=${1:-60}; for k in 0 1 2 3 4 5; do node judge/coverage.mjs $N $((1+k*N)) > out/cov$k.txt & done; wait
grep -h '^events' out/cov?.txt | head -2; cat out/cov?.txt | grep '^  ' | sort | uniq -c | awk '$1==6{$1="";print}' > out/never.txt; wc -l < out/never.txt; grep -vE '^ [a-z]+.js:[0-9]+ (\|\||\?\?|: 0)' out/never.txt
