#!/usr/bin/env python3
"""Reads the printed PDF back with Ghostscript and checks it against the Markdown:
26 pages; page 1 is the summary; each later page holds exactly one Reel, in order; every card
appears whole on its page; caption and shot words appear in order; and no page carries a word
its HTML source doesn't (and vice versa). Emoji are dropped before comparing, because Ghostscript
can't read colour-emoji glyphs; build.py already compares them exactly in the HTML and TXT."""
import collections, html, re, subprocess, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import build as b

PDF = b.SRC / 'Mover-Reels-Dec-2026.pdf'

def norm(s):
    s = s.replace('ʼ', '’')                            # Ghostscript reads ’ as ʼ
    s = re.sub(r'(?<=[A-Za-z])-(?=[A-Za-z])', '- ', s)          # Chrome may break "Tacony-Palmyra" at the hyphen
    s = re.sub(r'\d️⃣', ' ', s)                        # keycap emoji
    s = re.sub(r'[℀-⇿︀-️�⃣\U0001F000-\U0001FFFF]', ' ', s)
    return s.split()

def page_texts():
    count = subprocess.run(['gs', '-q', '-dNODISPLAY', '-dNOSAFER', '-c',
                            f'({PDF}) (r) file runpdfbegin pdfpagecount = quit'],
                           capture_output=True, text=True, check=True).stdout
    return [subprocess.run(['gs', '-q', '-dNOPAUSE', '-dBATCH', '-sDEVICE=txtwrite', f'-dFirstPage={n}',
                            f'-dLastPage={n}', '-sOutputFile=-', str(PDF)], capture_output=True, check=True)
            .stdout.decode('utf-8', 'replace') for n in range(1, int(count) + 1)]

def subseq(needle, hay):
    it = iter(hay)
    return all(w in it for w in needle)

def main():
    reels = b.parse_reels()
    v = b.parse_verdicts()
    kept = [r for r in reels if v[r['id']] != 'cut']
    pages = page_texts()
    errs = []
    if len(pages) != len(kept) + 1:
        errs.append(f'{len(pages)} pages, expected {len(kept) + 1}')
    doc = (b.HERE / 'reels.html').read_text()
    secs = re.findall(r'<section class="page[^"]*"[^>]*>(.*?)</section>', doc, re.S)
    for i, (sec, txt) in enumerate(zip(secs, pages)):
        src = html.unescape(re.sub(r'<[^>]+>', ' ', sec.replace('<i>/</i>', ' / ')))
        src += ' 1. 2. 3.' if 'class="shots"' in sec else ''        # the B-roll list numbers
        # Labels are upper-cased by CSS, so count words case-blind here; the checks below are exact.
        want = collections.Counter(w.lower() for w in norm(src))
        got = collections.Counter(w.lower() for w in norm(txt))
        if want != got:
            errs.append(f'page {i + 1}: words differ: missing {dict(want - got)}, extra {dict(got - want)}')
    for n, r in enumerate(kept, start=2):
        if n - 1 >= len(pages):
            break
        words = norm(pages[n - 1])
        joined = ' '.join(words)
        if r['id'] not in words[:12]:
            errs.append(f'page {n}: expected {r["id"]} at the top')
        for _, _, c in r['cards']:
            if ' '.join(norm(c)) not in joined:
                errs.append(f'page {n} {r["id"]}: card not found whole: {c}')
        if not subseq(norm(r['caption']), words):
            errs.append(f'page {n} {r["id"]}: caption words out of order or missing')
        for s in r['broll']:
            if not subseq(norm(s), words):
                errs.append(f'page {n} {r["id"]}: shot words out of order or missing')
    if errs:
        print('PDF check FAILED:\n  ' + '\n  '.join(errs)); sys.exit(1)
    print(f'PDF OK: {len(pages)} pages; page 1 summary, then one Reel per page in order. Every card is whole '
          f'and every caption and shot reads in order; no page has a word its source lacks.')

if __name__ == '__main__':
    main()
