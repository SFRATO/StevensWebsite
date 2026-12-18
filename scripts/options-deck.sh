#!/usr/bin/env bash
# Turn one of Steven's listing PDFs into an unlisted web page's assets.
#
#   scripts/options-deck.sh <pdf> <slug>     e.g. scripts/options-deck.sh ~/Downloads/Residential.pdf residential-options
#
# Writes:
#   public/options/<slug>.pdf            the PDF itself (the "Download" button)
#   public/options/<slug>/pNN.webp       one image per page
#   public/options/<slug>/og.jpg         1200x630 link preview (iMessage, email, socials) from the cover
#   src/data/option-decks/<slug>.json    page list + clickable link boxes (as % of the page)
#
# The page itself is src/pages/<slug>.astro (copy an existing one). Unlisted pages must also be
# added to the sitemap filter in astro.config.mjs; they are noindex and nothing links to them.
# Needs: gs, cwebp, magick, pdftohtml (poppler), python3.
set -euo pipefail
PDF="$1"; SLUG="$2"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/public/options/$SLUG"; DATA="$ROOT/src/data/option-decks"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
rm -rf "$OUT"; mkdir -p "$OUT" "$DATA"
cp "$PDF" "$ROOT/public/options/$SLUG.pdf"

# Pages at 144 dpi (1224 px wide for a letter page): sharp on a phone, ~100-250 KB each as WebP.
gs -q -dNOPAUSE -dBATCH -sDEVICE=png16m -r144 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 \
  -o "$TMP/p%02d.png" "$PDF"
for f in "$TMP"/p*.png; do cwebp -quiet -q 82 "$f" -o "$OUT/$(basename "${f%.png}").webp"; done

# Link preview: the navy cover block from page 1, centred on navy at 1200x630.
magick "$TMP/p01.png" -crop 1056x432+84+84 +repage \
  -resize 1120x560 -background '#101F39' -gravity center -extent 1200x630 -quality 85 "$OUT/og.jpg"

# Link boxes (pdftohtml reports positions in its own page units; store them as percentages).
pdftohtml -xml -i -q "$PDF" "$TMP/doc" >/dev/null
python3 -I - "$TMP/doc.xml" "$SLUG" "$DATA/$SLUG.json" <<'PY'
import json, re, sys, html
xml, slug, out = sys.argv[1:4]
pages = []
for m in re.finditer(r'<page number="(\d+)"[^>]*height="(\d+)" width="(\d+)">(.*?)</page>', open(xml).read(), re.S):
    n, h, w, body = int(m[1]), float(m[2]), float(m[3]), m[4]
    links = []
    for t in re.finditer(r'<text top="(\d+)" left="(\d+)" width="(\d+)" height="(\d+)"[^>]*><a href="([^"]+)">(.*?)</a>', body):
        top, left, lw, lh = map(float, t.groups()[:4])
        href = html.unescape(t[5])
        if not href.startswith('https://'):
            continue
        pad = 6  # the drawn button is a little larger than its text box
        links.append({'href': href, 'label': re.sub('<[^>]+>', '', html.unescape(t[6])).strip(),
                      'top': round((top - pad) / h * 100, 2), 'left': round((left - pad) / w * 100, 2),
                      'width': round((lw + 2 * pad) / w * 100, 2), 'height': round((lh + 2 * pad) / h * 100, 2)})
    pages.append({'src': f'/options/{slug}/p{n:02d}.webp', 'links': links})
json.dump({'pdf': f'/options/{slug}.pdf', 'og': f'/options/{slug}/og.jpg', 'pages': pages}, open(out, 'w'), indent=2)
print(f'{slug}: {len(pages)} pages, {sum(len(p["links"]) for p in pages)} links')
PY
