#!/usr/bin/env bash
# Rebuild the full asset pack, then both desktop clients.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p frames cache
python buildmap.py
python buildworld.py
python textures.py
python navigation.py
python trunk_nav.py
g++ -O2 -std=c++17 contact.cpp headless.cpp -ldl -o contact
./contact
python pack.py
g++ -O2 -std=c++17 game.cpp linux.cpp -l:libSDL2-2.0.so.0 -ldl -o Nightwalk
bash windows-build.sh game.cpp Nightwalk.exe
