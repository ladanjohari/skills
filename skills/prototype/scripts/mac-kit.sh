#!/bin/zsh
# Copies real Dock icons and a real wallpaper from this Mac into <out>/, for a local prototype.
# These are Apple's files: use them only in local prototypes, never commit or publish them.
# Usage: mac-kit.sh <out-folder> [wallpaper name, default "Big Sur Coastline"]
out=${1:?usage: mac-kit.sh <out-folder> [wallpaper]}
wall=${2:-"Big Sur Coastline"}
mkdir -p "$out"
apps=(Finder Safari Mail Messages Maps Photos FaceTime Calendar Notes Reminders Music "App Store" "System Settings")
for a in $apps; do
  dir="/System/Applications/$a.app"; [[ $a == Finder ]] && dir="/System/Library/CoreServices/Finder.app"
  [[ $a == Safari ]] && dir="/Applications/Safari.app"
  f=$(defaults read "$dir/Contents/Info" CFBundleIconFile 2>/dev/null) || { echo "skip $a"; continue; }
  icns="$dir/Contents/Resources/${f%.icns}.icns"
  [[ -f $icns ]] && sips -s format png -Z 128 "$icns" --out "$out/${a:l:gs/ /-/}.png" >/dev/null || echo "skip $a"
done
src="/System/Library/Desktop Pictures/.thumbnails/$wall.heic"
[[ -f $src ]] || src="/System/Library/Desktop Pictures/$wall.heic"
sips -s format jpeg -Z 2560 "$src" --out "$out/wallpaper.jpg" >/dev/null && echo "wallpaper: $wall"
ls "$out"
