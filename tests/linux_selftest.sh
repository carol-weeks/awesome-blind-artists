#!/usr/bin/env bash
# The Linux app on a hidden screen: keys, the number pad, words, Draw It, the description, a picture
# file, wallpaper and screen saver. Private folders, no speech, no sound, no accessibility bus, and
# settings kept in memory (GSETTINGS_BACKEND=memory), so the real desktop is never changed.
set -euo pipefail
here=$(cd "$(dirname "$0")/.." && pwd)
app=${1:-$here/result/bin/awesome-blind-artists}
w=$(mktemp -d /tmp/drawing-gui.XXXX); chmod 700 "$w"; trap 'rm -rf "$w"' EXIT
mkdir -p "$w/home" "$w/run"
mkdir -p "$w/home/config/awesome-artists" && echo '{"last":null,"users":{"Old":{"salt":"","hash":"","settings":{},"save":{"pictures":[],"current":null}}}}' > "$w/home/config/awesome-artists/profiles.json"   # settings from before the rename
xvfb=$(nix-build '<nixpkgs>' -A xvfb-run --no-out-link 2>/dev/null | tail -1)
dbus=$(nix-build '<nixpkgs>' -A dbus --no-out-link 2>/dev/null | tail -1)
env -u DISPLAY -u WAYLAND_DISPLAY -u DBUS_SESSION_BUS_ADDRESS -u AT_SPI_BUS_ADDRESS \
  HOME="$w/home" XDG_DATA_HOME="$w/home/data" XDG_CONFIG_HOME="$w/home/config" XDG_CACHE_HOME="$w/home/cache" \
  XDG_RUNTIME_DIR="$w/run" NO_AT_BRIDGE=1 GSETTINGS_BACKEND=memory AWESOME_ARTISTS_SILENT=1 AWESOME_ARTISTS_SELFTEST=1 AWESOME_ARTISTS_FAKE_SEND="$w/sent.txt" \
  timeout 120 "$dbus/bin/dbus-run-session" -- "$xvfb/bin/xvfb-run" -a "$app" 2>&1 | grep -v -e Gtk-WARNING -e '^$' | tail -5
cp "$w/home/Pictures/Awesome Blind Artists/Drawing-1.png" /tmp/drawing-linux-test.png 2>/dev/null || true   # kept to look at
if [ -f "$w/home/config/awesome-blind-artists/profiles.json" ] && [ ! -e "$w/home/config/awesome-artists" ] && grep -q '"Old"' "$w/home/config/awesome-blind-artists/profiles.json"; then echo "OLD SETTINGS MOVED"; else echo "OLD SETTINGS NOT MOVED"; fi
if grep -q '^\["curl",.*"--mail-rcpt","amy@example.com"' "$w/sent.txt" 2>/dev/null && grep -q '"--send-sms"' "$w/sent.txt" && ! grep -q 'abcdefghijklmnop' "$w/sent.txt"; then echo "SENDING OK"; else echo "SENDING NOT OK"; cat "$w/sent.txt" 2>/dev/null; fi
# The two Piper voices are really made and played, into nowhere (a fake sink), so nothing is heard.
env -u DISPLAY -u WAYLAND_DISPLAY -u DBUS_SESSION_BUS_ADDRESS -u AT_SPI_BUS_ADDRESS \
  HOME="$w/home" XDG_DATA_HOME="$w/home/data" XDG_CONFIG_HOME="$w/home/config" XDG_CACHE_HOME="$w/home/cache" \
  XDG_RUNTIME_DIR="$w/run" NO_AT_BRIDGE=1 GSETTINGS_BACKEND=memory AWESOME_ARTISTS_SILENT=1 AWESOME_ARTISTS_FAKE_SINK=1 AWESOME_ARTISTS_VOICETEST=1 \
  timeout 120 "$dbus/bin/dbus-run-session" -- "$xvfb/bin/xvfb-run" -a "$app" 2>&1 | grep -e "^VOICE" || echo "VOICE NOT OK"
