#!/usr/bin/env python3
"""Builds reels.html (printed to ../Mover-Reels-Dec-2026.pdf) and ../Mover-Reels-Captions.txt
straight from reels-1.md, reels-2.md and reels-3.md. Nothing from a Reel is retyped here: hooks,
captions, shots and the "Answers" line are read from the Markdown. Verdicts come from the
REVIEW-X*.md tables. The only words written here are the page-1 "why" lines and the one-line checks.

Run ./make.sh (it runs this, prints with Chrome, then runs check.py on the PDF)."""
import html, pathlib, re, sys

HERE = pathlib.Path(__file__).parent
SRC = HERE.parent
FILES = ['reels-1.md', 'reels-2.md', 'reels-3.md']
REVIEWS = ['REVIEW-X1.md', 'REVIEW-X2.md', 'REVIEW-X3.md']
CTA = {'BUY': 'Comment "BUY" for my first time home buyer checklist!',
       'SELL': 'Comment "SELL" for my seller\'s checklist!'}
KEYS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣']
LIMITS = {'Context': 7, 'Lean': 8, 'Snapback': 8}

# ------------------------------------------------------------- the only new words
FILM_FIRST = [  # best six: highest test-viewer score, all "post it", no two on the same subject
  ('O3', 'Anyone with a budget wants that list of ten towns, and it tells them they’re not too late.'),
  ('N3', 'Everyone up north knows their tax bill to the dollar, so they’ll stick around for the catch.'),
  ('Y3', 'It’s the tax question New Yorkers ask most, and the answer surprises them.'),
  ('P1', 'Your own fence story. $20,000 on screen stops people.'),
  ('C1', 'People don’t expect a Somerset townhouse to cost more than a whole house down here.'),
  ('O4', 'The basement line gets the laugh, and buyers far away need the three-day rule.'),
]
CHECKS = {  # one line per Reel a review marked "post with a check"
  'L1': 'Confirm the appeal fee is still $25, and post in late January or February.',
  'L3': 'Confirm sellers here really rent back after closing this way.',
  'P2': 'Look up the next ANCHOR round’s amounts on nj.gov.',
  'P4': 'Have a lender you trust read the caption.',
  'N4': 'Run points 1 and 2 past your broker. They’re about lawyers.',
  'Y2': 'Recheck the 6:17, 6:30 and 6:37 p.m. trains the day you post.',
  'Y4': 'Make sure the Dinky is running as a train the day you post.',
  'B2': 'Recheck the car insurance figures and Pennsylvania’s transfer tax split.',
  'B3': 'Find out whether the DRPA bridge tolls changed for 2027.',
  'O1': 'Recheck $2,823 and “about $7,000” against the 2027 BAH rates.',
  'O2': 'Confirm the flood form date (March 2024) and the bag ban. Post it last.',
}
CUT_NAMES = {'C3': 'the Middlesex-to-Mercer tax Reel'}  # how page 1 names a cut Reel
BIO = 'Before posting, confirm your Instagram bio shows Real Broker, LLC, Licensed Real Estate Broker.'

# ------------------------------------------------------------- parse
def parse_reels():
    reels = []
    for f in FILES:
        text = (SRC / f).read_text()
        for block in re.split(r'^(?=## [A-Z]\d+ \|)', text, flags=re.M)[1:]:
            head = block.splitlines()[0]
            rid, group, kind, cta = [s.strip() for s in head[3:].split('|')]
            sec = {m.group(1): m.group(2) for m in re.finditer(r'^### (.+?)\n(.*?)(?=^### |\Z)', block, re.S | re.M)}
            cards = []
            for line in sec['On screen'].strip().splitlines():
                t, beat, words = re.fullmatch(r'- (\S+) \| (\w+) \| (.+)', line).groups()
                cards.append((t, beat, words))
            broll = [re.sub(r'^\d\. ', '', l) for l in sec['B-roll'].strip().splitlines()]
            cap = re.fullmatch(r'\s*```text\n(.*?)\n```\s*', sec['Caption'], re.S).group(1)
            answers = re.search(r'^Answers: (.+)$', block, re.M).group(1)
            formula = re.search(r'Formula #(\d+)', sec['Hook notes']).group(1)
            reels.append(dict(id=rid, group=group, kind=kind, cta=cta, cards=cards, broll=broll,
                              caption=cap, answers=answers, formula=int(formula), file=f))
    return reels

def parse_verdicts():
    v = {}
    for f in REVIEWS:
        for line in (SRC / f).read_text().splitlines():
            m = re.match(r'\| ([A-Z]\d) .*\|\s*(.+?)\s*\|\s*$', line)
            if not m:
                continue
            last = m.group(2).lower()
            v[m.group(1)] = 'cut' if 'cut' in last else 'check' if 'with a check' in last else 'post' if 'post it' in last else None
    return v

# ------------------------------------------------------------- checks on the Markdown
def words(s):
    return len(s.replace('👇', '').split())

def first(s, n):
    w = re.sub(r'[“”"?,.!]', '', s.replace('👇', '')).lower().split()
    w = ['everybody' if x == 'everyone' else x for x in w]
    return ' '.join(w[:n])

def check_markdown(reels, verdicts):
    errs = []
    for r in reels:
        rid = r['id']
        if verdicts.get(rid) is None:
            errs.append(f'{rid}: no verdict found in the REVIEW tables')
        beats = [c[1] for c in r['cards']]
        if beats != ['Context', 'Lean', 'Snapback']:
            errs.append(f'{rid}: cards are {beats}')
        for t, beat, w in r['cards']:
            if words(w) > LIMITS[beat]:
                errs.append(f'{rid} {beat}: {words(w)} words > {LIMITS[beat]}')
        if sum(words(c[2]) for c in r['cards']) > 18:
            errs.append(f'{rid}: hook over 18 words')
        if not r['cards'][2][2].endswith('👇'):
            errs.append(f'{rid}: snapback does not end with 👇')
        if len(r['broll']) != 3:
            errs.append(f'{rid}: {len(r["broll"])} B-roll shots')
        lines = r['caption'].split('\n')
        starts = [l[:len(KEYS[0])] for l in lines if any(l.startswith(k) for k in KEYS)]
        if starts != KEYS:
            errs.append(f'{rid}: points are {starts}')
        for k in KEYS:
            if r['caption'].count(k) != 1:
                errs.append(f'{rid}: {k} appears {r["caption"].count(k)} times')
        if lines[-1] != CTA[r['cta']]:
            errs.append(f'{rid}: last line is {lines[-1]!r}')
        if lines[0][:len(KEYS[0])] != KEYS[0]:
            errs.append(f'{rid}: caption does not start at 1️⃣')
        if (verdicts.get(rid) == 'check') != (rid in CHECKS):
            errs.append(f'{rid}: verdict {verdicts.get(rid)} but check line {"present" if rid in CHECKS else "missing"}')
    return errs

def proper_nouns(reels):
    """Capitalised words used mid-sentence in captions (Bucks, Bergen, Camden...). A place name
    opening two hooks is the group's address, not a repeated shape."""
    out = set()
    for r in reels:
        out |= {m.lower() for m in re.findall(r'(?<=[a-z,] )([A-Z][a-z]+)', r['caption'])}
    return out

def check_shapes(reels):
    """Same-shape hooks among the Reels that will be posted: an opener word or two-word start used
    by 3+ Reels, or twice in one group, or the same formula twice in a row."""
    errs = []
    places = proper_nouns(reels)
    keys = [('card 1 opener', lambda r: None if first(r['cards'][0][2], 1) in places else first(r['cards'][0][2], 1)),
            ('card 2 start', lambda r: first(r['cards'][1][2], 2)),
            ('card 3 start', lambda r: first(r['cards'][2][2], 2))]
    for label, fn in keys:
        seen = {}
        for r in reels:
            seen.setdefault(fn(r), []).append(r)
        for k, rs in seen.items():
            if k is None:
                continue
            groups = [r['group'] for r in rs]
            if len(rs) >= 3 or len(set(groups)) < len(groups):
                errs.append(f'{label} "{k}": {", ".join(r["id"] for r in rs)}')
    for a, b in zip(reels, reels[1:]):
        if a['formula'] == b['formula']:
            errs.append(f'formula #{a["formula"]} twice in a row: {a["id"]}, {b["id"]}')
    # same formula and same lean opener = same shape (O3 and the old Y4)
    for i, a in enumerate(reels):
        for b in reels[i + 1:]:
            if a['formula'] == b['formula'] and first(a['cards'][1][2], 2) == first(b['cards'][1][2], 2):
                errs.append(f'{a["id"]} and {b["id"]}: same formula and same lean')
    return errs

# ------------------------------------------------------------- output
LAYOUT_JS = '''<script>/* layout check read by make.sh: content bottom vs footer top, per page */
document.fonts.ready.then(() => document.body.dataset.overlap = [...document.querySelectorAll('.page')].map((pg, i) => {
  const foot = pg.querySelector('.pg').getBoundingClientRect().top;
  const kids = [...pg.children].filter(k => !k.classList.contains('pg'));
  const bottom = Math.max(...kids.map(k => k.getBoundingClientRect().bottom));
  return bottom > foot - 8 ? (i + 1) : null; }).filter(Boolean).join(',') || 'none');
</script>'''

e = html.escape

def cards_html(r):
    return ''.join(f'<li><span class="t">{e(t)}</span><span class="x" data-card="{i}">{e(w)}</span></li>'
                   for i, (t, _, w) in enumerate(r['cards']))

def reel_page(r, pageno, group_first, check):
    head = f'<h2 class="grp">{e(r["group"])}</h2>' if group_first else f'<div class="grp">{e(r["group"])}</div>'
    chk = f'<p class="chk"><b>Check first:</b> {e(check)}</p>' if check else ''
    shots = ''.join(f'<li>{e(s)}</li>' for s in r['broll'])
    return f'''<section class="page reel" data-id="{r["id"]}">
{head}
<div class="idrow"><h3>{r["id"]}</h3><p class="ans">{e(r["answers"])}</p></div>
<h4 class="lab">On screen</h4>
<ol class="cards">{cards_html(r)}</ol>
{chk}
<div class="cols">
<div><h4 class="lab">Caption</h4><div class="cap" data-caption>{e(r["caption"])}</div></div>
<div><h4 class="lab">B-roll</h4><ol class="shots">{shots}</ol></div>
</div>
<div class="pg"><span>Mover Reels · December 2026</span><span>{pageno}</span></div>
</section>'''

def build(reels, verdicts):
    kept = [r for r in reels if verdicts[r['id']] != 'cut']
    cut = [r for r in reels if verdicts[r['id']] == 'cut']
    page = {r['id']: i + 2 for i, r in enumerate(kept)}
    by = {r['id']: r for r in reels}
    for rid, _ in FILM_FIRST:
        assert verdicts[rid] == 'post', f'{rid} is in Film these first but is not "post it"'

    ff = ''.join(f'''<li><div class="ffid">{rid}<span>p. {page[rid]}</span></div>
<div><p class="ffhook">{' <i>/</i> '.join(e(c[2]) for c in by[rid]['cards'])}</p><p class="why">{e(why)}</p></div></li>'''
                 for rid, why in FILM_FIRST)
    firsts = {rid for rid, _ in FILM_FIRST}
    groups = []
    for r in kept:
        if not groups or groups[-1][0] != r['group']:
            groups.append((r['group'], []))
        if r['id'] not in firsts:
            groups[-1][1].append(f'{r["id"]} <span>p. {page[r["id"]]}</span>')
    rest = ''.join(f'<li><b>{e(g)}</b> {" · ".join(ids)}</li>' for g, ids in groups if ids)
    cutline = ' '.join(f'{r["id"]}, {e(CUT_NAMES[r["id"]])}, is cut because its hook gives the answer away.' for r in cut)
    p1 = f'''<section class="page p1">
<h1>Mover Reels</h1>
<p class="sub">December 2026 · {len(kept)} Reels, one per page</p>
<p class="bio">{e(BIO)}</p>
<h2>Film these first</h2>
<ol class="ff">{ff}</ol>
<h2>The rest, by group</h2>
<ul class="rest">{rest}</ul>
<p class="note">{cutline}</p>
<div class="pg"><span>Mover Reels · December 2026</span><span>1</span></div>
</section>'''
    pages, prev = [], None
    for r in kept:
        pages.append(reel_page(r, page[r['id']], r['group'] != prev, CHECKS.get(r['id'])))
        prev = r['group']
    doc = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Mover Reels, December 2026</title>
<link rel="stylesheet" href="style.css"></head><body>
{p1}
{chr(10).join(pages)}
{LAYOUT_JS}
</body></html>'''
    (HERE / 'reels.html').write_text(doc)

    sep = '=' * 40
    txt = [f'MOVER REELS, DECEMBER 2026',
           f'Copy and paste. {", ".join(r["id"] for r in cut)} is cut and isn\'t here.', '']
    for r in kept:
        txt += [sep, f'{r["id"]} · {r["group"]}', sep, '', 'ON SCREEN']
        txt += [c[2] for c in r['cards']]
        txt += ['', 'CAPTION', r['caption'], '', '']
    (SRC / 'Mover-Reels-Captions.txt').write_text('\n'.join(txt).rstrip('\n') + '\n')
    return kept

# ------------------------------------------------------------- read the outputs back
def check_outputs(kept):
    errs = []
    doc = (HERE / 'reels.html').read_text()
    secs = dict(re.findall(r'<section class="page reel" data-id="(\w+)">(.*?)</section>', doc, re.S))
    if list(secs) != [r['id'] for r in kept]:
        errs.append(f'HTML Reel order {list(secs)}')
    for r in kept:
        s = secs.get(r['id'], '')
        cards = [html.unescape(x) for x in re.findall(r'data-card="\d">(.*?)</span>', s)]
        if cards != [c[2] for c in r['cards']]:
            errs.append(f'{r["id"]}: HTML cards differ')
        cap = re.search(r'data-caption>(.*?)</div>', s, re.S)
        if not cap or html.unescape(cap.group(1)) != r['caption']:
            errs.append(f'{r["id"]}: HTML caption differs')
        shots = [html.unescape(x) for x in re.findall(r'<li>(.*?)</li>', s.split('class="shots"')[1])]
        if shots != r['broll']:
            errs.append(f'{r["id"]}: HTML shots differ')
    txt = (SRC / 'Mover-Reels-Captions.txt').read_text()
    blocks = re.split(r'^=+\n(\w+) · .*\n=+\n', txt, flags=re.M)
    got = dict(zip(blocks[1::2], blocks[2::2]))
    if list(got) != [r['id'] for r in kept]:
        errs.append(f'TXT Reel order {list(got)}')
    for r in kept:
        b = got.get(r['id'], '')
        m = re.fullmatch(r'\nON SCREEN\n(.*?)\n(.*?)\n(.*?)\n\nCAPTION\n(.*?)\n*', b, re.S)
        if not m or list(m.groups()[:3]) != [c[2] for c in r['cards']] or m.group(4) != r['caption']:
            errs.append(f'{r["id"]}: TXT differs')
    hs = [int(x) for x in re.findall(r'<h([1-6])', doc)]
    for a, b in zip(hs, hs[1:]):
        if b > a + 1:
            errs.append(f'heading jumps h{a} to h{b}')
    return errs

if __name__ == '__main__':
    reels = parse_reels()
    verdicts = parse_verdicts()
    errs = check_markdown(reels, verdicts) + check_shapes([r for r in reels if verdicts.get(r['id']) != 'cut'])
    if errs:
        print('Markdown checks FAILED:\n  ' + '\n  '.join(errs)); sys.exit(1)
    kept = build(reels, verdicts)
    errs = check_outputs(kept)
    if errs:
        print('Output checks FAILED:\n  ' + '\n  '.join(errs)); sys.exit(1)
    print(f'OK: {len(reels)} Reels parsed, {len(kept)} in the PDF and TXT. Every hook, caption and shot '
          f'matches the Markdown; 5 points and the exact CTA in each; no repeated hook shapes; headings don’t skip.')
