#!/bin/sh
# Takes the place of `claude` in the tests, so that no test can cost money. It keeps its arguments and prints the
# events in the file `out`. If the file `wait` exists, it does not end, and it has a child, as a slow call does.
n=$(ls "$FAKE" | grep -c '^args'); for a; do printf '%s\0' "$a"; done >"$FAKE/args$n"
{ pwd; ls -A | wc -l; readlink /proc/$$/fd/0; } >"$FAKE/place"
if [ -e "$FAKE/wait" ]; then sleep 30 & echo "$$ $!" >"$FAKE/pids"; fi
if [ -e "$FAKE/drip" ]; then   # slow events: the first line comes in two parts, then one more event
    head -c 20 "$FAKE/out"; sleep 0.3; tail -c +21 "$FAKE/out"; sleep 1.2; echo '{"type":"assistant"}'
else cat "$FAKE/out"; fi
wait
