#!/bin/bash
# The real `claude` of Windows for the coach server. It keeps the raw events of each call.
set -o pipefail; mkdir -p ~/football/opus; claude.exe "$@" | tee ~/football/opus/"$(date +%m%d-%H%M%S-%N)".jsonl
