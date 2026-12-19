#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
"${ZIG:-zig}" c++ -target wasm32-freestanding -O3 -std=c++17 -fno-exceptions -fno-rtti -fno-threadsafe-statics -nostdlib -mbulk-memory -ffreestanding -c host.cpp -o core.o
trap 'rm -f core.o' EXIT
"${ZIG:-zig}" wasm-ld --no-entry --allow-undefined --strip-all --export-memory --export=data --export=size --export=start --export=keys --export=pixels --export=frame --export=status --export=station --export=collected --export=awake --export=seatCase core.o -o core.wasm
