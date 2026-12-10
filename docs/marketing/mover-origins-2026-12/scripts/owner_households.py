# Households a year that own their home after moving into Burlington, Mercer or Camden, by origin group.
# The single measure behind page 2 of MOVER-REPORT. Same origin groups as pums_groups.py; same Census files.
# Usage: python3 -I owner_households.py csv_pnj.zip csv_hnj.zip 2020_Census_Tract_to_2020_PUMA.txt
# "Household" = its reference person moved in from outside that county in the past year. 90% margins, 80 replicate weights.
import csv, io, math, sys, zipfile, collections
PZ, HZ, TRACT = sys.argv[1:4]
DEST = {'020':'Burlington', '021':'Camden', '023':'Mercer'}
cty = collections.defaultdict(set)
for r in csv.DictReader(open(TRACT, encoding='utf-8-sig')):
    cty[int(r['STATEFP']), r['PUMA5CE'][:3]].add(int(r['COUNTYFP']))
WANT = {'Between':(34,{5,7,21}), 'Central':(34,{23,35,19}), 'Shore':(34,{29,25}), 'RestSJ':(34,{15,1,11,33,9}),
        'North':(34,{13,17,39,3,31,27,37,41}), 'NY':(36,{47,81,5,61,85,59,103,119,87}),
        'Phila':(42,{101}), 'PAsub':(42,{17,91,45,29})}
MAP = {34:{}, 36:{}, 42:{}}
for (s, pre), cs in cty.items():
    for g,(ws,wc) in WANT.items():
        if s == ws and cs <= wc: MAP[s][pre+'00'] = g
MAP[34].update({'00190':'RestSJ', '02490':'RestSJ'})
def rows(z, n): return csv.DictReader(io.TextIOWrapper(zipfile.ZipFile(z).open(n)))
H = {r['SERIALNO']: (r['TEN'], r['TYPEHUGQ']) for r in rows(HZ,'psam_h34.csv') if r['PUMA'][:3] in DEST}
P = []
for r in rows(PZ,'psam_p34.csv'):
    d = DEST.get(r['PUMA'][:3])
    if not d or r['MIG'] not in ('2','3') or r['RELSHIPP'] != '20': continue
    st, mp = int(r['MIGSP'] or 0), r['MIGPUMA']
    if st == 34 and mp == {'Burlington':'02000','Camden':'02100','Mercer':'02300'}[d]: continue
    g = 'Abroad' if r['MIG']=='2' or st > 56 else MAP.get(st, {}).get(mp, 'US')
    ten, hu = H[r['SERIALNO']]
    if hu != '1': continue
    P.append((d, g, ten in ('1','2'), [int(r['PWGTP'])]+[int(r[f'PWGTP{i}']) for i in range(1,81)]))
def est(Q):
    t = [sum(p[3][i] for p in Q) for i in range(81)]
    return t[0], 1.645*math.sqrt(4/80*sum((x-t[0])**2 for x in t[1:]))
LOC = {'Between','RestSJ'}
for lab, gs in (('South Jersey locals',LOC),('  between the three',{'Between'}),('  rest of South Jersey',{'RestSJ'}),('Rest of US + abroad',{'US','Abroad'}),('  Rest of US',{'US'}),('  Abroad + Puerto Rico',{'Abroad'}),
                ('Philadelphia',{'Phila'}),('North Jersey + New York',{'North','NY'}),('  North Jersey',{'North'}),('  New York',{'NY'}),('Central Jersey',{'Central'}),('PA suburbs',{'PAsub'}),('Jersey Shore',{'Shore'})):
    Q = [p for p in P if p[1] in gs]; O = [p for p in Q if p[2]]
    a, am = est(Q); o, om = est(O)
    by = '  '.join(f"{d[:4]} {est([p for p in O if p[0]==d])[0]:,}" for d in ('Burlington','Mercer','Camden'))
    print(f"{lab:26s} households {a:6,} ± {am:4,.0f} ({len(Q):3d} sampled)  OWN {o:6,} ± {om:4,.0f} ({len(O):3d} sampled, {100*o/a:.0f}%)   owners by county: {by}")
