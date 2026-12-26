"""Fabrique les icônes depuis tools/icon-source.png. Usage : python3 tools/build_icons.py (Pillow requis)"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter
root = Path(__file__).resolve().parent.parent
src = Image.open(root / "tools/icon-source.png").convert("RGB")
W, H = src.size
# Le noir autour du cadre doré, trouvé depuis les quatre coins
flood = src.copy()
for p in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]:
    ImageDraw.floodfill(flood, p, (0, 255, 0), thresh=70)
diff = ImageChops.difference(flood, Image.new("RGB", (W, H), (0, 255, 0))).convert("L")
mask = diff.point(lambda v: 255 if v else 0).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1))
box = mask.point(lambda v: 255 if v > 127 else 0).getbbox()
art = src.convert("RGBA"); art.putalpha(mask); art = art.crop(box)
print("cadre", box)

def on(color, px, scale=1):
    n = round(px * scale); a = art.resize((n, n), Image.LANCZOS)
    bg = Image.new("RGBA", (px, px), color); o = (px - n) // 2
    bg.alpha_composite(a, (o, o)); return bg

for px in (192, 512):
    on((0, 0, 0, 0), px).save(root / f"icons/icon-{px}.png", optimize=True)
# iPhone : image pleine, l'arrondi est fait par le téléphone ; coins dorés pour prolonger le cadre
on((190, 112, 28, 255), 180).convert("RGB").save(root / "icons/apple-touch-icon.png", optimize=True)
# Android : découpe parfois ronde, tout le dessin tient dans la zone sûre
on((74, 8, 8, 255), 512, .68).convert("RGB").save(root / "icons/icon-maskable.png", optimize=True)

# Décor de l'accueil : l'image sans son cadre, bords fondus
x0, y0, x1, y1 = 40, 38, 1214, 1210
scene = src.crop((x0, y0, x1, y1)); w, h = scene.size
def ramp(n, a, b):  # 0 jusqu'à a pixels du bord, plein à partir de b
    f = lambda d: max(0, min(1, (d - a) / (b - a)))
    return [round(255 * (3 * f(d) ** 2 - 2 * f(d) ** 3)) for d in (min(i, n - 1 - i) for i in range(n))]
mx = Image.new("L", (w, 1)); mx.putdata(ramp(w, 14, 66))
my = Image.new("L", (1, h)); my.putdata(ramp(h, 14, 80))
fade = ImageChops.multiply(mx.resize((w, h)), my.resize((w, h)))
# Les coins arrondis du cadre disparaissent aussi
r = 250; corner = Image.new("L", (w, h), 0)
ImageDraw.Draw(corner).rounded_rectangle((34, 34, w - 35, h - 35), r, fill=255)
fade = ImageChops.multiply(fade, corner.filter(ImageFilter.GaussianBlur(16)))
scene.putalpha(fade)
scene.resize((900, round(900 * h / w)), Image.LANCZOS).save(root / "img/accueil.webp", quality=84, method=6)

# Aperçu du lien partagé (messages, réseaux)
glow = src.crop((60, 480, 1190, 800)).resize((1200, 630)).filter(ImageFilter.GaussianBlur(60))
glow = Image.blend(glow, Image.new("RGB", (1200, 630), (74, 8, 8)), .65).convert("RGBA")
a = art.resize((590, 590), Image.LANCZOS); glow.alpha_composite(a, (305, 20))
glow.convert("RGB").save(root / "img/partage.jpg", quality=86)
