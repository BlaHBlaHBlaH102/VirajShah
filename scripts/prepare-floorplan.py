"""Builds public/data/floorplan.json from a GSRC benchmark (n200 by default)
(blocks, nets, and the legal reference placement). Run once; output is committed.
usage: python -I scripts/prepare-floorplan.py <GSRC dir> <out json> [name]"""
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
name = sys.argv[3] if len(sys.argv) > 3 else 'n200'
blocks = {}
for l in open(f'{src}/{name}.blocks.txt'):
    m = re.match(r'(sb\d+)\s+hardrectilinear\s+4\s+\(0, 0\) \(0, (\d+)\) \((\d+), \d+\) \(\d+, 0\)', l)
    if m: blocks[m.group(1)] = (int(m.group(3)), int(m.group(2)))
pl = {}
for l in open(f'{src}/{name}.pl'):
    p = l.split()
    if len(p) == 3 and p[0] in blocks: pl[p[0]] = (int(p[1]), int(p[2]))
names = list(blocks)
idx = {n: i for i, n in enumerate(names)}
nets, cur = [], None
for l in open(f'{src}/{name}.nets.txt'):
    if l.startswith('NetDegree'):
        if cur is not None: nets.append(cur)
        cur = []
    elif cur is not None and l.strip() and not l.startswith('#'):
        t = l.split()[0]
        if t in idx: cur.append(idx[t])
if cur is not None: nets.append(cur)
nets = [sorted(set(n)) for n in nets if len(set(n)) >= 2]
W = max(pl[n][0] + blocks[n][0] for n in names)
H = max(pl[n][1] + blocks[n][1] for n in names)
area = sum(w * h for w, h in blocks.values())
data = {
    'name': f'GSRC {name}', 'W': W, 'H': H, 'utilization': round(area / (W * H), 4),
    'blocks': [{'w': blocks[n][0], 'h': blocks[n][1], 'x': pl[n][0], 'y': pl[n][1]} for n in names],
    'nets': nets,
}
json.dump(data, open(out, 'w'), separators=(',', ':'))
print(len(names), 'blocks', len(nets), 'nets', W, H, data['utilization'])
