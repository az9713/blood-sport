# The 30 original tests, run on the patched reference.
rm -rf out/t; mkdir -p out/t/src; cp -r reference/tests out/t/; cp reference/package.json out/t/; cp -r out/ref out/t/src/sim; cp out/fmath.wasm out/t/src/; cd out/t && node --test tests/rules.test.mjs tests/human.test.mjs | grep -E '^# (tests|pass|fail)|not ok|shoot-out'
