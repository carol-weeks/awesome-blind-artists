#!/usr/bin/env bash
# Build Awesome Blind Artists for Android: cd mobile/android && nix-shell sdk.nix --run ./build.sh
# Makes build/AwesomeArtists.apk with the app from ../www, signed with release.keystore.
# The key inside release.keystore is still named "sonadrawing" (its first name); that is fine.
# Keep release.keystore and its password file safe (they are not in git):
# phones only accept updates signed with the same key.
set -euo pipefail
cd "$(dirname "$0")"
BT=$ANDROID_HOME/build-tools/35.0.0
JAR=$ANDROID_HOME/platforms/android-35/android.jar
VERSION_CODE=${VERSION_CODE:-5}
VERSION_NAME=${VERSION_NAME:-1.4.0}
:
rm -rf build && mkdir -p build/gen build/classes build/dex build/assets build/lib
cp -rL ../../www build/assets/www
../../tools/get_voices.sh android build/get
mv build/get/voices build/assets/voices
cp ../../LICENSE ../../VOICES.md build/assets/
for abi in arm64-v8a armeabi-v7a x86_64; do cp -r build/get/engine/jni/$abi build/lib/; done
# Nothing may be missing.
for f in www/index.html www/app.js www/voice.js www/newbooks.js voices/kristin/voice.onnx voices/joe/voice.onnx voices/espeak-ng-data/en_dict; do [ -s "build/assets/$f" ] || { echo "MISSING: $f"; exit 1; }; done
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml --java build/gen -A build/assets -0 .onnx \
  --min-sdk-version 26 --target-sdk-version 34 \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  -o build/unsigned.apk build/res.zip
javac -nowarn --release 8 -encoding UTF-8 -classpath "$JAR:build/get/engine/classes.jar:build/get/engine/kotlin-stdlib.jar" \
  -d build/classes $(find src build/gen -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output build/dex \
  $(find build/classes -name '*.class') build/get/engine/classes.jar build/get/engine/kotlin-stdlib.jar
(cd build/dex && zip -q ../unsigned.apk classes*.dex)
(cd build && zip -qr unsigned.apk lib)
"$BT/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
if [ ! -f release.keystore ]; then
  PASS=$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9')
  echo "$PASS" > release.keystore.password
  chmod 600 release.keystore.password
  keytool -genkeypair -keystore release.keystore -storepass "$PASS" -keypass "$PASS" \
    -alias sonadrawing -keyalg RSA -keysize 3072 -validity 10000 \
    -dname "CN=Awesome Blind Artists" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks release.keystore --ks-key-alias sonadrawing \
  --ks-pass file:release.keystore.password --out build/AwesomeArtists.apk build/aligned.apk
"$BT/apksigner" verify build/AwesomeArtists.apk
echo "Built build/AwesomeArtists.apk"
