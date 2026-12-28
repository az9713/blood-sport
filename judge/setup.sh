#!/bin/bash
# Run in WSL inside the project copy: builds the math module and the patched reference in out/.
set -e; mkdir -p out; (cd judge/fmath && blood build fmath.root -o ../../out/fmath.wasm --cdylib --target wasm32-unknown-unknown)
node judge/patch.mjs reference/src/sim out/ref ../fmath.wasm
