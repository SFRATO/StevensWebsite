G = [
 ('G1','Between the three counties', {(34,5),(34,7),(34,21)}),
 ('G2','Rest of South Jersey', {(34,15),(34,1),(34,11),(34,33),(34,9)}),
 ('G3','Philadelphia', {(42,101)}),
 ('G4','PA suburbs', {(42,17),(42,91),(42,45),(42,29)}),
 ('G5','Central Jersey', {(34,23),(34,35),(34,19)}),
 ('G6','Jersey Shore', {(34,29),(34,25)}),
 ('G7','North Jersey and NYC area', {(34,13),(34,17),(34,39),(34,3),(34,31),(34,27),(34,37),(34,41),
                                     (36,47),(36,81),(36,5),(36,61),(36,85),(36,59),(36,103),(36,119),(36,87)}),
]
GNAME = {g[0]: g[1] for g in G}; GNAME['G8'] = 'Rest of the US and abroad'
def gid(sf, cf):
    for k, _, s in G:
        if (sf, cf) in s: return k
    return None
