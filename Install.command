#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-}" in
  ""|--build-only) ;;
  *) echo "Usage: bash Install.command [--build-only]" >&2; exit 2 ;;
esac
[[ $(uname -s) == Darwin ]] || { echo "Requires macOS and Xcode 15 or newer." >&2; exit 1; }
for tool in xcrun codesign hdiutil python3; do command -v "$tool"; done
xcrun --find clang
xcrun --find swiftc
sdk=$(xcrun --sdk macosx --show-sdk-path)
sh build.sh
if command -v node >/dev/null; then node test.cjs; fi
mkdir -p dist
stage=$(mktemp -d "$PWD/dist/build.XXXXXXXX")
mount="$stage/mounted"
app="$stage/image/Visionary.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources" "$mount"
plutil -lint Info.plist
cp Info.plist "$app/Contents/"
cp Visionary.icns check.js Sources/Visionary/Resources/index.html "$app/Contents/Resources/"
exe="$app/Contents/MacOS/Visionary"
xcrun swiftc -parse-as-library -O -sdk "$sdk" -target "$(uname -m)-apple-macosx13.0" Sources/Visionary/Visionary.swift -o "$exe"
codesign --force --sign - "$app"
codesign --verify --strict --deep "$app"
python3 - "$exe" <<'PY'
import subprocess, sys
subprocess.run([sys.argv[1], '--check'], check=True, timeout=120)
PY
dmg=Visionary-1.0.dmg
hdiutil create -volname Visionary -srcfolder "$stage/image" -format UDZO "$stage/$dmg"
hdiutil verify "$stage/$dmg"
hdiutil attach -readonly -nobrowse -mountpoint "$mount" "$stage/$dmg"
trap 'hdiutil detach "$mount"' EXIT
codesign --verify --deep --strict "$mount/Visionary.app"
[[ $(plutil -extract CFBundleShortVersionString raw "$mount/Visionary.app/Contents/Info.plist") == 1.0 ]]
hdiutil detach "$mount"
trap - EXIT
python3 package.py
if [[ -e dist/$dmg ]]; then mv "dist/$dmg" "$stage/previous-$dmg"; fi
mv "$stage/$dmg" dist/
echo "$PWD/dist/$dmg"
if [[ ${1:-} == --build-only ]]; then exit 0; fi
dest="$HOME/Applications/Visionary.app"
mkdir -p "$HOME/Applications"
if [[ -e "$dest" ]]; then
  if pgrep -x Visionary >/dev/null; then
    echo "Quit Visionary before replacing the installed app." >&2
    exit 1
  fi
  backup=$(mktemp -d "$HOME/Applications/Visionary-backup.XXXXXXXX")
  mv "$dest" "$backup/"
  echo "Previous version saved in $backup"
fi
ditto "$app" "$dest"
codesign --verify --strict --deep "$dest"
open "$dest"
sleep 2
pgrep -fl "$dest/Contents/MacOS/Visionary"
