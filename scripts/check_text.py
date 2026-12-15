"""Fails if any tracked text file has an em or en dash, or something that looks like a real API key."""
import re
import subprocess
import sys

files = subprocess.run(["git", "ls-files"], capture_output=True, text=True, check=True).stdout.split()
bad = []
for f in files:
    try:
        text = open(f, encoding="utf-8").read()
    except (UnicodeDecodeError, IsADirectoryError):
        continue
    for n, line in enumerate(text.splitlines(), 1):
        if chr(0x2014) in line or chr(0x2013) in line:
            bad.append("%s:%d dash" % (f, n))
        if re.search(r"\bcm_[A-Za-z0-9]{32}\b", line):
            bad.append("%s:%d looks like an API key" % (f, n))
if bad:
    sys.exit("\n".join(bad))
print("text ok: %d files" % len(files))
