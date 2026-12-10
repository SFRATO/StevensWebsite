# Who moves from the Shore and within South Jersey, from Census ACS 2020-2024 PUMS. Used by REVIEW-A1.md.
# Usage: python3 -I pums_locals_shore.py csv_pnj.zip csv_hnj.zip   (about 4 minutes; 90% margins from replicate weights)
import csv,io,zipfile,math,collections,sys
PZ,HZ=sys.argv[1:3]
H={}
D={'020':'Burl','021':'Camd','023':'Merc'}
def rows(z,n): return csv.DictReader(io.TextIOWrapper(zipfile.ZipFile(z).open(n)))
for r in rows(HZ,'psam_h34.csv'):
    if r['PUMA'][:3] in D: H[r['SERIALNO']]=r
G={'01100':'Shore','01200':'Shore','02000':'Three','02100':'Three','02300':'Three','00190':'RSJ','02490':'RSJ'}
P=[];inhh=collections.defaultdict(list)
M=collections.Counter()
for r in rows(PZ,'psam_p34.csv'):
    d=D.get(r['PUMA'][:3])
    if not d: continue
    inhh[r['SERIALNO']].append((r['RELSHIPP'],int(r['AGEP']),r['MIG']))
    if r['MIG']!='3' or r['MIGSP'].lstrip('0')!='34': continue
    M[r['MIGPUMA']]+=1
    own={'Burl':'02000','Camd':'02100','Merc':'02300'}[d]
    if r['MIGPUMA']==own: continue
    P.append((d,r['MIGPUMA'],r,[int(r['PWGTP'])]+[int(r['PWGTP%d'%i]) for i in range(1,81)]))
print(sorted(M.items()))
def sh(Q,f):
    b=[sum(p[3][i] for p in Q) for i in range(81)]; a=[sum(p[3][i] for p in Q if f(p[2])) for i in range(81)]
    if not b[0]: return '-'
    s=[x/y if y else 0 for x,y in zip(a,b)]; m=1.645*math.sqrt(4/80*sum((x-s[0])**2 for x in s[1:]))
    return f'{100*s[0]:.0f}±{100*m:.0f}'
A=lambda r:int(r['AGEP'])
hh=lambda r:H[r['SERIALNO']]
ten=lambda r:hh(r)['TEN'] in('1','2')
def headmoved(r):
    return any(x[0]=='20' and x[2] in('2','3') for x in inhh[r['SERIALNO']])
def rep(lab,Q):
    Q=[p for p in Q if hh(p[2])['TYPEHUGQ']=='1']
    hd=[p for p in Q if p[2]['RELSHIPP']=='20']; ad=[p for p in Q if A(p[2])>=18]
    print(f"\n{lab}: people in homes {len(Q)}, distinct households {len({p[2]['SERIALNO'] for p in Q})}, heads {len(hd)}, adults {len(ad)}")
    if len(Q)<10: return
    print(' all: <18',sh(Q,lambda r:A(r)<18),'own home',sh(Q,ten),'own home AND head also moved in past yr',sh(Q,lambda r:ten(r) and headmoved(r)),'head did NOT move (joined existing)',sh(Q,lambda r:not headmoved(r)))
    print(' adults: 18-34',sh(ad,lambda r:A(r)<35),'35-54',sh(ad,lambda r:35<=A(r)<55),'55+',sh(ad,lambda r:A(r)>=55),'kids in home',sh(ad,lambda r:hh(r)['HUPAC'] in('1','2','3')),'own',sh(ad,ten),'as child/relative',sh(ad,lambda r:r['RELSHIPP'] in('25','26','27','28','29','30','31','32','33')))
    if len(hd)>=8:
        print(' heads: own',sh(hd,ten),'<35',sh(hd,lambda r:A(r)<35),'35-54',sh(hd,lambda r:35<=A(r)<55),'55+',sh(hd,lambda r:A(r)>=55),'kids',sh(hd,lambda r:hh(r)['HUPAC'] in('1','2','3')))
        ow=[p for p in hd if ten(p[2])]
        print(' owner heads n',len(ow),'ages',sorted(A(p[2]) for p in ow),'kids',sh(ow,lambda r:hh(r)['HUPAC'] in('1','2','3')),'35-54',sh(ow,lambda r:35<=A(r)<55),'55+',sh(ow,lambda r:A(r)>=55),'<35',sh(ow,lambda r:A(r)<35))
    wk=[p for p in ad if p[2]['POWSP'] not in('','000')]
    home={'Burl':'02000','Camd':'02100','Merc':'02300'}
    if len(wk)>15: print(' workers',len(wk),'same dest county or WFH',sh([p for p in wk],lambda r:r['JWTRNS']=='11' or r['POWPUMA']==home[D[r['PUMA'][:3]]]),'shore',sh(wk,lambda r:r['JWTRNS']!='11' and r['POWPUMA'] in('01100','01200')),'WFH',sh(wk,lambda r:r['JWTRNS']=='11'),'mil',sum(p[2]['MIL']=='1' for p in wk))
for d in('Burl','Merc','Camd'): rep('Shore->'+d,[p for p in P if G.get(p[1])=='Shore' and p[0]==d])
rep('Shore->all',[p for p in P if G.get(p[1])=='Shore'])
for g in('Three','RSJ'):
    for d in('Burl','Merc','Camd'): rep(g+'->'+d,[p for p in P if G.get(p[1],('RSJ' if p[1] in('02200',) else ''))==g and p[0]==d])
rep('LOCALS all',[p for p in P if G.get(p[1],('RSJ' if p[1]=='02200' else '')) in('Three','RSJ')])
