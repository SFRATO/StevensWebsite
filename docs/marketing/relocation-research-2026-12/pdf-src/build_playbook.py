import re, html, sys
src = open(sys.argv[1], encoding='utf-8').read()
E = html.escape

def section(start, end):
    a = src.index(start); b = src.index(end, a)
    return src[a:b]

ideas_txt = section('## 20 ideas', '\n## Eight')
ideas = {}
for blk in re.split(r'\n### ', ideas_txt)[1:]:
    head, body = blk.split('\n', 1)
    num, title = [s.strip() for s in head.split('·', 1)]
    g = lambda k: (re.search(r'\*\*' + k + r':\*\*\s*(.+)', body) or [None, ''])[1].strip()
    ideas[num] = dict(num=num, title=title, ctx=g('Context'), lean=g('Lean'), snap=g('Snapback'),
                      seg=g('Segment'), why=g('Why it should work'), foot=g('Footage'), cta=g('CTA'),
                      tie=g('Research tie'))

scores = {}
for m in re.finditer(r'^\|\s*(\d\d)\s*\|\s*(\d+)\s*\|\s*([\d.]+)\s*\|\s*(\w+)\s*\|', src, re.M):
    scores[m.group(1)] = (m.group(3), m.group(4))

caps = {}
cap_txt = section('### Caption 01', '\n## Suggested two-week')
for blk in re.split(r'\n### Caption ', '\n' + cap_txt)[1:]:
    head, body = blk.split('\n', 1)
    num = head.split('·')[0].strip()
    text = re.search(r'```text\n(.*?)```', body, re.S).group(1).strip()
    note = re.search(r'\*\*Source note:\*\*\s*(.+)', body).group(1)
    caps[num] = (text, note)

order = []
for m in re.finditer(r'^\|\s*(\d+)\s*\|\s*(\d\d) · (.+?)\s*\|\s*(.+?)\s*\|\s*(BUY|SELL)\s*\|\s*(.+?)\s*\|', section('## Suggested two-week', '\n## Source status'), re.M):
    order.append(m.groups())

def strip_md(s):
    s = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
    return s.replace('**', '')

def hook(i):
    return f'''<div class="hook"><div class="b"><span>Context</span><span>{E(i["ctx"])}</span></div>
<div class="b"><span>Lean</span><span>{E(i["lean"])}</span></div>
<div class="b"><span>Snapback</span><span>{E(i["snap"])}</span></div></div>'''

def tag(cta):
    return f'<span class="tag {cta.lower()}">{cta}</span>'

HOSTS = {'ctfassets':'Bright MLS','njar-public':'NJ REALTORS','redfin':'Redfin','github':'site data (Redfin)','irs.gov':'IRS','phila.gov':'City of Philadelphia','pa.gov':'PA Revenue','drpa':'DRPA','ridepatco':'PATCO','njtransit':'NJ Transit','fema':'FEMA','princeton':'Princeton University','nj.gov':'State of NJ','reddit':'Reddit'}
def short_src(note):
    urls = re.findall(r'\[([^\]]+)\]\((https?://[^)]+)\)', note)
    names = []
    for label, u in urls:
        host = re.sub(r'^https?://(www\.)?', '', u).split('/')[0]
        name = next((v for k, v in HOSTS.items() if k in host), None)
        if name and name not in names: names.append(name)
    return ', '.join(names)

out = ['<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><title>Reel Playbook</title></head><body>']
out.append('''<div class="cover"><div><div class="kicker">Reel playbook · December 2026</div>
<h1>20 Reels for people moving to South Jersey</h1><div class="bar"></div>
<div class="sub">Every hook is aimed at a real pain point from the market research. It covers 8 ready-to-post captions, a two-week posting order and what to film.</div></div>
<div class="meta">For @steven_frato_realestate<br>Facts checked December 8–9, 2026<br>Internal planning document</div></div>''')

out.append('''<div class="section" style="page-break-before:auto"><h2>How to use this</h2><div class="rule"></div>
<p class="lede">Same format as your best Reel: on-screen hook over your own footage, trending music, 8–14 seconds, and the list in the caption.</p>
<div class="callout blue"><div class="t">The rules</div><ul>
<li><b>Show the hook in three beats.</b> First the Context line alone and big, then the Lean, then the Snapback.</li>
<li><b>One Reel a day, max.</b> Two in one day buried your NJ Reel last week.</li>
<li><b>Put a small source label next to any number on screen</b>, e.g. "NJ Treasury · 2025".</li>
<li><b>Only BUY or SELL at the end.</b> No hashtags, and no brokerage line (keep it in your bio).</li>
<li><b>Film it yourself.</b> Shoot bridges from the passenger seat, ask before filming a gas attendant, and never film a client's listing.</li>
<li><b>Recheck rates on filming day.</b> Taxes, tolls and fares change.</li>
</ul></div>
<h3>Two-week posting order</h3><table class="cal"><tr><th>Day</th><th>Reel</th><th>Who it's for</th><th>CTA</th><th>Caption</th></tr>''')
for day, num, title, seg, cta, status in order:
    st = 'Ready (in this playbook)' if 'Full' in status else 'Idea only, caption to write'
    out.append(f'<tr><td>{day}</td><td><b>{num}</b> · {E(title)}</td><td>{E(seg)}</td><td>{tag(cta)}</td><td>{st}</td></tr>')
out.append('</table><p class="small">Ideas 06, 10, 11, 12, 13 and 14 are in reserve. Say "write day 5" (or any day) and I\'ll write the caption. Hook scores come from the ig-reel scoring tool (out of 100); where the true wording scored lower, the true version was kept.</p></div>')

out.append('<div class="section"><h2>The 8 ready-to-post Reels</h2><div class="rule"></div><p class="lede">Hook on the right, caption exactly as it should be posted on the left.</p>')
for num in caps:
    i = ideas[num]; text, note = caps[num]
    paras = ''.join(f'<p{" class=cta" if l.startswith("Comment") else ""}>{E(l)}</p>' for l in text.split('\n') if l.strip())
    sc = scores.get(num, ('', ''))
    out.append(f'''<div class="cap"><div class="phone"><div class="handle">steven_frato_realestate</div>{paras}</div>
<div class="cap-side"><div class="num">REEL {num} &nbsp;{tag(i["cta"])}</div><h3>{E(i["title"])}</h3>{hook(i)}
<p style="font-size:9pt"><b>Film:</b> {E(strip_md(i["foot"]))}</p>
<p style="font-size:9pt"><b>Who it's for:</b> {E(strip_md(i["seg"]))}</p>
<p class="small">Hook score {sc[0]} ({sc[1].lower()}). Sources: {E(short_src(note))}</p></div></div>''')
out.append('</div>')

out.append('<div class="section"><h2>All 20 Reel ideas</h2><div class="rule"></div><p class="lede">Each one targets a group of movers and a numbered pain point from the research report.</p>')
for num, i in ideas.items():
    pp = re.search(r'Pain point #(\d+)', i['tie'])
    sc = scores.get(num, ('', ''))
    ready = 'Caption ready' if num in caps else 'Caption to write'
    out.append(f'''<div class="card"><div class="head"><div><span class="num">REEL {num}</span> &nbsp;<span class="title">{E(i["title"])}</span></div><div>{tag(i["cta"])}</div></div>
{hook(i)}<div class="meta-row"><div><b>Who:</b> {E(strip_md(i["seg"]))}</div><div><b>Pain point:</b> #{pp.group(1) if pp else "?"} · {ready} · score {sc[0]}</div>
<div><b>Why it works:</b> {E(strip_md(i["why"]))}</div><div><b>Film:</b> {E(strip_md(i["foot"]))}</div></div></div>''')
out.append('</div>')
out.append('</body></html>')
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(out))
print(len(ideas), 'ideas', len(caps), 'captions', len(order), 'days', len(scores), 'scores')
