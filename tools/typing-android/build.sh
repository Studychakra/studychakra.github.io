#!/bin/bash
# Packs typing/ into the Android app and signs it. Needs Ubuntu packages, not Android Studio:
#   apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk
# Usage: KEYSTORE=/path/key.p12 KEYPASS=... tools/typing-android/build.sh 1 1.0
# Every update has to be signed with the same key, and the first number has to go up. Never commit the key.
set -euo pipefail
cd "$(dirname "$0")/../.."
code=${1:?version number, for example 1} name=${2:?version name, for example 1.0}
: "${KEYSTORE:?}" "${KEYPASS:?}"
jar=/usr/lib/android-sdk/platforms/android-23/android.jar here=tools/typing-android out=typing/app/study-chakra-typing.apk
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp"/{gen,cls,pkg/assets/www/typing/js,pkg/assets/www/typing/fonts,pkg/assets/www/typing/icons,pkg/assets/www/assets/css}
cp typing/index.html typing/typing.css "$tmp/pkg/assets/www/typing/"; cp typing/js/*.js "$tmp/pkg/assets/www/typing/js/"; cp typing/fonts/* "$tmp/pkg/assets/www/typing/fonts/"
cp typing/icons/icon.svg "$tmp/pkg/assets/www/typing/icons/"; cp assets/css/site.css "$tmp/pkg/assets/www/assets/css/"
# The app has no install page of its own, so these lines are left out
sed -i '/rel="manifest"/d; /rel="apple-touch-icon"/d; /rel="canonical"/d' "$tmp/pkg/assets/www/typing/index.html"
aapt package -f -m -J "$tmp/gen" -M $here/AndroidManifest.xml -S $here/res -I $jar
javac -nowarn --release 8 -cp $jar -d "$tmp/cls" "$tmp"/gen/io/github/studychakra/typing/R.java $here/src/MainActivity.java 2> >(grep -v 'warning\|^Picked up' >&2 || true)
dalvik-exchange --dex --min-sdk-version=24 --output="$tmp/pkg/classes.dex" "$tmp/cls"
aapt package -f -M $here/AndroidManifest.xml -S $here/res -I $jar --min-sdk-version 24 --target-sdk-version 34 --version-code "$code" --version-name "$name" -F "$tmp/raw.apk" "$tmp/pkg"
zipalign -f 4 "$tmp/raw.apk" "$tmp/aligned.apk"
mkdir -p typing/app
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --min-sdk-version 24 --out "$out" "$tmp/aligned.apk"
rm -f "$out.idsig"; ls -l "$out"
