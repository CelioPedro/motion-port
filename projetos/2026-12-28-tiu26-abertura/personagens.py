# Separa homem, mulher e gatos do vídeo de abertura do site, um quadro por estilo de desenho, com o fundo rosa de fora transparente.
# Uso: python personagens.py <caminho do Hero_tiu_mp4.mp4>  → telas/<quem>-<quadro>.png (ampliado 2x) e telas/personagens.json
import json, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
QUADROS = {"cor": 56, "chama": 68, "lapis": 88, "traco": 24, "papel": 140, "papel2": 124}
medidas = {}
for nome, n in QUADROS.items():
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"select=eq(n\\,{n}),scale=2560:1440:flags=lanczos", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(1440, 2560, 3).astype(float); d = np.abs(a - (250, 228, 224)).max(2)
    fundo = d < 9; rot, _ = nd.label(fundo); fora = rot == rot[5, 5]                       # só o rosa ligado à borda some
    # na beirada, desfaz a mistura do traço com o rosa: sobre a fita laranja não sobra contorno claro
    perto = nd.binary_dilation(fora, iterations=4) & ~fora; forte = nd.maximum_filter(d, 9); alfa = np.where(fora, 0, np.where(perto, np.clip(d / np.maximum(forte, 1) * 1.15, 0, 1), 1.0))
    alfa3 = np.maximum(alfa, .05)[..., None]; a = np.where(perto[..., None], np.clip((a - (1 - alfa3) * np.array([250, 228, 224])) / alfa3, 0, 255), a)
    grupo, k = nd.label(nd.binary_dilation(~fora, iterations=9)); caixas = nd.find_objects(grupo)
    itens = [(b[1].start, i + 1, b) for i, b in enumerate(caixas) if (grupo[b] == i + 1).sum() > 6000]
    itens.sort(); print(nome, [(b[1].start, b[1].stop, b[0].start, b[0].stop) for _, _, b in itens])
    rgba = np.dstack([a, alfa * 255]).astype("uint8")
    for quem, (_, g, b) in zip(["laranja", "homem", "mulher", "preto"], itens):
        y0, y1, x0, x1 = max(0, b[0].start - 4), b[0].stop + 4, max(0, b[1].start - 4), b[1].stop + 4; c = rgba[y0:y1, x0:x1].copy(); c[..., 3][~nd.binary_dilation(grupo[y0:y1, x0:x1] == g, iterations=3)] = 0
        pe = np.where(c[..., 3].max(1) > 60)[0].max(); Image.fromarray(c).save(f"telas/{quem}-{nome}.png"); medidas[f"{quem}-{nome}"] = {"w": c.shape[1], "h": c.shape[0], "pe": int(pe)}
json.dump(medidas, open("telas/personagens.json", "w"), indent=1)
