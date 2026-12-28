# Troca o rosa chapado do vídeo do site por branco: no modo "darken" o branco some e o casal anda sem borda. Uso: python limpar-casal.py
import glob
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
def f(p):
    a = np.array(Image.open(p).convert("RGB")).astype(int); d = np.abs(a - (250, 228, 224)).max(2); a[d <= 6] = 255; Image.fromarray(a.astype("uint8")).save(p, quality=95, subsampling=0)
with ThreadPoolExecutor(4) as e: list(e.map(f, sorted(glob.glob("telas/landing/casal/*.jpg"))))
