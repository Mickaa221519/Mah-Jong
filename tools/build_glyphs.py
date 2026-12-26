"""Extrait les caractères des tuiles (LXGW WenKai TC, licence OFL) en tracés SVG -> js/glyphs.js
Usage : python3 -I tools/build_glyphs.py <dossier files/ du paquet npm @fontsource/lxgw-wenkai-tc>"""
import sys, glob, json, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
need = set("一二三四五六七八九萬東南西北中發梅蘭菊竹")
out = {}
for f in sorted(glob.glob(sys.argv[1] + "/*-700-normal.woff2")):
    font = TTFont(f); cmap = font.getBestCmap(); gs = font.getGlyphSet()
    for ch in need - set(out):
        if ord(ch) in cmap:
            g = gs[cmap[ord(ch)]]; b = BoundsPen(gs); g.draw(b)
            cx, cy = (b.bounds[0]+b.bounds[2])/2, (b.bounds[1]+b.bounds[3])/2
            s = 100/font["head"].unitsPerEm
            p = SVGPathPen(gs, ntos=lambda v: format(round(v, 1), "g"))
            g.draw(TransformPen(p, (s, 0, 0, -s, -cx*s, cy*s)))   # centré sur 0,0 ; corps = 100
            out[ch] = p.getCommands()
assert not need - set(out), need - set(out)
dst = pathlib.Path(__file__).resolve().parent.parent / "js/glyphs.js"
dst.write_text("// Généré par tools/build_glyphs.py (LXGW WenKai TC, SIL OFL 1.1)\nexport const GLYPHS = " + json.dumps(out, ensure_ascii=False, indent=1, sort_keys=True) + ";\n")
print(len(out), dst.stat().st_size)
