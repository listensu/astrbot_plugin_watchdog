#!/usr/bin/env python3
"""Extract the release body for a vX.Y.Z tag from CHANGELOG.md."""

import re
import sys
from pathlib import Path

tag = sys.argv[1] if len(sys.argv) == 2 else ""
if not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
    raise SystemExit("expected tag like v1.7.0")
lines = Path("CHANGELOG.md").read_text(encoding="utf-8").splitlines()
start = next(
    (i for i, line in enumerate(lines) if line.startswith("## " + tag + " ")), None
)
if start is None:
    raise SystemExit(f"no changelog section for {tag}")
end = next(
    (i for i in range(start + 1, len(lines)) if lines[i].startswith("## ")), len(lines)
)
print("\n".join(lines[start:end]).strip())
