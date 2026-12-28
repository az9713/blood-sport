#!/bin/bash
# Copies this folder to WSL and runs a command there, with the build diary switched on. Usage: DIARY_WHO is argument 1, the command is the rest.
. ~/blood-tools/env.sh; export PATH=~/football/bin:$PATH DIARY_WHO="$1"; shift
D=$(cd "$(dirname "$0")" && pwd); W=~/football/12-football; mkdir -p "$W"
rsync -a --exclude out --exclude node_modules --exclude play "$D/" "$W/" && cd "$W" && eval "$@"
