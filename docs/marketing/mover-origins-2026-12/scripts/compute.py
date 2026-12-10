import sys, re, json, math, csv
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from irs_load import load, DESTS
IRS_DIR, ACS_DIR, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FIPS = {'Burlington':5,'Mercer':21,'Camden':7}
NJ = 34
from compute_groups import G, gid
res = {'irs':{}, 'acs_cc':{}, 'acs_sc':{}, 'acs_profile':{}}
# ---------- IRS ----------
data = load(IRS_DIR)
for (y, d), rows in data.items():
    tot = {}
    named = []
    for r in rows:
        if r['sf'] in (96,97,98): tot[(r['sf'], r['cf'])] = r
        elif r['sf'] <= 56 and not (r['sf']==NJ and r['cf']==FIPS[d]):
            named.append(r)
        elif r['sf'] == 58: tot['ss_other'] = r
        elif r['sf'] == 59: tot.setdefault('ds_other', []).append(r)
        elif r['sf'] == 57: tot.setdefault('foreign_parts', []).append(r)
    total = tot[(96,0)]
    groups = {k:[0,0,0] for k,_,_ in G}
    for r in named:
        g = gid(r['sf'], r['cf'])
        if g:
            a = groups[g]; a[0]+=r['n1']; a[1]+=r['n2']; a[2]+=r['agi']
    sso = tot.get('ss_other', {'n1':0,'n2':0,'agi':0})
    # check same-state reconciliation
    ss_named = [r for r in named if r['sf']==NJ]
    ss_sum = sum(r['n2'] for r in ss_named) + sso['n2']
    if ss_sum != tot[(97,1)]['n2']: print('same-state recon diff', y, d, ss_sum - tot[(97,1)]['n2'])
    gsum = [sum(v[i] for v in groups.values()) + [sso['n1'],sso['n2'],sso['agi']][i] for i in range(3)]
    groups['G1'] = [total['n1']-gsum[0], total['n2']-gsum[1], total['agi']-gsum[2]]
    groups['NJ_small'] = [sso['n1'], sso['n2'], sso['agi']]
    fr = tot.get((98,0), {'n1':None,'n2':None,'agi':None})
    res['irs'][f'{y}|{d}'] = dict(
        total=[total['n1'],total['n2'],total['agi']], same_state=[tot[(97,1)][k] for k in ('n1','n2','agi')],
        diff_state=[tot[(97,3)][k] for k in ('n1','n2','agi')], foreign=[fr['n1'],fr['n2'],fr['agi']],
        foreign_parts=[(r['name'], r['n1'], r['n2'], r['agi']) for r in tot.get('foreign_parts', [])],
        ds_other=[(r['cf'], r['name'], r['n1'], r['n2'], r['agi']) for r in tot.get('ds_other', [])],
        groups=groups,
        named=sorted([(r['st'], r['name'], r['sf'], r['cf'], r['n1'], r['n2'], r['agi']) for r in named], key=lambda x:-x[5]))
# ---------- ACS county-to-county 2016-2020 ----------
num = re.compile(r'(?<!\S)(\d+|\.)(?!\S)')
with open(f'{ACS_DIR}/CtyxCty_US.txt', encoding='latin-1') as f:
    for line in f:
        sa, ca = int(line[0:3]), int(line[3:6])
        if sa != NJ or ca not in (5,7,21): continue
        d = [k for k,v in FIPS.items() if v==ca][0]
        bcode, bcty = line[6:9], line[9:12]
        toks = num.findall(line[12:])
        A = [int(t) if t!='.' else None for t in toks[:14]]
        est, moe = toks[-2], toks[-1]
        est = int(est) if est!='.' else 0; moe = int(moe) if moe!='.' else 0
        e = res['acs_cc'].setdefault(d, {'A':A, 'rows':[]})
        if bcode.isdigit():
            sb, cb = int(bcode), int(bcty)
            if sb==NJ and cb==ca: continue
            e['rows'].append((sb, cb, est, moe))
        else:
            e['rows'].append((bcode, None, est, moe))
# ---------- ACS state-to-county 2018-2022 ----------
with open(f'{ACS_DIR}/StxCty_US_ACS_2018-2022.txt', encoding='latin-1') as f:
    for line in f:
        sa, ca = int(line[0:3]), int(line[3:6])
        if sa != NJ or ca not in (5,7,21): continue
        d = [k for k,v in FIPS.items() if v==ca][0]
        bcode = line[6:9]
        toks = num.findall(line[9:])
        est = int(toks[0]) if toks[0]!='.' else 0; moe = int(toks[1]) if toks[1]!='.' else 0
        A = [int(t) if t!='.' else None for t in toks[2:16]]
        pre = line[9:]; mm = num.search(pre)
        bname = re.sub(r'\s+', ' ', pre[42:mm.start()]).strip()
        e = res['acs_sc'].setdefault(d, {'A':A, 'rows':[]})
        e['rows'].append((bcode, bname, est, moe))
# ---------- ACS profile 2020-2024 5-yr ----------
for t in ('b07001','b07010','b07011','b07013'):
    with open(f'{ACS_DIR}/sf/acsdt5y2024-{t}.dat') as f:
        hdr = f.readline().rstrip('\n').split('|')
        for line in f:
            if line.startswith(('0500000US34005|','0500000US34007|','0500000US34021|')):
                vals = line.rstrip('\n').split('|')
                ca = int(vals[0][-3:])
                d = [k for k,v in FIPS.items() if v==ca][0]
                res['acs_profile'].setdefault(d, {}).update({h: v for h, v in zip(hdr[1:], vals[1:])})
json.dump(res, open(OUT,'w'), indent=1, default=str)
print('ok')
