#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Build the Windows version on Linux:
#   nix-shell -p curl unzip zip nsis librsvg imagemagick python3 gnutar bzip2 --run windows/build.sh
# Makes windows/build/AwesomeArtists-Setup.exe
set -euo pipefail
cd "$(dirname "$0")"
EV=45.4.1   # Electron version
URL=https://github.com/electron/electron/releases/download/v$EV
ZIP=electron-v$EV-win32-x64.zip
VERSION=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' app/package.json)
:
mkdir -p cache; rm -rf build; mkdir -p build/AwesomeArtists
[ -f cache/$ZIP ] || { curl -fL --retry 3 -o cache/$ZIP.part $URL/$ZIP; mv cache/$ZIP.part cache/$ZIP; }
curl -fsSL -o cache/SHASUMS256.txt $URL/SHASUMS256.txt
(cd cache && grep -F "*$ZIP" SHASUMS256.txt | sha256sum -c -)
D=build/AwesomeArtists
unzip -q cache/$ZIP -d $D
mv $D/electron.exe $D/AwesomeArtists.exe
mv $D/LICENSE $D/LICENSE.electron.txt
rm -f $D/resources/default_app.asar
cp ../LICENSE $D/LICENSE-AWESOME-ARTISTS.txt
cp -r app $D/resources/app
cp -rL ../www $D/resources/app/www
cp ../VOICES.md $D/VOICES.txt
../tools/get_voices.sh windows $D/resources/app
rsvg-convert -w 256 -h 256 ../data/org.sona.AwesomeArtists.svg -o build/icon.png
magick build/icon.png -define icon:auto-resize=256,64,48,32,16 $D/resources/app/icon.ico
# Nothing may be missing.
for f in main.js voices.js icon.ico www/index.html www/app.js www/voice.js www/newbooks.js voices/kristin/voice.onnx voices/joe/voice.onnx voices/espeak-ng-data/en_dict node_modules/sherpa-onnx-win-x64/sherpa-onnx.node; do [ -s "$D/resources/app/$f" ] || { echo "MISSING: $f"; exit 1; }; done
makensis -V2 -DSRC=build/AwesomeArtists -DOUT=build/AwesomeArtists-Setup.exe -DVERSION=$VERSION -NOCD installer.nsi
ls -l build
