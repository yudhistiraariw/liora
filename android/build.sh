#!/usr/bin/env bash
# Rebuild from a checkout with JDK 17+ and Android SDK 35. Keys stay outside the project.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK}"
: "${LIORA_KEYSTORE:?Set LIORA_KEYSTORE to your private signing keystore}"
: "${LIORA_STORE_PASS:?Set LIORA_STORE_PASS in the local shell}"
tools=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
platform=${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
build=$(mktemp -d)
trap 'rm -rf "$build"' EXIT
mkdir -p "$build"/{bundle,classes,assets} android/build
cp -R public/{img,fonts,index.html,*.js,style.css} "$build/assets/"
if [ -z "${LIORA_AUDIO_DIR:-}" ]; then
  node android/render-audio.mjs "$build/assets/sound"
else
  cp -R "$LIORA_AUDIO_DIR" "$build/assets/sound"
fi
test "$(find "$build/assets/sound" -name '*.ogg' | wc -l)" -eq 80 || {
  echo 'Audio Android belum lengkap. Buat ulang cache 77 variasi musik dan 3 efek dengan android/render-audio.mjs.' >&2
  exit 1
}
"$tools/aapt2" compile --dir android/res -o "$build/res.zip"
"$tools/aapt2" link -I "$platform" --manifest android/AndroidManifest.xml \
  --min-sdk-version 26 --target-sdk-version 35 -0 ogg -A "$build/assets" -o "$build/unsigned.apk" "$build/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -Xlint:-options \
  -bootclasspath "$platform" -classpath "$tools/core-lambda-stubs.jar" \
  -d "$build/classes" android/src/id/liora/bunga/*.java
"$tools/d8" --release --min-api 26 --lib "$platform" --output "$build/bundle" "$build"/classes/id/liora/bunga/*.class
(cd "$build/bundle" && zip -q -0 "$build/unsigned.apk" classes.dex)
"$tools/zipalign" -f 4 "$build/unsigned.apk" "$build/aligned.apk"
file=android/build/Liora-v11.0.apk
"$tools/apksigner" sign --ks "$LIORA_KEYSTORE" --ks-key-alias "${LIORA_ALIAS:-liora}" \
  --ks-pass env:LIORA_STORE_PASS --v4-signing-enabled false --out "$file" "$build/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$file"
"$tools/zipalign" -c 4 "$file"
sha256sum "$file"
