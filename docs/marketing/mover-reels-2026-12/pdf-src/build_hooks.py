"""Build hooks.html from ../HOOKS-VIRAL.md (simple, known structure)."""
import re, html, pathlib
here = pathlib.Path(__file__).parent
src = (here.parent / 'HOOKS-VIRAL.md').read_text(encoding='utf-8').splitlines()
E = lambda s: re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(s)).replace('`', '')
out, in_reel = [], False
def close():
    global in_reel
    if in_reel: out.append('</ol></section>'); in_reel = False
intro = []
for line in src:
    if line.startswith('# '):
        out.append(f'<header><div class="kicker">Instagram Reels · December 2026</div><h1>{E(line[2:])}</h1></header>')
    elif line.startswith('## '):
        close(); out.append(f'<h2>{E(line[3:])}</h2>')
    elif line.startswith('### '):
        close(); out.append(f'<section class="reel"><h3>{E(line[4:])}</h3><ol>'); in_reel = True
    elif re.match(r'^\d+\. ', line):
        m = re.match(r'^\d+\. \*\*\[(.+?)\]\*\* (.+)$', line)
        cards = ''.join(f'<span class="card">{E(c.strip())}</span>' for c in m.group(2).split(' / '))
        out.append(f'<li><div class="tag">{E(m.group(1))}</div><div class="cards">{cards}</div>')
    elif line.startswith('   Best for:'):
        out.append(f'<div class="best">{E(line.strip())}</div></li>')
    elif line.startswith('**Lead with'):
        out.append('</ol>' + f'<p class="lead">{E(line)}</p>'); out.append('<ol style="display:none">')
    elif line.strip() == '---':
        close()
    elif line.strip():
        out.append(f'<p class="intro">{E(line)}</p>')
close()
css = (here / 'hooks.css').read_text()
(here / 'hooks.html').write_text('<!doctype html><html><head><meta charset="utf-8"><title>Mover Reel hooks</title><style>' + css + '</style></head><body>' + '\n'.join(out) + '</body></html>', encoding='utf-8')
print('ok')
