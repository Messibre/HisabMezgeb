"""Makes the small Ge'ez font of the landing page (about 32 KB instead of 198 KB).

It keeps the letters used in am.json, ti.json and the month names, in the weights 400 to 700.
Run it again after adding text with new letters:

    pip install fonttools brotli
    python3 scripts/subset-landing-font.py

Forgetting is safe: a letter missing here is drawn with the full font, which the
browser then downloads as well.
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SOURCE = (
    ROOT / "node_modules/@fontsource-variable/noto-sans-ethiopic/files"
    / "noto-sans-ethiopic-ethiopic-wght-normal.woff2"
)
TARGET = ROOT / "src/site/fonts/landing-ethiopic.woff2"

TEXTS = ("src/locales/am.json", "src/locales/ti.json", "src/lib/calendar/index.ts")

text = "".join((ROOT / file).read_text("utf8") for file in TEXTS)
letters = {ord(ch) for ch in text if 0x1200 <= ord(ch) <= 0x139F}

font = instancer.instantiateVariableFont(TTFont(SOURCE), {"wght": (400, 700)})
options = subset.Options()
options.layout_features = ["*"]
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=letters)
subsetter.subset(font)
font.flavor = "woff2"
font.save(TARGET)
print(f"{TARGET.name}: {len(letters)} letters, {TARGET.stat().st_size / 1024:.0f} KB")
