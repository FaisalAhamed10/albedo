"""PNG renders -> responsive WebP. usage: python scripts/images.py RENDER_DIR"""
import sys, os, glob
from PIL import Image
import numpy as np
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'public', 'img')
os.makedirs(OUT, exist_ok=True)
WIDTHS = dict(still=[480, 800, 1200], detail=[480, 800, 1200], dark=[960, 1920], ing=[480, 800, 1200])
def save(im, name, q=78): im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6)
for f in sorted(glob.glob(SRC + '/*.png')):
    n = os.path.basename(f)[:-4]; k = n.split('-')[0]
    if k in WIDTHS:
        im = Image.open(f).convert('RGB')
        for w in WIDTHS[k]: save(im.resize((w, round(im.height * w / im.width)), Image.LANCZOS), f'{n}-{w}', 80 if k == 'dark' else 76)
# hero light passes, plus a composite poster that uses the shader's resting weights and tone curve
if os.path.exists(SRC + '/hero-a.png'):
    W = dict(a=1, b=.8, c=.8, d=1, e=.8); tot = 0
    for k, w in W.items():
        im = Image.open(f'{SRC}/hero-{k}.png').convert('RGB'); crop = im.crop((600, 0, 1800, 1080))
        save(im, f'hero-{k}', 84); save(crop, f'hero-{k}-m', 80)
        tot = tot + (np.asarray(im) / 255.) ** 2.2 * w
    p = Image.fromarray(((1 - np.exp(-tot * 1.5)) ** (1 / 2.2) * 255).astype('uint8'))
    save(p, 'hero-poster-d', 80); save(p.crop((600, 0, 1800, 1080)), 'hero-poster-m', 76)
    p.crop((171, 0, 2229, 1080)).resize((1200, 630), Image.LANCZOS).save(os.path.join(OUT, 'og.jpg'), quality=84)
print(len(os.listdir(OUT)), 'files', sum(os.path.getsize(os.path.join(OUT, x)) for x in os.listdir(OUT)) // 1024, 'KB')
