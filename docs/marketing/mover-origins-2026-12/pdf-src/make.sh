#!/bin/sh
# Rebuilds MOVER-REPORT.md and the PDF. Needs Chrome, and the fonts from the main checkout's node_modules.
cd "$(dirname "$0")" && python3 build.py || exit 1
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$C" --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=3000 --dump-dom "file://$PWD/report.html" 2>/dev/null | head -c 400 | grep -o 'data-p[0-9]*="[^"]*"'   # content bottom / footer top, per page
"$C" --headless=new --disable-gpu --allow-file-access-from-files --no-pdf-header-footer --print-to-pdf="$PWD/../Mover-Report-Dec-2026.pdf" "file://$PWD/report.html" 2>/dev/null
