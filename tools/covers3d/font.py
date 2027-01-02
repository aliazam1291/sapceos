"""The site's own typeface, semi-bold, as outlines for 3D letters: src/components/covers/geist.json."""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.basePen import BasePen

f = instantiateVariableFont(TTFont("node_modules/next/dist/next-devtools/server/font/geist-latin.woff2"), {"wght": 640})
glyphs, cmap = f.getGlyphSet(), f.getBestCmap()


class Pen(BasePen):
    def __init__(self, g):
        super().__init__(g)
        self.o = []

    def _moveTo(self, p): self.o += ["m", *p]
    def _lineTo(self, p): self.o += ["l", *p]
    def _qCurveToOne(self, c, p): self.o += ["q", *p, *c]
    def _curveToOne(self, a, b, p): self.o += ["b", *p, *a, *b]


out = {}
for c in "0123456789.+%×#/?{}[]<>-—–:,&'’“”\" " + "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz":
    if ord(c) in cmap:
        g = glyphs[cmap[ord(c)]]
        pen = Pen(glyphs)
        g.draw(pen)
        out[c] = {"ha": round(g.width), "o": " ".join(str(x if isinstance(x, str) else round(x)) for x in pen.o)}
h = f["hhea"]
json.dump({"glyphs": out, "familyName": "Geist", "ascender": h.ascent, "descender": h.descent, "underlinePosition": -100, "underlineThickness": 50, "boundingBox": {"yMin": -250, "xMin": 0, "yMax": 950, "xMax": 1000}, "resolution": f["head"].unitsPerEm, "original_font_information": {}}, open("src/components/covers/geist.json", "w"))
print(len(out))
