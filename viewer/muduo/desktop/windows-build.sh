#!/usr/bin/env bash
# Compile from x86-64 Linux with GCC / GNU binutils supporting i386pep.
# Usage: cd v1 && bash windows-build.sh game.cpp Nightwalk.exe
set -euo pipefail
export LC_ALL=C.UTF-8
game=${1:-game.cpp}
out=${2:-Nightwalk.exe}
src=$(cd -- "$(dirname -- "$0")" && pwd)
tmp=$(mktemp -d "$src/.hostbuild.XXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
flags=(-std=c++17 -O2 -ffreestanding -fno-exceptions -fno-rtti -fno-stack-protector
       -fno-asynchronous-unwind-tables -fno-unwind-tables -fno-ident -fno-builtin
       -fno-threadsafe-statics -fno-use-cxa-atexit -fno-tree-loop-distribute-patterns
       -fPIE -fshort-wchar -mabi=ms -mno-red-zone -maccumulate-outgoing-args -fno-math-errno
       -D_WIN32 -D_WIN64 -DUNICODE -D_UNICODE)
g++ "${flags[@]}" -Wall -Wextra -c "$src/win.cpp" -o "$tmp/win.o"
g++ "${flags[@]}" -c "$game" -o "$tmp/game.o"
g++ -std=c++17 "$src/win-icon.cpp" -o "$tmp/win-icon"
"$tmp/win-icon" > "$tmp/icon.o"
if nm "$tmp/game.o" | grep -E ' _GLOBAL__sub_I| __cxa'; then
    echo 'Use constant initializers or initialize explicitly in game_init().' >&2
    exit 1
fi
# Reject GOT-relative references from ELF inputs. PE does not provide an
# ELF GOT, so callbacks must refer to local function definitions.
if readelf -Wr "$tmp/win.o" "$tmp/game.o" | grep -E 'GOTPCREL'; then
    echo 'Unsupported external address taken. Wrap the imported call in a local function.' >&2
    exit 1
fi
# Build normal import libraries from declarations. The shell creates throwaway
# link inputs solely for --out-implib; only system DLL names appear in the PE.
libs=()
for dll in kernel32 user32 shell32 gdi32 winmm opengl32 msvcrt; do
    base="$tmp/$dll"
    awk -F, -v k="SYS($dll" '$1==k {print $3}' "$src/win.cpp" > "$base.names"
    { printf 'LIBRARY %s.dll\nEXPORTS\n' "${dll^^}"; cat "$base.names"; } > "$base.def"
    awk 'BEGIN {print ".text"} {print ".globl "$1"\n"$1": ret"}' "$base.names" |
        as --64 -o "$base.o"
    ld -mi386pep --shared --no-insert-timestamp --out-implib "$base.a" "$base.def" "$base.o" -o "$base.dll"
    libs+=("$base.a")
done
# Binutils accepts the ELF input objects directly, preserving RELA addends.
# Adapt only the section name conventions in the default PE linker script.
ld -mi386pep --verbose | sed -n '/^======/ , /^=====/p' | sed '1d;$d
s/\*(\.rdata)/\*(.rdata .rodata .rodata.* .data.rel.ro .data.rel.ro.*)/
s/\*(\.data)/\*(.data .data.rel.local .data.rel)/
s/\*(\.bss)/\*(.bss .bss.*)/
' > "$tmp/windows.ld"
ld -mi386pep --subsystem windows:6.0 --no-insert-timestamp --dynamicbase \
    --nxcompat --stack 0x800000,0x800000 -T "$tmp/windows.ld" --strip-all \
    --entry WinMainCRTStartup "$tmp/win.o" "$tmp/game.o" "$tmp/icon.o" "${libs[@]}" -o "$out"
objdump -p "$out" > "$tmp/info"
grep -E 'file format|Subsystem[[:space:]]|DLL Name:' "$tmp/info"
# A missing import descriptor, entry point, resource RVA or CPU target indicates
# a broken cross-link rather than a successful desktop build.
for pattern in 'file format pei-x86-64' 'AddressOfEntryPoint[[:space:]]+0*[1-9a-f]' 'Windows GUI' \
               'DLL Name: USER32.dll' 'DLL Name: WINMM.dll' 'DLL Name: KERNEL32.dll' \
               'DLL Name: OPENGL32.dll' 'DLL Name: MSVCRT.dll' 'DLL Name: GDI32.dll' 'DLL Name: SHELL32.dll' 'DYNAMIC_BASE' 'NX_COMPAT' \
               'Resource Directory section:'; do
    grep -Eq "$pattern" "$tmp/info" || { echo "PE check failed: $pattern" >&2; exit 1; }
done
[[ $(grep -c 'Leaf: Addr:' "$tmp/info") -eq 5 ]]
