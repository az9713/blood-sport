#!/bin/bash
# Builds the page into play/, with the accepted rules and the matches that Opus coached.
set -e; cd "$(dirname "$0")"; npx vite build --config web/vite.config.js; cp out/football.wasm play/; mkdir -p play/rec; cp rec/opus-*.json play/rec/
