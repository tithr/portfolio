"""gera as versões menores dos prints (-480 e -640; no iPad, -800), que o navegador escolhe pelo tamanho da tela.
Uso: python3 tools/imagens.py   (precisa do Pillow; rode ao trocar um print de img/nevy/)"""
import glob, os, re
from PIL import Image
pasta = os.path.join(os.path.dirname(__file__), '..', 'img', 'nevy')
for f in sorted(glob.glob(os.path.join(pasta, '*.webp'))):
    if re.search(r'-(480|640|800)\.webp$', f): continue
    im = Image.open(f).convert('RGB')
    for w in ([480, 640] if im.width == 804 else [800] if im.width == 1200 else []):
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f[:-5] + f'-{w}.webp', quality=84, method=6)
