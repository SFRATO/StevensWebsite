#!/usr/bin/env python3
"""Builds report.html (for the PDF) and ../MOVER-REPORT.md from the one set of words below.
Run: python3 build.py   then print report.html with headless Chrome (see README line at the bottom)."""
import html, pathlib, re
HERE = pathlib.Path(__file__).parent
CD = 'https://www.city-data.com/forum/'
RD = 'https://www.reddit.com/r/'
INQ = 'https://www.inquirer.com/real-estate/'

# ---------------------------------------------------------------- words
ORIGINS = dict(
  title='Where they come from',
  remember='3 in 10 people moving into your counties already live in South Jersey.',
  intro='Every year about 57,900 people move into Burlington, Mercer or Camden County.',
  rows=[('South Jersey locals', 17250, 'Camden, then Burlington'),
        ('Out of state, military and abroad', 15216, 'Burlington'),
        ('Central Jersey', 5551, 'Mercer'),
        ('Philadelphia', 5312, 'Camden'),
        ('North Jersey', 4403, 'Burlington and Mercer'),
        ('New York', 3834, 'All three, Mercer a bit more'),
        ('PA suburbs', 3158, 'All three, about evenly'),
        ('Jersey Shore', 3022, 'Burlington')],
  note='“South Jersey locals” means people who cross a county line inside South Jersey, including moves between your three counties.',
  county=[('Burlington', 'gets the most people from Camden County, Mercer and Philadelphia.'),
          ('Mercer', 'gets the most people from Middlesex County, Burlington and Bucks County, PA.'),
          ('Camden', 'gets the most people from Burlington, Gloucester and Philadelphia.')])

TARGET = dict(
  title='Who to target first',
  lede='Ranked by how many households a year own their home after they move in. That’s the closest count of buyers there is.',
  bands=[
   ('Go after now', [
     ('1', 'South Jersey locals', '3,500', '650', 'solid', 'The biggest by far, and some have a house to sell too.'),
     ('2', 'Philadelphia', '1,350', '350', 'solid', 'One main complaint: the rowhouse got too small.'),
     ('3', 'North Jersey', '950', '350', 'solid', 'Priced out at home. The price gap is easy to prove.'),
     ('4', 'New York', '750', '350', 'solid', 'Same price problem, plus a long train ride.')]),
   ('Next', [
     ('5', 'Central Jersey', '1,200', '350', 'some', 'More buyers than North Jersey, but we only found two people making this move, in 2008 and 2015.')]),
   ('Not enough proof yet', [
     ('', 'PA suburbs', '1,000', '300', 'weak', 'We found nobody who made this move and said why.'),
     ('', 'Jersey Shore', '300', '150', 'weak', 'Few buyers, and we found one person who made the move.')]),
   ('Big, but it’s several groups', [
     ('', 'Out of state, military and abroad', '2,050', '400', 'some', 'They come from everywhere. Pick one slice, like people coming home to New Jersey.')])],
  note='Numbers 2 to 5 are too close to call, so better evidence broke the tie.',
  legend='On the next pages: **strong** means a survey or at least three people said it. **Some** means two. **Weak** means one person, a guess, or people who aren’t confirmed movers. **Solid** means a group has at least one strong pain point.')

GROUPS = [
 dict(key='locals', label='Target 1', title='South Jersey locals', stat='17,250 people a year', stat2='About 3,500 households end up owning',
  who='They already live in South Jersey and move one or two counties over. They want a lower tax bill or a house that fits better, and some have to sell first.',
  pains=[
   ('q','Currently in a high tax township in CC now and we’re miserable.','strong','Three people leaving Camden County (“CC”) blamed the tax bill.','Reddit, 2026',RD+'SouthJersey/comments/1wmf628/moving_within_sj/'),
   ('q','everything and everyone assured us that we would sell easily before our closing date.','some','They bought the next house first, then the old one didn’t sell.','South Jersey seller, 2025',RD+'RealEstate/comments/1m50we5/'),
   ('q','it feels like we can’t catch a break.','weak','Ten offers with 20% down, and no house.','One buyer, 2025',RD+'SouthJersey/comments/1jecor8/'),
   ('q','My stuff was 50 years old, and it was time to go','weak','The house got too big. Emptying it is the hard part.','Delran couple, moved in 2020',INQ+'home/a/cherry-hill-apartments-plaza-grand-55-plus-20260819.html')],
  qs=[
   ('','Will I really pay less tax in Burlington?','Usually, if the houses cost the same. The state’s 2025 rates: Cherry Hill 2.60%, Marlton 2.29%, Mount Laurel 2.02%. Check the actual house.'),
   ('','Do I sell first or buy first?','Ask a lender if you can carry both payments. If you can, buy first. If you can’t, sell first or make your offer depend on your sale.'),
   ('','Can I keep my low rate?','No. Your loan gets paid off when you sell. New ones averaged 7.23% on December 10.'),
   ('','How bad is the drive to Philly?','Drive it at your commute time before you offer. Every PATCO stop in New Jersey is in Camden County.'),
   ('','Why do we keep losing houses?','Strong buyers lose too. Homes sell for about the asking price, so a lowball usually loses.'),
   ('','Can I get help with the down payment?','Maybe. First-time buyers can get $10,000 in Burlington or Camden and $15,000 in Mercer. Income and price limits apply.')]),

 dict(key='philly', label='Target 2', title='Philadelphia', stat='5,312 people a year', stat2='About 1,350 households end up owning',
  who='Most still like the city, and two in three pick Camden County. They ran out of room and want a yard and a short trip back.',
  pains=[
   ('q','I didn’t really want to be in a rowhouse with no backyard for my dog','strong','The rowhouse got too small. Buyers in Cherry Hill, Palmyra and Voorhees all said so.','Cherry Hill buyer, 2026',INQ+'cherry-hill-four-bedroom-home-sale-20260418.html'),
   ('q','The hustle and bustle of the city was stressful.','some','Noise and dirt wear them down.','Palmyra couple, 2026',INQ+'south-jersey-colonial-400k-how-i-bought-this-house-20260523.html'),
   ('q','The infamous property tax is a huge turnoff','some','The average bill here is about $6,000 a year more than on a typical city house.','Philly-raised shopper, 2021',RD+'SouthJersey/comments/ks7sp6/'),
   ('q','Location was the biggest thing for us','some','They’re scared of a long drive and of losing the city.','Palmyra couple, 2026',INQ+'south-jersey-colonial-400k-how-i-bought-this-house-20260523.html')],
  qs=[
   ('','How much more is the property tax?','A lot. Average 2025 bills: Palmyra $6,833, Collingswood $10,044, Haddonfield $17,761. A $230,000 city house pays about $1,800.'),
   ('','“Am I supposed to be paying PHILA city tax?”','Yes, if you work there. But Pennsylvania’s income tax stops. A couple earning $100,000 in the city pays about $3,400 a year in income taxes, down from $6,800. Have a tax preparer check yours.'),
   ('','Do I have to sell my Philly house first?','Not if a lender says you can carry both payments. Otherwise, yes.'),
   ('','How bad is the commute?','Depends on the town. PATCO is $2.60 from Collingswood or Haddonfield. The big bridges are $6, only going into the city.'),
   ('','Do I have to skip the inspection to win?','No, but you can lose to someone who does.'),
   ('','Will I need flood insurance?','Depends on the house. The seller has to tell you the flood zone and any flooding they know about.')]),

 dict(key='north', label='Targets 3 and 4', title='North Jersey and New York', stat='', stat2='',
  duo=[('North Jersey','4,403 people a year','About 950 households end up owning','They want a house they can afford and a smaller tax bill. Most pick Burlington or Mercer.'),
       ('New York','3,834 people a year','About 750 households end up owning','They want more room and a train they can live with. Mercer is the top pick, barely.')],
  pains=[
   ('q','it seems foolish to sink our money into buying our first home here','strong','Typical house: $808,000 in Essex, $448,000 in Burlington.','Bergen, 2021',CD+'new-jersey/3309719-moving-out-bergen-county-nj-but.html','Both'),
   ('q','The only thing I am concerned about is the commute to NYC.','strong','Even two or three trips a week scare them.','Princeton buyer, 2023',CD+'new-jersey/3442735-princeton-nyc-commute.html','Both'),
   ('q','New Providence was a great town for us, only if taxes were not that high','some','That owner paid over $21,000 a year.','Union County owner, 2022',CD+'new-jersey/3363635-safe-commuter-towns-empty-nesters.html','North Jersey'),
   ('q','Are the lower housing costs worth it compared to NYC & North NJ? Especially when you add on a car?','some','Too quiet, and you drive everywhere.','New York City nurse, 2026',RD+'MovingtoNewJersey/comments/1tzmxvc/are_the_lower_housing_costs_worth_it_compared_to/','Both')],
  qs=[
   ('Both','How much cheaper is it, really?','A typical house this year: Essex $808,000, Union $700,000. Here: Mercer $514,000, Burlington $448,000, Camden $400,000.'),
   ('Both','How long is the train to New York?','Plan on 90 minutes to 2 hours each way. The Hamilton pass is $563 a month.'),
   ('North Jersey','Will my property taxes go down?','Probably. Bergen and Essex average about $14,000. Mercer is $9,900, Burlington $8,200, Camden $7,800.'),
   ('North Jersey','“is it really that different”','Yes. You’ll drive more. Spend a normal Tuesday here first.'),
   ('New York','Do I still pay New York tax?','Not the city tax. If your office is there, you still owe the state, and New Jersey gives you credit for it.'),
   ('New York','Do I need a car?','Almost everywhere, yes. A new one averages $1,070 a month, all in.')]),

 dict(key='central', label='Target 5', title='Central Jersey', stat='5,551 people a year', stat2='About 1,200 households end up owning',
  who='They come from Middlesex, Somerset and Hunterdon counties, and two in three pick Mercer. They’re staying in New Jersey and want more house for the money.',
  pains=[
   ('q','the type of house we want is already at $900k with multiple bidding wars. We are tired','some','Up there, their budget buys something too small.','Old Bridge renter, 2021 (ended up looking in Monroe)',CD+'new-jersey/3306934-stratford-monroe.html'),
   ('q','Another thing that puzzles me is the property tax.','some','They can’t tell what the bill will be or if it’ll jump.','Franklin Park renter, 2015',CD+'new-jersey/2432887-how-about-east-windsor-first-time.html'),
   ('q','I’m still thinking if it is a wise decision to move out from prime location like Edison.','some','Moving south feels like a step down.','Edison buyer, 2008',CD+'new-jersey/360458-moving-robbinsville.html'),
   ('q','is there another not horrible route beside Route 1 I can take?','weak','One job is up north and the other is near Trenton.','Asking about New Brunswick to Lawrenceville, 2021',CD+'new-jersey/3260820-new-brunswick-lawrenceville-nj.html')],
  qs=[
   ('','How much more house do I get?','A typical house this year: Middlesex $575,000, Somerset $754,000, Hunterdon $700,000. Here: Mercer $514,000, Burlington $448,000, Camden $400,000.'),
   ('','“Is it a good idea to move from Edison to Robbinsville?”','Not to save money. Homes average $640,000 in Edison and $666,000 in Robbinsville. Hamilton averages $414,000.'),
   ('','Will my property taxes go down?','Usually, in Burlington and Camden. Don’t count on it in Mercer. The average bill is $9,900, and Middlesex is $10,000.'),
   ('','“Is it likely to happen again in the near future?” (a tax jump)','Buying doesn’t raise your assessment. A town-wide revaluation can, and so can an addition.'),
   ('','How much longer is the train to New York?','From Hamilton, about 10 minutes more than New Brunswick and 20 to 30 more than Metropark.')],
  extra=('Jersey Shore', 'A typical house costs about $180,000 less in Burlington than in Ocean County, but the tax bill is about the same. There isn’t enough evidence to target them yet.')),

 dict(key='pa', label='Not enough proof yet', title='PA suburbs', stat='3,158 people a year', stat2='About 1,000 households end up owning',
  who='They already live in the suburbs, so they aren’t running from the city. More than half come from Bucks County.',
  warn='We found nobody who made this move and said why. Ask your own Bucks clients before you plan around this page.',
  pains=[
   ('q','350k in Philly suburbs gets me a substantially lower end house','weak','Priced out at home, but they think Jersey prices have a catch.','Shopper, 2018',CD+'new-jersey-suburbs-philadelphia/2893070-can-someone-give-me-realistic-property-tax-numbers-south-jersey.html'),
   ('q','I know the taxes are the killer here. My question is, how bad are we talking?','weak','Property tax is the first thing they know about Jersey.','Same shopper',CD+'new-jersey-suburbs-philadelphia/2893070-can-someone-give-me-realistic-property-tax-numbers-south-jersey.html'),
   ('p','The job is in Jersey and they drive the bridge every day','weak','Bucks residents hold 18,000 jobs in Mercer alone.','Census, 2023','https://lehd.ces.census.gov/data/lodes/LODES8/nj/od/nj_od_aux_JT00_2023.csv.gz'),
   ('q','This is the first time I’ve heard of someone moving TO New Jersey!','weak','They have to defend the move to everyone they know.','Reader comment, 2022','https://humbledollar.com/2022/03/a-taxing-move/')],
  qs=[
   ('','“how bad are we talking?” (property tax)','From Bucks, about $180 a month more in Burlington or $260 more in Mercer.'),
   ('','“the prices seem too good to be true”','They’re real. In October the typical sale, counting condos, was $520,000 in Bucks and $400,000 in Burlington.'),
   ('','I work in Philly. Does Jersey cost me more?','Not on your pay. A couple earning $100,000 there saves about $3,000 a year. Have a tax preparer check yours.'),
   ('','If I keep my PA job, do both states tax me?','No, but the PA town you work in may still take about 1%. Give payroll Form REV-419 the week you move.'),
   ('','My new job is with a New Jersey town or school. Do I have to move?','Yes, within a year, unless you get an exemption. Most people who ask get one.'),
   ('','What will the bridge cost me?','Into Jersey, nothing. Going back it’s $2 or $3 with E-ZPass. Calhoun Street and Washington Crossing are free.')]),

 dict(key='oos', label='Several groups', title='Out of state and military', stat='15,216 people a year', stat2='About 2,050 households end up owning',
  who='They come from everywhere, so pick one slice. People coming home are the best bet (about 440 owners a year), then job transfers. Nearly all the military families rent.',
  pains=[
   ('q','I feel like I’m missing everything.','some','They miss their family.','Colorado, 2026 (open to NJ, PA or NY)',CD+'new-jersey-suburbs-philadelphia/3531578-where-should-we-move-vail-co.html','Coming home'),
   ('q','Moorstown (worried it’s too expensive)','some','Prices are about double 2019.','Virginia couple on Moorestown, 2016',CD+'new-jersey-suburbs-philadelphia/2623106-desirable-community-towns-near-fort-dix.html','Coming home'),
   ('q','We know zero about this area','some','They’re picking a town from far away, and every stranger says something different.','Midwest family, 2023',CD+'new-jersey/3400043-possible-move-job-princeton.html','Job transfer'),
   ('q','Not sure why it is so expensive renting in NJ?','strong','56% of military families surveyed pay at least $200 a month above their housing allowance.','California family, 2014; survey, 2025',CD+'new-jersey-suburbs-philadelphia/1961304-searching-good-town-easy-access-mcguire.html','Military'),
   ('q','i have a feeling im going to be unemployed for a while','some','The spouse has to start over.','Florida family, 2011; survey, 2025',CD+'new-jersey/1243201-moving-mcguire-afb.html','Military')],
  qs=[
   ('Coming home','How much have prices gone up since I left?','About double since 2019. A typical house in Camden went from $190,000 to $400,000. Burlington went from $240,000 to $448,000.'),
   ('Coming home','What does $350,000 buy now?','A typical townhouse or condo in Camden ($270,000) or Burlington ($315,000). In Mercer those run $385,000.'),
   ('Job transfer','Can we buy from far away?','Yes. Your lawyer gets three business days to cancel an agent’s contract. See the house by then.'),
   ('Military','Will the housing allowance cover a house?','Not alone. An E-5 with a family gets $2,823 a month. With nothing down, the payment on a $448,000 house is about $3,050 before taxes and insurance.'),
   ('Military','Buy or rent for a two-year tour?','Rent, unless you’d keep the house as a rental when you leave.')]),
]

SHARED = dict(
  title='Questions several groups ask',
  lede='Your best topics, ranked by how many of the seven groups ask. Jersey Shore isn’t counted.',
  rows=[
   ('7 of 7','How long is the drive or the train?','Everyone','Try it at your commute time before you make an offer.'),
   ('6 of 7','What will I pay in property taxes?','Everyone but New York','Average bill: Mercer $9,900, Burlington $8,200, Camden $7,800.'),
   ('5 of 7','How much house do I get?','North Jersey, New York, Central Jersey, PA suburbs, out of state','Typical house: Mercer $514,000, Burlington $448,000, Camden $400,000.'),
   ('5 of 7','Will I lose to another buyer?','Locals, Philadelphia, North Jersey, New York, Central Jersey','Homes here sell for about the asking price.'),
   ('3 of 7','Which state taxes my paycheck?','Philadelphia, New York, PA suburbs','Depends where you work. New Jersey gives credit so you usually don’t pay twice.'),
   ('2 of 7','Do I have to sell first?','Locals, Philadelphia','Only if a lender says you can’t carry both payments.'),
   ('2 of 7','Has the house flooded?','Locals, Philadelphia','The seller has to tell you what they know.')],
  foot=[
   ('Your best next step','Ask a few past clients from Bucks County, Central Jersey and the Shore why they moved here. A handful of real answers beats anything we found online.'),
   ('Schools and safety','Most groups ask. You can’t give an opinion, so send them to the state’s school reports (nj.gov/education/spr) and the State Police (njsp.njoag.gov).'),
   ('Sources','IRS tax returns, 2021 to 2024, for how many people move. U.S. Census, 2020 to 2024, for who owns. NJ REALTORS® for prices. The state for tax bills. News stories and forum posts for the quotes, which link to the original.'),
   ('Limits','Owner counts come from a small sample. Some quotes are over ten years old, and we couldn’t reopen the Reddit ones, so check a quote before you show it. Use this to pick topics. Never use it to leave anyone out.')])

# ---------------------------------------------------------------- html
def e(s):
    s = html.escape(s, quote=False)
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
def tag(t): return f'<span class="tag {t}">{t}</span>'
def page(body, n, cls=''): return f'<section class="page {cls}">{body}<div class="pg"><span>Mover report, December 2026</span><span>{n}</span></div></section>'

pages = []
mx = max(r[1] for r in ORIGINS['rows'])
bars = ''.join(f'<div class="orow"><div class="oname">{e(n)}</div><div class="obar"><i style="width:{100*v/mx:.1f}%"></i></div><div class="onum">{v:,}</div><div class="opick">{e(p)}</div></div>' for n,v,p in ORIGINS['rows'])
cty = ''.join(f'<p><strong>{e(a)}</strong> {e(b)}</p>' for a,b in ORIGINS['county'])
pages.append(f'''<div class="kick">For Steven Frato. Private research, not an ad.</div><h1>{e(ORIGINS['title'])}</h1>
<p class="big">{e(ORIGINS['remember'])}</p><p class="lede">{e(ORIGINS['intro'])}</p>
<div class="chart"><div class="orow ohead"><div>Coming from</div><div></div><div class="onum">People a year</div><div class="opick">Mostly picks</div></div>{bars}</div>
<p class="note">{e(ORIGINS['note'])}</p><h2>By county</h2><div class="cty">{cty}</div>''')

b = ''
for name, rows in TARGET['bands']:
    b += f'<h2>{e(name)}</h2>' + ''.join(f'<div class="trow"><div class="tn">{n}</div><div class="tmain"><div class="tname">{e(g)}</div><div>{e(w)}</div></div><div class="tnum"><b>{v}</b><span>give or take {m}</span></div><div class="ttag">{tag(t)}</div></div>' for n,g,v,m,t,w in rows)
pages.append(f'''<h1>{e(TARGET['title'])}</h1><p class="lede">{e(TARGET['lede'])} {e(TARGET['note'])}</p>
<div class="trow thead"><div></div><div></div><div class="tnum">Owners a year</div><div class="ttag">Evidence</div></div>{b}<p class="note">{e(TARGET['legend'])}</p>''')

for g in GROUPS:
    h = f'<div class="kick">{e(g["label"])}</div><h1>{e(g["title"])}</h1>'
    if g.get('duo'):
        h += '<div class="duo">' + ''.join(f'<div><h3>{e(a)}</h3><div class="stat">{e(s)}</div><div class="stat s2">{e(s2)}</div><p>{e(w)}</p></div>' for a,s,s2,w in g['duo']) + '</div>'
    else:
        h += f'<div class="stat">{e(g["stat"])}. <span class="s2">{e(g["stat2"])}.</span></div><p class="who">{e(g["who"])}</p>'
    if g.get('warn'): h += f'<div class="warn">{e(g["warn"])}</div>'
    h += '<h2>Biggest pain points</h2>'
    for i,p in enumerate(g['pains'],1):
        kind,t,tg,why,src,url = p[:6]; lab = p[6] if len(p)>6 else ''
        head = f'“{e(t)}”' if kind=='q' else e(t)
        l = f'<span class="lab">{e(lab)}</span>' if lab else ''
        h += f'<div class="prow"><div class="pn">{i}</div><div><div class="pq">{head}</div><div class="pw">{l}{e(why)} <a href="{url}">{e(src)}</a></div></div><div>{tag(tg)}</div></div>'
    h += '<h2>Questions they want answered</h2>'
    for lab,q,a in g['qs']:
        l = f'<span class="lab block">{e(lab)}</span>' if lab else ''
        h += f'<div class="qrow"><div class="qq">{l}{e(q)}</div><div>{e(a)}</div></div>'
    if g.get('extra'): h += f'<div class="warn"><strong>{e(g["extra"][0])}.</strong> {e(g["extra"][1])}</div>'
    pages.append((h, g['key']))

h = f'<h1>{e(SHARED["title"])}</h1><p class="lede">{e(SHARED["lede"])}</p>'
for c,q,w,a in SHARED['rows']:
    h += f'<div class="srow"><div class="sc">{c}</div><div><div class="qq">{e(q)}</div><div class="sw">{e(w)}</div></div><div>{e(a)}</div></div>'
h += '<div class="foot">' + ''.join(f'<div><h3>{e(a)}</h3><p>{e(t)}</p></div>' for a,t in SHARED['foot']) + '</div>'
pages.append((h,'shared'))
out = [page(*( (p[0], i, p[1]) if isinstance(p, tuple) else (p, i, f'p{i}') )) for i,p in enumerate(pages,1)]
(HERE/'report.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><title>Mover Report, December 2026</title><link rel="stylesheet" href="style.css"><body>'+'\n'.join(out)+'''
<script>document.fonts.ready.then(()=>document.querySelectorAll('.page').forEach((p,i)=>{const c=[...p.children].filter(x=>!x.matches('.pg'));const b=Math.max(...c.map(x=>x.getBoundingClientRect().bottom))-p.getBoundingClientRect().top;document.documentElement.setAttribute('data-p'+(i+1),Math.round(b)+'/'+Math.round(p.querySelector('.pg').getBoundingClientRect().top-p.getBoundingClientRect().top));}));</script></body></html>''', encoding='utf-8')

# ---------------------------------------------------------------- markdown
m = ['# Mover report, December 2026','','For Steven Frato. Private research, not an ad. Built from the reviewed files in this folder by `pdf-src/build.py`; edit the words there.','',
     '## 1. '+ORIGINS['title'],'','**'+ORIGINS['remember']+'** '+ORIGINS['intro'],'','| Coming from | People a year | Mostly picks |','|---|---:|---|']
m += [f'| {n} | {v:,} | {p} |' for n,v,p in ORIGINS['rows']] + ['',ORIGINS['note'],''] + [f'- **{a}** {t}' for a,t in ORIGINS['county']]
m += ['','## 2. '+TARGET['title'],'',TARGET['lede']+' '+TARGET['note'],'']
for name,rows in TARGET['bands']:
    m += ['### '+name,'','| # | Group | Households a year that own after moving | Evidence | Why |','|---|---|---|---|---|'] + [f'| {n} | {g} | {v} (give or take {mm}) | {t} | {w} |' for n,g,v,mm,t,w in rows] + ['']
m += [TARGET['legend'],'']
for k,g in enumerate(GROUPS,3):
    m += [f'## {k}. {g["title"]} ({g["label"].lower()})','']
    if g.get('duo'): m += [f'- **{a}.** {s}. {s2}. {w}' for a,s,s2,w in g['duo']] + ['']
    else: m += [f'{g["stat"]}. {g["stat2"]}. {g["who"]}','']
    if g.get('warn'): m += ['> '+g['warn'],'']
    m += ['### Biggest pain points','']
    for i,p in enumerate(g['pains'],1):
        t = f'“{p[1]}”' if p[0]=='q' else p[1]
        lab = f' *{p[6]}.*' if len(p)>6 else ''
        m += [f'{i}. **{t}** ({p[2]}).{lab} {p[3]} [{p[4]}]({p[5]})']
    m += ['','### Questions they want answered','']
    m += [f'{i}. **{q}**{" *"+lab+".*" if lab else ""} {a}' for i,(lab,q,a) in enumerate(g['qs'],1)] + ['']
    if g.get('extra'): m += [f'**{g["extra"][0]}.** {g["extra"][1]}','']
m += [f'## {len(GROUPS)+3}. {SHARED["title"]}','',SHARED['lede'],'','| Groups | Question | Who asks | Short answer |','|---|---|---|---|'] + [f'| {c} | {q} | {w} | {a} |' for c,q,w,a in SHARED['rows']] + ['']
for a,t in SHARED['foot']: m += [f'**{a}.** {t}','']
(HERE.parent/'MOVER-REPORT.md').write_text('\n'.join(m).rstrip()+'\n', encoding='utf-8')
