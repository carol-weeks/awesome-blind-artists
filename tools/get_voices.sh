#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Gets the two Piper voices (Kristin and Joe) and the free voice engine, sherpa-onnx, for
# Windows and Android. Every file is checked. They are kept in tools/cache (not in git).
# Usage: tools/get_voices.sh windows|android|linux OUTPUT_FOLDER
set -euo pipefail
KIND=$1; mkdir -p "$2"; OUT=$(cd "$2" && pwd); cd "$(dirname "$0")"; mkdir -p cache
V=1.13.8   # the last one that works out the sounds of English words by itself
GH=https://github.com/k2-fsa/sherpa-onnx/releases/download
get() {   # name, address, sha256
  [ -f "cache/$1" ] || { curl -fsSL --retry 3 -o "cache/$1.part" "$2"; mv "cache/$1.part" "cache/$1"; }
  echo "$3  cache/$1" | sha256sum -c --quiet -
}
voice() {   # name in the app, name of the voice, sha256
  get "$1.tar.bz2" "$GH/tts-models/vits-piper-en_US-$2-medium.tar.bz2" "$3"
  local t; t=$(mktemp -d); tar xjf "cache/$1.tar.bz2" -C "$t"
  mkdir -p "$OUT/voices/$1"; cp "$t"/*/en_US-$2-medium.onnx "$OUT/voices/$1/voice.onnx"; cp "$t"/*/tokens.txt "$t"/*/MODEL_CARD "$OUT/voices/$1/"
  # One set of pronunciation files is enough for both, and of those only English.
  if [ ! -d "$OUT/voices/espeak-ng-data" ]; then
    mkdir -p "$OUT/voices/espeak-ng-data/lang/gmw"
    (cd "$t"/*/espeak-ng-data && cp phondata phonindex phontab intonations en_dict "$OUT/voices/espeak-ng-data/" && cp lang/gmw/en* "$OUT/voices/espeak-ng-data/lang/gmw/")
  fi
  rm -rf "$t"
}
voice kristin kristin c2206f572df2956c50b1ae3367eebce3853c663e890cba8048cd62b1e4dbe6c7
voice joe joe 261b903a1fb2ce621e2b5b14233cd41223c3b9f9590f896c11daee4df22d9bd3
npm() { get "$1.tgz" "https://registry.npmjs.org/$1/-/$1-$V.tgz" "$2"; mkdir -p "$OUT/node_modules/$1"; tar xzf "cache/$1.tgz" --strip-components=1 -C "$OUT/node_modules/$1"; }
case $KIND in
windows) npm sherpa-onnx-node db2a7b8b18d950b6e9ca5c1c919afec33fd3dd2bfef1aade0bea5a9fe7a1f0f1; npm sherpa-onnx-win-x64 fe522f02a5c113c2567a43982107ef41ae517f9a431931e90731e7e4d4341073 ;;
linux) npm sherpa-onnx-node db2a7b8b18d950b6e9ca5c1c919afec33fd3dd2bfef1aade0bea5a9fe7a1f0f1; npm sherpa-onnx-linux-x64 13291bcd825da5858ca27a35443e9a2c229a40616c0910086de2db12c5c9312c ;;     # only for tests
android) get sherpa.aar $GH/v$V/sherpa-onnx-$V.aar 633c24321e06b1fe79feafa03ea16cbc0f8a286641e2da3559bac91bdb13bd96
  get kotlin-stdlib.jar https://repo1.maven.org/maven2/org/jetbrains/kotlin/kotlin-stdlib/2.0.21/kotlin-stdlib-2.0.21.jar f31cc53f105a7e48c093683bbd5437561d1233920513774b470805641bedbc09
  mkdir -p "$OUT/engine"; unzip -qo cache/sherpa.aar classes.jar 'jni/*/libonnxruntime.so' 'jni/*/libsherpa-onnx-jni.so' -d "$OUT/engine"; cp cache/kotlin-stdlib.jar "$OUT/engine/" ;;
esac
