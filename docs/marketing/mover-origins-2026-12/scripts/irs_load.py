import csv, sys
YEARS = {'2021-22':'2122','2022-23':'2223','2023-24':'2324'}
DESTS = {5:'Burlington',21:'Mercer',7:'Camden'}
def load(dirpath):
    out = {}  # (year, dest) -> list of rows dict
    for label, code in YEARS.items():
        with open(f'{dirpath}/countyinflow{code}.csv', encoding='utf-8-sig', errors='replace') as f:
            r = csv.DictReader(f)
            for row in r:
                row = {k.lower(): v for k, v in row.items()}
                if int(row['y2_statefips']) != 34: continue
                d = int(row['y2_countyfips'])
                if d not in DESTS: continue
                rec = dict(sf=int(row['y1_statefips']), cf=int(row['y1_countyfips']), st=row['y1_state'],
                           name=row['y1_countyname'], n1=int(row['n1']), n2=int(row['n2']), agi=int(row['agi']))
                out.setdefault((label, DESTS[d]), []).append(rec)
    return out
