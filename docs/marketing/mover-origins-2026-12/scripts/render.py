import sys, json, math
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compute_groups import G, gid, GNAME, NORTH_JERSEY, NYC_BOROUGHS, NY_SUBURBS
r = json.load(open(sys.argv[1]))
YRS = ['2021-22','2022-23','2023-24']; DS = ['Burlington','Mercer','Camden']
def f(n): return f"{n:,.0f}"
def pct(a,b): return f"{100*a/b:.0f}%" if b else "–"
def money(x): return f"${x:,.0f}"
out = []
P = out.append
irs = r['irs']
GK = ['G1'] + [g[0] for g in G]
# ---- group pooled
pool = {g:{d:[0,0,0] for d in DS} for g in GK+['NJ_small']}
tot = {d:[0,0,0] for d in DS}
for y in YRS:
    for d in DS:
        e = irs[f'{y}|{d}']
        for i in range(3): tot[d][i] += e['total'][i]
        for g, v in e['groups'].items():
            for i in range(3): pool[g][d][i] += v[i]
grand = sum(tot[d][1] for d in DS)
rows = []
for g in GK:
    p = sum(pool[g][d][1] for d in DS); n1 = sum(pool[g][d][0] for d in DS); agi = sum(pool[g][d][2] for d in DS)
    rows.append((p, g, n1, agi))
rows.sort(reverse=True)
P("## RANKED GROUPS (IRS, average per year over 2021-22 to 2023-24)\n")
P("| Rank | Group | Into Burlington | Into Mercer | Into Camden | All three | Share of all inflow | Favours | AGI per return | People per return |")
P("|---:|---|---:|---:|---:|---:|---:|---|---:|---:|")
for i,(p,g,n1,agi) in enumerate(rows,1):
    per = {d: pool[g][d][1]/3 for d in DS}
    fav = max(DS, key=lambda d: per[d]); favs = f"{fav} ({pct(per[fav], p/3)})"
    P(f"| {i} | {GNAME[g]} | {f(per['Burlington'])} | {f(per['Mercer'])} | {f(per['Camden'])} | {f(p/3)} | {pct(p, grand)} | {favs} | {money(agi*1000/n1)} | {p/n1:.2f} |")
nj = sum(pool['NJ_small'][d][1] for d in DS)
P(f"| – | Other NJ counties, too small to name | | | | {f(nj/3)} | {pct(nj,grand)} | | | |")
P(f"| | **All movers in** | **{f(tot['Burlington'][1]/3)}** | **{f(tot['Mercer'][1]/3)}** | **{f(tot['Camden'][1]/3)}** | **{f(grand/3)}** | 100% | | {money(sum(tot[d][2] for d in DS)*1000/sum(tot[d][0] for d in DS))} | {grand/sum(tot[d][0] for d in DS):.2f} |")
# group AGI per return per destination
P("\n## GROUP AGI PER RETURN BY DESTINATION (pooled 3 yrs)\n")
P("| Group | Burlington | Mercer | Camden |"); P("|---|---:|---:|---:|")
for p,g,n1,agi in rows:
    cells = []
    for d in DS:
        a = pool[g][d]
        cells.append(money(a[2]*1000/a[0]) if a[0] >= 60 else "too few")
    P(f"| {GNAME[g]} | " + " | ".join(cells) + " |")
P("| All movers in | " + " | ".join(money(tot[d][2]*1000/tot[d][0]) for d in DS) + " |")
# ---- splits inside group 1 (catch-all) and group 3 (North Jersey and NYC area)
def split_table(title, parts, g):
    P(f"\n## {title}\n")
    P("| Part | Into Burlington | Into Mercer | Into Camden | All three | Share of group | AGI per return | People per return |")
    P("|---|---:|---:|---:|---:|---:|---:|---:|")
    whole = sum(pool[g][d][1] for d in DS)
    for lab, fn in parts:
        c = {d: [0,0,0] for d in DS}
        for y in YRS:
            for d in DS:
                for v in fn(irs[f'{y}|{d}']):
                    for i in range(3): c[d][i] += max(0, v[i])
        s = [sum(c[d][i] for d in DS) for i in range(3)]
        P(f"| {lab} | " + " | ".join(f(c[d][1]/3) for d in DS) + f" | {f(s[1]/3)} | {pct(s[1], whole)} | {money(s[2]*1000/s[0])} | {s[1]/s[0]:.2f} |")
named = lambda keep: lambda e: [x[4:7] for x in e['named'] if keep((x[2], x[3]))]
split_table('GROUP 1 SPLIT', [
    ('Origin not named by IRS (other flows, different state)', lambda e: [x[2:5] for x in e['ds_other'] if x[0]==0]),
    ('Named counties', named(lambda k: gid(*k) is None)),
    ('Military mail addresses (APO/FPO)', lambda e: [x[1:4] for x in e['foreign_parts'] if 'APO' in x[0]]),
    ('Other overseas and Puerto Rico', lambda e: [x[1:4] for x in e['foreign_parts'] if 'APO' not in x[0]]),
], 'G1')
split_table('UNNAMED ORIGINS BY REGION', [(nm, (lambda cf: lambda e: [x[2:5] for x in e['ds_other'] if x[0]==cf])(cf))
    for cf,nm in ((5,'South'),(1,'Northeast'),(7,'West'),(3,'Midwest'))], 'G1')
split_table('GROUP 3 SPLIT', [
    ('North Jersey', named(lambda k: k in NORTH_JERSEY)),
    ('New York City (five boroughs)', named(lambda k: k in NYC_BOROUGHS)),
    ('NY suburbs', named(lambda k: k in NY_SUBURBS)),
    ('New York, both', named(lambda k: k in NYC_BOROUGHS | NY_SUBURBS)),
], 'G3')
# ---- group 2 by direction
P("\n## GROUP 2 BY DIRECTION\n")
P("| Move | People a year | 2021-22 | 2022-23 | 2023-24 | AGI per return |"); P("|---|---:|---:|---:|---:|---:|")
rows2 = []
for d in DS:
    for o,cf in (('Burlington',5),('Mercer',21),('Camden',7)):
        x = [next((v for v in irs[f'{y}|{d}']['named'] if (v[2],v[3])==(34,cf)), None) for y in YRS]
        if o != d: rows2.append((sum(v[5] for v in x), f"{o} to {d}", [v[5] for v in x], sum(v[6] for v in x)*1000/sum(v[4] for v in x)))
for t,lab,v,a in sorted(rows2, reverse=True): P(f"| {lab} | {f(t/3)} | {f(v[0])} | {f(v[1])} | {f(v[2])} | {money(a)} |")
# ---- trend
P("\n## TREND (people, IRS)\n")
for d in DS:
    P(f"\n### {d}\n"); P("| Group | 2021-22 | 2022-23 | 2023-24 | Change, first to last year |"); P("|---|---:|---:|---:|---:|")
    for p,g,n1,agi in rows:
        v = [irs[f'{y}|{d}']['groups'][g][1] for y in YRS]
        ch = f"{100*(v[2]-v[0])/v[0]:+.0f}%" if v[0] else "–"
        P(f"| {GNAME[g]} | {f(v[0])} | {f(v[1])} | {f(v[2])} | {ch} |")
    v = [irs[f'{y}|{d}']['total'][1] for y in YRS]
    P(f"| **All movers in** | **{f(v[0])}** | **{f(v[1])}** | **{f(v[2])}** | **{100*(v[2]-v[0])/v[0]:+.0f}%** |")
# ---- top 15
for d in DS:
    P(f"\n## TOP 15 INTO {d.upper()} (IRS 2023-24)\n")
    P("| # | Came from | Group | Returns | People | AGI ($M) | AGI per return | People 2021-22 | People 2022-23 |")
    P("|---:|---|---|---:|---:|---:|---:|---:|---:|")
    prev = {y: {(x[2],x[3]): x[5] for x in irs[f'{y}|{d}']['named']} for y in YRS}
    for i,x in enumerate(irs[f'2023-24|{d}']['named'][:15],1):
        st,name,sf,cf,n1,n2,agi = x
        g = gid(sf,cf) or 'G1'
        nm = name.replace(' County','') + f", {st}"
        if (sf,cf)==(42,101): nm = 'Philadelphia, PA'
        P(f"| {i} | {nm} | {GNAME[g]} | {f(n1)} | {f(n2)} | {agi/1000:,.1f} | {money(agi*1000/n1)} | {f(prev['2021-22'].get((sf,cf),0)) if prev['2021-22'].get((sf,cf)) else 'not named'} | {f(prev['2022-23'].get((sf,cf),0)) if prev['2022-23'].get((sf,cf)) else 'not named'} |")
    e = irs[f'2023-24|{d}']
    P(f"\nAll movers in: {f(e['total'][0])} returns, {f(e['total'][1])} people, AGI ${e['total'][2]/1000:,.1f}M ({money(e['total'][2]*1000/e['total'][0])} per return). Same-state {f(e['same_state'][1])} people; different state {f(e['diff_state'][1])}; abroad {f(e['foreign'][1]) if e['foreign'][1] else 'suppressed'}.")
# ---- G8 detail
P("\n## GROUP 1 DETAIL (named out-of-region counties, pooled 3 yrs, people)\n")
for d in DS:
    agg = {}
    for y in YRS:
        for x in irs[f'{y}|{d}']['named']:
            if gid(x[2],x[3]) is None:
                k = f"{x[1].replace(' County','')}, {x[0]}"; agg[k] = agg.get(k,0)+x[5]
    top = sorted(agg.items(), key=lambda kv:-kv[1])[:14]
    P(f"- {d}: " + "; ".join(f"{k} {f(v)}" for k,v in top))
    fp = {}
    for y in YRS:
        for nm,a,b,c in irs[f'{y}|{d}']['foreign_parts']:
            if b>0: fp[nm] = fp.get(nm,0)+b
    P(f"  - foreign parts pooled: {fp}")
# ---- ACS cross-check
P("\n## ACS 2016-2020 CROSS-CHECK (people per year, ± 90% MOE)\n")
P("| Group | Burlington ACS | Burlington IRS | Mercer ACS | Mercer IRS | Camden ACS | Camden IRS |"); P("|---|---:|---:|---:|---:|---:|---:|")
acs = r['acs_cc']
acsg = {}
for d in DS:
    A = acs[d]['A']
    inflow = A[8]+A[10]+A[12]
    gg = {g:[0,0] for g in GK}
    for sb,cb,est,moe in acs[d]['rows']:
        if isinstance(sb,int):
            g = gid(sb,cb)
            if g: gg[g][0]+=est; gg[g][1]+=moe**2
    s = sum(v[0] for k,v in gg.items() if k!='G1')
    gg['G1'] = [inflow - s, None]
    gg['ALL'] = [inflow, None]
    acsg[d] = gg
for p,g,n1,agi in rows:
    cells=[]
    for d in DS:
        a = acsg[d][g]
        cells.append(f"{f(a[0])}" + (f" ± {f(math.sqrt(a[1]))}" if a[1] else ""))
        cells.append(f(pool[g][d][1]/3))
    P(f"| {GNAME[g]} | " + " | ".join(cells) + " |")
P("| **All from another county, state or abroad** | " + " | ".join(x for d in DS for x in (f(acsg[d]['ALL'][0]), f(tot[d][1]/3))) + " |")
P("\nShares: " + "; ".join(f"{d}: " + ", ".join(f"{GNAME[g]} ACS {pct(acsg[d][g][0],acsg[d]['ALL'][0])} / IRS {pct(pool[g][d][1],tot[d][1])}" for p,g,_,_ in rows) for d in DS))
for d in DS:
    A = acs[d]['A']
    P(f"\n{d} ACS 2016-20: diff county NJ {f(A[8])}±{f(A[9])}, diff state {f(A[10])}±{f(A[11])}, abroad {f(A[12])}±{f(A[13])}")
# ---- state-to-county
P("\n## ACS 2018-2022 ORIGIN STATES AND ABROAD (people per year)\n")
for d in DS:
    e = r['acs_sc'][d]; A = e['A']
    rows2 = sorted(e['rows'], key=lambda x:-x[2])
    inflow = A[8]+A[10]+A[12]
    P(f"\n### {d}: all from outside the county {f(inflow)} (other NJ {f(A[8])} ± {f(A[9])}; other states {f(A[10])} ± {f(A[11])}; abroad {f(A[12])} ± {f(A[13])})\n")
    P("| Came from | People | ± | Share |"); P("|---|---:|---:|---:|")
    for code,nm,est,moe in rows2[:12]:
        lab = nm + (" (abroad)" if not code.isdigit() else "")
        if code=='034': lab = 'Other NJ counties'
        P(f"| {lab} | {f(est)} | {f(moe)} | {pct(est,inflow)} |")
    abroad = [x for x in rows2 if not x[0].isdigit()]
    P("Abroad by region: " + "; ".join(f"{x[1]} {f(x[2])}±{f(x[3])}" for x in abroad))
# ---- profile
P("\n## PROFILE ACS 2020-2024\n")
pr = r['acs_profile']
def v(d,k): return int(pr[d][k]) if pr[d][k] not in ('','null') else None
classes = [('Same house (did not move)',17,12,2,4),('From another NJ county',49,34,4,10),('From another state',65,45,5,13),('From abroad',81,56,6,16)]
bands = [('Under 18',[1,2]),('18-24',[3,4]),('25-34',[5,6]),('35-44',[7,8]),('45-54',[9,10]),('55-64',[11,12]),('65+',[13,14,15])]
for d in DS:
    P(f"\n### {d}\n")
    P("| | People | ± | Under 18 | 18-24 | 25-34 | 35-44 | 45-54 | 55-64 | 65+ | Median income | Income $75k+ | Live in an owned home |")
    P("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
    for lab,a0,i0,m,t0 in classes:
        n = v(d,f'B07001_E{a0:03d}'); nm = v(d,f'B07001_M{a0:03d}')
        bs = [sum(v(d,f'B07001_E{a0+k:03d}') for k in ks) for _,ks in bands]
        med = v(d,f'B07011_E{m:03d}')
        inc_tot = v(d,f'B07010_E{i0:03d}'); inc75 = v(d,f'B07010_E{i0+10:03d}')
        own = v(d,f'B07013_E{t0+1:03d}'); rent = v(d,f'B07013_E{t0+2:03d}')
        P(f"| {lab} | {f(n)} | {f(nm)} | " + " | ".join(pct(b,n) for b in bs) + f" | {money(med) if med else '–'} | {pct(inc75,inc_tot)} | {pct(own,own+rent)} |")
open(sys.argv[2],'w').write("\n".join(out)+"\n")
print("written")
