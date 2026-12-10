"""Build the Reel Playbook HTML from the markdown sources.

Usage (from docs/marketing/relocation-research-2026-12):
  python3 -I pdf-src/build_playbook.py . pdf-src/playbook.html

Reads CONTENT-IDEAS.md (ideas, captions), ONSCREEN-HOOKS.md (cards, timing, B-roll,
scores) and PLAN-dec14-27.md (the Dec 14-27 calendar, stories, engagement).
"""
import re, html, sys, os

base = sys.argv[1]
read = lambda f: open(os.path.join(base, f), encoding='utf-8').read()
ideas_src, hooks_src, plan_src = read('CONTENT-IDEAS.md'), read('ONSCREEN-HOOKS.md'), read('PLAN-dec14-27.md')
E = html.escape


def section(src, start, end=None):
    a = src.index(start)
    b = src.index(end, a + len(start)) if end else len(src)
    return src[a:b]


def strip_md(s):
    s = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
    return s.replace('**', '').replace('`', '')


# ---------- CONTENT-IDEAS: ideas and captions ----------
ideas = {}
for blk in re.split(r'\n### ', section(ideas_src, '## 21 ideas', '\n## Eight'))[1:]:
    head, body = blk.split('\n', 1)
    num, title = [s.strip() for s in head.split('·', 1)]
    g = lambda k: (re.search(r'\*\*' + k + r':\*\*\s*(.+)', body) or [None, ''])[1].strip()
    ideas[num] = dict(num=num, title=title, seg=g('Segment'), why=g('Why it should work'),
                      foot=g('Footage'), cta=g('CTA'), tie=g('Research tie'))
assert len(ideas) == 21, len(ideas)

caps = {}
cap_txt = section(ideas_src, '### Caption 01', '\n## Suggested two-week')
for blk in re.split(r'\n### Caption ', '\n' + cap_txt)[1:]:
    head, body = blk.split('\n', 1)
    num = head.split('·')[0].strip()
    caps[num] = re.search(r'```text\n(.*?)```', body, re.S).group(1).strip()

# ---------- ONSCREEN-HOOKS: cards ----------
CARD_RE = re.compile(r'^(CARD (\d) · (\w+) · (\w+) · ([\d.]+)s → (end|[\d.]+s)|LABEL · small · under card 3, ([\d.]+)s → end)', re.M)
hooks = {}
for blk in re.split(r'\n<a id="\d\d"></a>\n### ', '\n' + section(hooks_src, '<a id="01">', '\n## Scores'))[1:]:
    head, body = blk.split('\n', 1)
    num, title = [s.strip() for s in head.split('·', 1)]
    g = lambda k: (re.search(r'- \*\*' + k + r':\*\*\s*(.+)', body) or [None, ''])[1].strip()
    spec = re.search(r'```text\n(.*?)```', body, re.S).group(1)
    cards, cur = [], None
    for line in spec.split('\n'):
        m = CARD_RE.match(line)
        if m:
            if m.group(2):
                cur = dict(kind=m.group(3), size=m.group(4), on=m.group(5), off=m.group(6).rstrip('s'), lines=[])
            else:
                cur = dict(kind='Label', size='small', on=m.group(7), off='end', lines=[])
            cards.append(cur)
        elif line.strip():
            cur['lines'].append(line.strip())
    broll = {}
    for m in re.finditer(r'[Cc]ard (\d): (.+?)(?= Card \d:|$)', g('B-roll')):
        broll[int(m.group(1))] = m.group(2).strip()
    score = re.match(r'([\d.]+) (\w+)', g('Score'))
    hooks[num] = dict(num=num, title=title, cards=cards, broll=broll, slot=strip_md(g('Slot')),
                      caps=g('CAPS'), true=strip_md(g('Why it\'s true')), score=score.groups() if score else ('', ''))
assert len(hooks) == 21, len(hooks)

# ---------- PLAN: calendar ----------
DAY_RE = re.compile(r'^(MON|TUE|WED|THU|FRI|SAT|SUN) (\d\d/\d\d)\s+(.*)$')
days = []
for wk in re.findall(r'## WEEK \d[^\n]*\n+```\n(.*?)```', plan_src, re.S):
    cur = None
    for line in wk.split('\n'):
        m = DAY_RE.match(line)
        if m:
            cur = dict(dow=m.group(1).title(), date=m.group(2), head=m.group(3).strip(), body=[])
            days.append(cur)
        elif line.strip() and cur:
            cur['body'].append(line.strip())
assert len(days) == 14, len(days)
for d in days:
    m = re.match(r'([\d:]+[ap]m)\s+REEL\s+(\w+)\s+#(\d+)\s+(.+?)\s+(BUY or SELL \(to match\)|BUY|SELL)$', d['head'])
    d['reel'] = bool(m)
    if m:
        d.update(time=m.group(1), type=m.group(2).title(), formula=f'#{m.group(3)} {m.group(4)}', cta=m.group(5))
        idea = re.match(r'idea (\d\d)', d['body'][0])
        d['idea'] = idea.group(1) if idea else None
        fb = next((re.match(r'fallback: idea (\d\d)', l) for l in d['body'] if l.startswith('fallback: idea')), None)
        d['fallback'] = fb.group(1) if fb else None
        segl = next((l for l in d['body'] if l.startswith('segment:')), '')
        d['seg'] = segl.replace('segment:', '').split('·')[0].strip()
    else:
        d['note'] = d['head']
plan_order = [d['idea'] or d['fallback'] for d in days if d['reel']]
assert len(plan_order) == 9, plan_order


def plan_block(title):
    t = section(plan_src, '## ' + title)
    t = t.split('\n', 1)[1]
    nxt = re.search(r'\n## ', t)
    return t[:nxt.start()] if nxt else t


def bullets(md):
    items, cur = [], None
    for line in md.split('\n'):
        if line.startswith('- '):
            cur = [line[2:].strip()]; items.append(cur)
        elif line.startswith('  ') and cur is not None and line.strip():
            cur.append(line.strip())
    return [' '.join(i) for i in items]


def md_inline(s):
    s = E(strip_md_keep_bold(s))
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)


def strip_md_keep_bold(s):
    return re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s).replace('`', '')


# ---------- rendering helpers ----------
def tag(cta):
    c = cta.split(' ')[0].lower() if cta in ('BUY', 'SELL') else 'either'
    return f'<span class="tag {c}">{E(cta.replace(" (to match)", ""))}</span>'


def ttag(t):
    return f'<span class="ttag">{E(t)}</span>'


def card_text(card, extra_cls=''):
    lines = '<br>'.join(E(l).replace(' 👇', '&nbsp;👇') for l in card['lines'])  # keep 👇 on the last word
    # ONSCREEN-HOOKS: BIG holds ~20 characters a line; the 24-character lines drop to ~60 px.
    if card['size'] == 'BIG' and max(len(l) for l in card['lines']) > 20:
        extra_cls += ' long'
    return f'<div class="ct {card["size"]} {card["kind"].lower()} {extra_cls}">{lines}</div>'


def phone(state_cards, cue, faded=False):
    """One 9:16 frame. state_cards: list of card dicts shown at this moment."""
    body = ''.join(card_text(c) for c in state_cards)
    return f'''<div class="ph"><div class="scr"><div class="txt">{body}</div>
<div class="rail"><i></i><i></i><i></i><i></i></div>
<div class="cue"><b>B-roll</b> {E(cue)}</div><div class="strip"><i></i><i class="s"></i></div></div></div>'''


def fmt_t(t):
    return 'end' if t == 'end' else f'{float(t):.1f}s'


def frames(h):
    cs = {c['kind']: c for c in h['cards']}
    ctx, lean, snap, lab = cs['Context'], cs['Lean'], cs['Snapback'], cs.get('Label')
    b = h['broll']
    f3 = [ctx, snap] + ([lab] if lab else [])
    cap3 = f'{fmt_t(snap["on"])} → end · Snapback replaces Lean'
    if lab:
        cap3 += f'; label from {fmt_t(lab["on"])}'
    return f'''<div class="frames">
<figure>{phone([ctx], b.get(1, ''))}<figcaption><b>0.0s</b> · Context alone, BIG</figcaption></figure>
<figure>{phone([ctx, lean], b.get(2, ''))}<figcaption><b>{fmt_t(lean["on"])}–{fmt_t(lean["off"])}</b> · Lean under it</figcaption></figure>
<figure>{phone(f3, b.get(3, ''))}<figcaption><b>{cap3}</b></figcaption></figure></div>'''


def caption_mock(num):
    text = caps[num]
    paras = ''.join(f'<p{" class=cta" if l.startswith("Comment") else ""}>{E(l)}</p>' for l in text.split('\n') if l.strip())
    return f'<div class="capmock"><div class="handle">steven_frato_realestate</div>{paras}</div>'


def pain(num):
    pp = re.search(r'Pain point #(\d+)', ideas[num]['tie'])
    return f'#{pp.group(1)}' if pp else '?'


def details(num, extra=''):
    i, h = ideas[num], hooks[num]
    return f'''<div class="det">{extra}
<div><b>Who it's for:</b> {E(strip_md(i["seg"]))} Pain point {pain(num)}.</div>
<div><b>Why it's true:</b> {E(h["true"])}</div>
<div><b>Why it should work:</b> {E(strip_md(i["why"]))}</div>
<div class="small">CAPS word: {E(h["caps"])} · Hook score {h["score"][0]} ({h["score"][1].lower()}) · {"Caption ready" if num in caps else "Caption to write"}</div></div>'''


def head(num, slot_html):
    i = ideas[num]
    return f'''<div class="rhead"><div><span class="num">REEL {num}</span> <span class="title">{E(i["title"])}</span></div>
<div class="slot">{slot_html} {tag(i["cta"])}</div></div>'''


day_of = {}
for d in days:
    if d['reel']:
        day_of[d['idea'] or d['fallback']] = d


def slot_html(num):
    d = day_of.get(num)
    if not d:
        return f'<span class="when">{E(hooks[num]["slot"])}</span>'
    fb = ' · Proof slot fallback' if d['fallback'] == num and not d['idea'] else ''
    typ, form = d['type'], d['formula']
    if d['fallback'] == num and not d['idea']:
        m = re.search(r'· (TEACH|OPINION|STORY|PROOF|OFFER) · (#\d+ [^·(]+?) ·', hooks[num]['slot'])
        typ, form = m.group(1).title(), m.group(2).strip()
    return f'<span class="when">{d["dow"]} {d["date"]} · {d["time"]}{fb}</span> {ttag(typ)} <span class="form">{E(form)}</span>'


def full_reel(num):
    """Full-page Reel: three frames across, caption mockup and details below."""
    side = caption_mock(num) if num in caps else ''
    return f'''<div class="reel full">{head(num, slot_html(num))}{frames(hooks[num])}
<div class="below{' nocap' if not side else ''}">{side}{details(num, '<div><b>Film:</b> ' + E(strip_md(ideas[num]["foot"])) + '</div>')}</div></div>'''


def compact_reel(num):
    return f'''<div class="reel compact">{head(num, slot_html(num))}<div class="crow">{frames(hooks[num])}
{details(num, '<div><b>Film:</b> ' + E(strip_md(ideas[num]["foot"])) + '</div>')}</div></div>'''


# ---------- document ----------
out = ['<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><title>Reel Playbook</title></head><body class="pb">']
out.append('''<div class="cover"><div><div class="kicker">Reel playbook · December 2026</div>
<h1>Two weeks of Reels for people moving to South Jersey</h1><div class="bar"></div>
<div class="sub">The Dec 14–27 posting plan, and every hook drawn as it will look on screen: Context alone and big first, then the Lean, then the Snapback. Thirteen captions are ready to post, including all nine in the plan.</div></div>
<div class="meta">For @steven_frato_realestate<br>Plan and on-screen hooks checked December 9, 2026<br>Internal planning document</div></div>''')

# How to use
rules = bullets(plan_block('Rules for these two weeks'))
out.append('''<div class="section"><h2>How to use this</h2><div class="rule"></div>
<p class="lede">Same shape as your best Reel: text on screen over your own B-roll, trending music, 8–13 seconds, and the five-point list in the caption. No voiceover.</p>
<div class="howgrid"><div class="callout blue"><div class="t">On screen</div><ul>
<li><b>Context first, alone and BIG,</b> at 0.0s. It stays up the whole Reel.</li>
<li><b>Lean at 1.2s</b> under it, medium size. The <b>Snapback replaces it at 2.7s</b> and stays to the end, ending in 👇.</li>
<li><b>Source label at 4.0s,</b> small, under the Snapback, only when a figure is on screen.</li>
<li><b>CAPS on one word per hook,</b> as written. Sentence case otherwise. Nothing new after 4.0s.</li>
<li><b>Upper third only.</b> Context starts about y=300 of 1920. Stay out of the right 150 px (action rail) and the bottom third (caption and audio strip).</li>
<li>Cut the B-roll on each card change (1.2s and 2.7s). Same font and placement on every Reel.</li>
</ul></div>
<div class="callout"><div class="t">The plan's rules</div><ul>''' + ''.join(f'<li>{md_inline(r)}</li>' for r in rules) + '''</ul></div></div>
<p class="small">Ideas 12, 13, 15 and 16 use slightly later windows because their cards are longer; their frames show the exact times. Card text, sizes and timing come from ONSCREEN-HOOKS.md; the plan from PLAN-dec14-27.md. The phone frames are drawn to scale from the 1080×1920 sizes in ONSCREEN-HOOKS (BIG about 72 px, medium 52 px, small 34 px). Those sizes are estimates: render one real test frame with the longest lines (01, 15, 16) before the first shoot.</p></div>''')

before = bullets(plan_block('Before filming'))
# "Before filming" goes on the How-to page, inside its section div
out[-1] = out[-1][:-len('</div>')] + '<div class="callout keep"><div class="t">Before filming</div><ul>' + ''.join(f'<li>{md_inline(s)}</li>' for s in before) + '</ul></div></div>'
# Calendar
def cal_cell(d):
    if d['reel']:
        num = d['idea']
        if num:
            what = f'<div class="ci"><b>{num}</b> {E(ideas[num]["title"])}</div>'
        else:
            what = f'<div class="ci"><b>Proof</b> Steven\'s real number<br><span class="fb">fallback {d["fallback"]}</span></div>'
        return f'''<div class="day reel-day"><div class="dh"><span>{d["dow"]}</span> {d["date"]}</div>
<div class="dt">{d["time"]}</div>{what}<div class="dtags">{ttag(d["type"])} {tag(d["cta"]) if d["cta"] in ("BUY", "SELL") else '<span class="tag either">TO MATCH</span>'}</div></div>'''
    note = d['note']
    short = ('Christmas Eve' if 'Christmas Eve' in note else 'Christmas: off' if 'Christmas' in note
             else 'Stories: OFFER day' if 'OFFER' in note else 'Stories: question box' if 'question box' in note
             else 'Stories + engage')
    return f'<div class="day off"><div class="dh"><span>{d["dow"]}</span> {d["date"]}</div><div class="ci">{short}</div><div class="dtags"><span class="ttag mute">No Reel</span></div></div>'


out.append('<div class="section"><h2>Dec 14–27 posting calendar</h2><div class="rule"></div>'
           '<p class="lede">Nine Reels in 14 days, never two in a day and never two of the same type back to back. Times are Eastern: weekdays 7:00pm, Saturday 10:00am, Sunday 6:00pm.</p>')
for w, lbl in ((days[:7], 'Week 1 · Dec 14–20'), (days[7:], 'Week 2 · Dec 21–27')):
    out.append(f'<h3>{lbl}</h3><div class="cal7">' + ''.join(cal_cell(d) for d in w) + '</div>')

out.append('<table class="plan"><thead><tr><th>Date</th><th>Reel</th><th>Type · formula</th><th>Who it\'s for</th><th>CTA</th><th>Caption</th></tr></thead>')
for d in days:
    if not d['reel']:
        continue
    if d['idea']:
        num = d['idea']
        reel = f'<b>{num}</b> · {E(ideas[num]["title"])}'
        capst = 'Ready' if num in caps else 'To write'
        seg = E(d['seg'])
    else:
        num = d['fallback']
        reel = f'<b>Proof</b> · Steven brings a real number<br><span class="small">fallback <b>{num}</b> · {E(ideas[num]["title"])}</span>'
        capst = f'Steven fills<br><span class="small">fallback {num} ready</span>'
        seg = "Steven's call" + f'<br><span class="small">fallback: {E(strip_md(ideas[num]["seg"]).rstrip("."))}</span>'
    out.append(f'<tr><td class="d">{d["dow"]} {d["date"]}<br><span class="small">{d["time"]}</span></td><td>{reel}</td>'
               f'<td>{E(d["type"])}<br><span class="small">{E(d["formula"])}</span></td><td>{seg}</td>'
               f'<td>{tag(d["cta"]) if d["cta"] in ("BUY", "SELL") else "To match"}</td><td>{capst}</td></tr>')
out.append('</table>')

holidays = bullets(plan_block('Holidays'))
out.append('<div class="callout keep"><div class="t">If a fallback runs</div><ul>'
           '<li><b>Sun Dec 13 used the wage-tax fallback (idea 16)?</b> Then reorder Mon–Thu so no Teach follows it: Mon 12/14 idea 08, Tue 12/15 idea 04, Wed 12/16 idea 21, Thu 12/17 idea 20. The Thu question-box Story moves with idea 21 to Wed.</li>'
           '<li><b>Sat Dec 19 runs fallback 09?</b> Then Mon 12/21 posts idea 05, Tue 12/22 is Stories + engage only, and idea 03 goes back to reserve (first in line for January).</li>'
           '<li><b>Sun Dec 27 runs fallback 10:</b> it is labelled an Opinion (#22 Contrarian Flip) so it does not follow Dec 23\'s Teach. Cards unchanged.</li></ul></div>')
out.append('<div class="callout keep"><div class="t">Holidays</div><ul>' + ''.join(f'<li>{md_inline(h)}</li>' for h in holidays) + '</ul></div>')

stories = bullets(plan_block('STORIES'))
engage = plan_block('ENGAGE: 20 minutes a day, before posting (not after)')
eng_b = bullets(engage)
out.append('<div class="twocol keep">')
out.append('<div class="callout blue"><div class="t">Stories</div><p>Every posting day, 3 to 5 frames, plus:</p><ul>' + ''.join(f'<li>{md_inline(s)}</li>' for s in stories) + '</ul></div>')
out.append('<div class="callout blue"><div class="t">Engage: 20 minutes a day, before posting</div><p>Categories only. Steven picks the handles; none are invented here.</p><ul>'
           + ''.join(f'<li>{md_inline(s)}</li>' for s in eng_b) + '<li>Dec 24: 10 minutes. Dec 25: none.</li></ul></div>')
out.append('</div>')
# Proof template
proof = dict(cards=[
    dict(kind='Context', size='BIG', on='0.0', off='end', lines=['[Who it\'s for,', 'with the place?]']),
    dict(kind='Lean', size='medium', on='1.2', off='2.7', lines=['[What they want]']),
    dict(kind='Snapback', size='medium', on='2.7', off='end', lines=['[The real number] 👇']),
    dict(kind='Label', size='small', on='4.0', off='end', lines=['[Source · when]'])],
    broll={1: 'Steven picks', 2: 'Steven picks', 3: 'Steven picks'})

out.append(f'''<div class="reel compact proof"><div class="rhead"><div><span class="num">PROOF SLOTS</span> <span class="title">Sat Dec 19 and Sun Dec 27</span></div>
<div class="slot">{ttag("Proof")} <span class="form">#6 The Receipt</span> <span class="tag either">BUY or SELL to match</span></div></div>
<div class="crow">{frames(proof)}<div class="det"><div>Steven's own real number from his week, in the same card layout as every other hook. Every bracket is STEVEN TO FILL: nothing goes in it unless he gives it, with where it came from and when. No client names, addresses or listings without the client's OK.</div>
<div>Examples of the kind of thing, not facts: how many showings a house got in its first weekend, how many checklist requests came in, what one repair quote came to.</div>
<div><b>No real number? Post the fallback:</b> idea 09 on Dec 19, idea 10 on Dec 27. Both are in the next section, in date order.</div></div></div></div>''')
out.append('</div>')

out.append('<div class="section"><h2>The nine plan Reels</h2><div class="rule"></div>'
           '<p class="lede">In posting order (Dec 19 and Dec 27 show the Proof fallbacks). Each shows the three moments on screen (drawn to scale on a 9:16 frame, with the B-roll cue for that shot), then the caption exactly as it should be posted.</p>')
for d in days:
    if not d['reel']:
        continue
    out.append(full_reel(d['idea'] or d['fallback']))
out.append('</div>')

reserve = [n for n in sorted(hooks) if n not in plan_order]
with_cap = [n for n in reserve if n in caps]
no_cap = [n for n in reserve if n not in caps]
out.append('<div class="section"><h2>The 12 reserve hooks</h2><div class="rule"></div>'
           f'<p class="lede">Not in the Dec 14–27 plan. {", ".join(with_cap)} already have full captions; the rest need a sourced caption before filming. 07 and 19 (Shore) are next in line for January; 01, 02 and 07 all mention Medford, so space them out.</p>')
for n in with_cap:
    out.append(full_reel(n))
for n in no_cap:
    out.append(compact_reel(n))
out.append('</div></body></html>')

open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(out))
print(len(ideas), 'ideas', len(caps), 'captions', len(hooks), 'hooks', len(days), 'days', 'plan', plan_order, 'reserve', reserve)
