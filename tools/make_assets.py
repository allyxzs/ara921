#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): a planta de urbanismo
com a rota Porto -> Universidade da demo (12,6 km, 15,7 min) e um ponto
percorrendo o traçado. Dados fictícios de exemplo, rotulados na cena."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
W, H = 820, 460
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF_R = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"


def fonte(tam, negrito=True):
    return ImageFont.truetype(SERIF if negrito else SERIF_R, tam)


# nós da planta (mesmas coordenadas relativas de src/cidade.ts)
NOS = {
    "Centro": (50, 52), "Estação": (34, 68), "Mercado": (63, 66),
    "Porto": (18, 84), "Jardim": (30, 30), "Universidade": (68, 26),
    "Parque": (84, 48), "Alto": (50, 12),
}
VIAS = [("Centro", "Estação"), ("Centro", "Mercado"), ("Centro", "Jardim"),
        ("Centro", "Universidade"), ("Centro", "Parque"), ("Centro", "Alto"),
        ("Estação", "Porto"), ("Estação", "Jardim"), ("Mercado", "Parque"),
        ("Mercado", "Universidade"), ("Jardim", "Alto"),
        ("Universidade", "Alto"), ("Universidade", "Parque"), ("Porto", "Jardim")]
ROTA = ["Porto", "Jardim", "Alto", "Universidade"]


def xy(nome):
    x, y = NOS[nome]
    return (70 + x * 6.9, 106 + y * 3.12)


def cena(quadro=0, total=12):
    img = Image.new("RGB", (W, H), (110, 81, 50))
    d = ImageDraw.Draw(img)
    for x in range(0, W, 92):  # tábuas da mesa
        d.line([(x, 0), (x, H)], fill=(96, 69, 42), width=3)
    d.rectangle([34, 26, W - 34, H - 26], fill=(242, 238, 220), outline=(74, 68, 54), width=3)
    for x in range(60, W - 40, 26):
        d.line([(x, 30), (x, H - 30)], fill=(201, 212, 192), width=1)
    for y in range(52, H - 30, 26):
        d.line([(38, y), (W - 38, y)], fill=(201, 212, 192), width=1)
    # quarteirões
    for (x, y, w, h, cor) in [(90, 150, 70, 44, (185, 200, 168)), (300, 140, 84, 40, (216, 207, 174)),
                              (560, 300, 90, 52, (185, 200, 168)), (180, 330, 76, 46, (216, 207, 174)),
                              (620, 150, 80, 44, (185, 200, 168))]:
        d.rectangle([x, y, x + w, y + h], fill=cor, outline=(139, 146, 124), width=2)
    d.text((58, 44), "ARA 921 · Cidades Inteligentes", font=fonte(27), fill=(43, 51, 36))
    d.text((58, 80), "planta de urbanismo local — cidade fictícia de exemplo",
           font=fonte(16, False), fill=(92, 102, 80))
    d.rectangle([W - 226, 44, W - 50, 76], outline=(138, 59, 46), width=2)
    d.text((W - 214, 52), "EXEMPLO FICTÍCIO", font=fonte(13), fill=(138, 59, 46))
    for a, b in VIAS:
        d.line([xy(a), xy(b)], fill=(87, 80, 62), width=5)
    # rota tracejada
    pontos = [xy(n) for n in ROTA]
    for (x1, y1), (x2, y2) in zip(pontos, pontos[1:]):
        passos = int(math.hypot(x2 - x1, y2 - y1) // 13)
        for i in range(passos + 1):
            t = i / max(passos, 1)
            cx, cy = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
            d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=(177, 58, 42))
    # ponto animado percorrendo a rota
    trechos = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pontos, pontos[1:])]
    alvo = sum(trechos) * (quadro / max(total - 1, 1))
    for (a, b), comp in zip(zip(pontos, pontos[1:]), trechos):
        if alvo <= comp:
            t = alvo / comp if comp else 0
            cx, cy = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            break
        alvo -= comp
    else:
        cx, cy = pontos[-1]
    d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=(177, 58, 42), outline=(255, 253, 242), width=3)
    # semáforos
    for i, (a, b) in enumerate(VIAS[::3]):
        mx, my = (xy(a)[0] + xy(b)[0]) / 2, (xy(a)[1] + xy(b)[1]) / 2
        d.rounded_rectangle([mx - 6, my - 15, mx + 6, my + 15], radius=3, fill=(46, 42, 34))
        acesa = (quadro + i) % 3
        for j, cor in enumerate([(214, 69, 51), (232, 185, 60), (63, 158, 77)]):
            c = cor if j == acesa else tuple(v // 3 for v in cor)
            d.ellipse([mx - 3.5, my - 11 + j * 8, mx + 3.5, my - 4 + j * 8], fill=c)
    for nome in NOS:
        x, y = xy(nome)
        d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(247, 242, 221), outline=(60, 74, 52), width=3)
        d.text((x, y + 14), nome, font=fonte(14), fill=(43, 51, 36), anchor="ma")
    d.text((58, H - 62), "Porto → Jardim → Alto → Universidade · 12,6 km · 15,7 min · 2 semáforos",
           font=fonte(15), fill=(138, 59, 46))
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    quadros = [cena(i) for i in range(12)]
    quadros[5].save(os.path.join(RAIZ, "assets", "print.png"))
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=180, loop=0)
    print("assets/print.png e assets/demo.gif gerados (820x460)")


if __name__ == "__main__":
    main()
