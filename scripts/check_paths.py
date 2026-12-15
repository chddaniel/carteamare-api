"""Checks that every JSON field the no-code examples read (n8n, Power Query, Make/Zapier notes)
exists in a live /companies answer. Usage: python3 check_paths.py company.json"""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
doc = json.load(open(sys.argv[1]))


def has(path):
    node = doc
    for part in path.split("."):
        if not isinstance(node, dict) or part not in node:
            return False
        node = node[part]
    return True


paths = set()
n8n = (root / "examples/n8n/carteamare-cui-check.json").read_text()
paths |= set(re.findall(r"\$json\.(data(?:\.[a-z_]+)+)", n8n))
pq = (root / "examples/excel-power-query/CarteaMare.pq").read_text()
for chain in re.findall(r"\bf((?:\[[a-z_]+\])+)", pq):
    paths.add("data." + ".".join(re.findall(r"\[([a-z_]+)\]", chain)))
for chain in re.findall(r"\blf\[([a-z_]+)\]", pq):
    paths.add("data.latest_financials." + chain)
mz = (root / "examples/make-zapier/README.md").read_text()
paths |= set(re.findall(r"`(data(?:\.[a-z_]+)+)`", mz))

missing = sorted(p for p in paths if not has(p))
print("checked %d field paths" % len(paths))
if missing:
    sys.exit("missing in live answer: " + ", ".join(missing))
