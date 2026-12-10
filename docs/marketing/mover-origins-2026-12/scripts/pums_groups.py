# Home ownership and age of movers by origin group, from Census ACS 2020-2024 5-year microdata (PUMS).
# Usage: python3 -I pums_groups.py csv_pnj.zip csv_hnj.zip 2020_Census_Tract_to_2020_PUMA.txt out.md
# 90% margins come from the 80 replicate weights. Shares of homes leave out people in group quarters.
import csv, io, math, sys, zipfile, collections
PZ, HZ, TRACT, OUT = sys.argv[1:5]
DEST = {'020':'Burlington', '021':'Camden', '023':'Mercer'}   # first 3 digits of 2020 NJ PUMAs
# Which counties sit in each PUMA prefix: checked against the Census tract file, not assumed.
cty = collections.defaultdict(set)
for r in csv.DictReader(open(TRACT, encoding='utf-8-sig')):
    cty[int(r['STATEFP']), r['PUMA5CE'][:3]].add(int(r['COUNTYFP']))
WANT = {'Between':(34,{5,7,21}), 'Central':(34,{23,35,19}), 'Shore':(34,{29,25}), 'RestSJ':(34,{15,1,11,33,9}),
        'North':(34,{13,17,39,3,31,27,37,41}), 'NY':(36,{47,81,5,61,85,59,103,119,87}),
        'Phila':(42,{101}), 'PAsub':(42,{17,91,45,29})}
def lookup(st):
    m = {}
    for (s, pre), cs in cty.items():
        if s != st: continue
        for g,(ws,wc) in WANT.items():
            if ws == st and cs <= wc: m[pre+'00'] = g
    return m
MAP = {st: lookup(st) for st in (34,36,42)}
MAP[34].update({'00190':'RestSJ', '02490':'RestSJ'})          # Atlantic+Cape May; Cumberland+Salem
assert {MAP[34][k] for k in ('02000','02100','02300')} == {'Between'}
NAMES = [('North','North Jersey'),('NY','NYC area'),('Between','Between the three counties'),('RestSJ','Rest of South Jersey'),
         ('Central','Central Jersey'),('Phila','Philadelphia'),('PAsub','PA suburbs'),('Shore','Jersey Shore'),
         ('US','Rest of the US'),('Abroad','Abroad and Puerto Rico')]
def rows(z, name): return csv.DictReader(io.TextIOWrapper(zipfile.ZipFile(z).open(name)))
H = {r['SERIALNO']: (r['TEN'], r['MV'], r['TYPEHUGQ']) for r in rows(HZ,'psam_h34.csv') if r['PUMA'][:3] in DEST}
P, unk = [], 0
for r in rows(PZ,'psam_p34.csv'):
    d = DEST.get(r['PUMA'][:3])
    if not d or r['MIG'] not in ('2','3'): continue
    st, mp = int(r['MIGSP'] or 0), r['MIGPUMA']
    if r['MIG']=='2' or st > 56: g = 'Abroad'
    elif st in MAP: g = MAP[st].get(mp, 'US')
    else: g = 'US'
    if mp == '88888': unk += int(r['PWGTP'])
    if st == 34 and g == 'US': raise SystemExit(f'unmapped NJ origin {mp}')
    if st == 34 and mp == {'Burlington':'02000','Camden':'02100','Mercer':'02300'}[d]: continue   # same county
    ten, mv, hu = H[r['SERIALNO']]
    P.append((d, g, int(r['AGEP']), ten in ('1','2'), mv == '1', hu == '1', [int(r['PWGTP'])]+[int(r[f'PWGTP{i}']) for i in range(1,81)], r['MIL'] == '1', r['RELSHIPP'] == '20'))
def tot(Q):
    t = [0]*81
    for p in Q:
        for i,w in enumerate(p[6]): t[i] += w
    return t
moe = lambda v: 1.645*math.sqrt(4/80*sum((x-v[0])**2 for x in v[1:]))
def share(Q, f):
    b = tot(Q)
    if not b[0]: return '–'
    a = tot([p for p in Q if f(p)]); s = [x/y if y else 0 for x,y in zip(a,b)]
    return f"{100*s[0]:.0f}% ± {100*moe(s):.0f}"
out = []
def table(title, sets, mn):
    out.append(f"\n## {title}\n\n| Group | People a year | Sample | Live in an owned home | Arriving households that own | Households sampled | Under 18 | 18-24 | 25-34 | 35-44 | 65+ | In dorms, prisons, barracks etc. |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
    for lab, Q in sets:
        if len(Q) < mn: continue
        hh = [p for p in Q if p[5]]; b = tot(Q)
        out.append(f"| {lab} | {b[0]:,} ± {moe(b):,.0f} | {len(Q)} | {share(hh,lambda p:p[3])} | {share([p for p in hh if p[8]],lambda p:p[3])} | {sum(p[8] for p in hh)} | {share(Q,lambda p:p[2]<18)} | {share(Q,lambda p:18<=p[2]<=24)} | {share(Q,lambda p:25<=p[2]<=34)} | {share(Q,lambda p:35<=p[2]<=44)} | {share(Q,lambda p:p[2]>=65)} | {share(Q,lambda p:not p[5])} |")
nn = NAMES[:2]+[('North+NY','North Jersey and NYC area, together')]+NAMES[2:]
pick = lambda g, d=None: [p for p in P if p[1] in g.split('+') and d in (None, p[0])]
table('ALL THREE COUNTIES', [(n, pick(g)) for g,n in nn], 80)
for d in ('Burlington','Mercer','Camden'): table(d, [(n, pick(g,d)) for g,n in nn], 80)
table('BY DISTANCE (compare with B07001/B07013)', [(f'{d}: {lab}', [p for p in P if p[0]==d and p[1] in gs]) for d in ('Burlington','Mercer','Camden')
    for lab,gs in (('abroad',{'Abroad'}),('NJ',{'Between','Central','Shore','RestSJ','North'}),('other state',{'NY','Phila','PAsub','US'}))], 0)
B = [p for p in P if p[0]=='Burlington' and p[2] >= 17]
for lab, gs in (('rest of the US', {'US'}), ('abroad and Puerto Rico', {'Abroad'}), ('everywhere else', {'North','NY','Between','RestSJ','Central','Phila','PAsub','Shore'})):
    out.append(f"\nActive-duty military, share of adults 17+ moving into Burlington from {lab}: {share([p for p in B if p[1] in gs], lambda p:p[7])}")
out.append(f"\norigin suppressed (MIGPUMA 88888), counted in Rest of the US: {unk}")
open(OUT,'w').write('\n'.join(out)+'\n')
