#!/bin/sh
# Rebuilds ../Mover-Reels-Dec-2026.pdf and ../Mover-Reels-Captions.txt from reels-1/2/3.md.
# Needs Chrome, Ghostscript, and the fonts in the main checkout's node_modules.
set -e
cd "$(dirname "$0")"
python3 build.py
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OV=$("$C" --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=3000 --window-size=816,1056 --dump-dom "file://$PWD/reels.html" 2>/dev/null | grep -o 'data-overlap="[^"]*"')
echo "Pages where content reaches the footer: $OV"
[ "$OV" = 'data-overlap="none"' ] || { echo "Layout check FAILED"; exit 1; }
"$C" --headless=new --disable-gpu --allow-file-access-from-files --no-pdf-header-footer --print-to-pdf="$PWD/../Mover-Reels-Dec-2026.pdf" "file://$PWD/reels.html" 2>/dev/null
python3 check.py
rm -rf png && mkdir png
gs -q -dNOPAUSE -dBATCH -sDEVICE=png16m -r100 -sOutputFile=png/p%02d.png ../Mover-Reels-Dec-2026.pdf
echo "Pages rendered to pdf-src/png/ (not committed). Look at every one."
