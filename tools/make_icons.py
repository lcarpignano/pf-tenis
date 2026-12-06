"""Genera los íconos PNG de la app sin dependencias externas (zlib + struct).
Uso: python3 tools/make_icons.py icons"""
import math, struct, sys, zlib, os

BG_TOP = (0x1a, 0x22, 0x1c)
BG_BOT = (0x0a, 0x0d, 0x0b)
BALL = (0xd6, 0xf2, 0x3d)
SEAM = (0x0a, 0x0d, 0x0b)
IRON = (0xe9, 0xee, 0xe6)

BALL_C, BALL_R = (0.5, 0.33), 0.125
SEAM_OFF, SEAM_R, SEAM_W = 0.17, 0.125, 0.022

def rrect(x, y, x0, y0, x1, y1, r):
    """True si (x, y) cae dentro del rectángulo redondeado."""
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return math.hypot(x - cx, y - cy) <= r and x0 <= x <= x1 and y0 <= y <= y1

# Mancuerna: barra + dos discos por lado.
PARTS = [
    (0.20, 0.605, 0.80, 0.645, 0.02),  # barra
    (0.255, 0.48, 0.335, 0.77, 0.025),  # disco interior izq
    (0.665, 0.48, 0.745, 0.77, 0.025),  # disco interior der
    (0.185, 0.53, 0.25, 0.72, 0.02),  # disco exterior izq
    (0.75, 0.53, 0.815, 0.72, 0.02),  # disco exterior der
]

def color_at(x, y):
    c = tuple(BG_TOP[i] * (1 - y) + BG_BOT[i] * y for i in range(3))
    for p in PARTS:
        if rrect(x, y, *p):
            shade = 1 - 0.22 * max(0.0, (y - 0.55) / 0.25)
            c = tuple(v * shade for v in IRON)
    bx, by = BALL_C
    d = math.hypot(x - bx, y - by)
    if d <= BALL_R:
        c = BALL
        for sx in (bx - SEAM_OFF, bx + SEAM_OFF):
            if abs(math.hypot(x - sx, y - by) - SEAM_R) < SEAM_W / 2:
                c = SEAM
        shade = max(0.0, ((x - bx) * 0.6 + (y - by) * 0.8) / BALL_R)
        c = tuple(v * (1 - 0.18 * shade ** 2) for v in c)
    return c

def render(size, ss=3):
    rows = bytearray()
    for py in range(size):
        rows.append(0)
        for px in range(size):
            acc = [0.0, 0.0, 0.0]
            for sy in range(ss):
                for sx in range(ss):
                    c = color_at((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size)
                    acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]
            n = ss * ss
            rows += bytes(int(round(v / n)) for v in acc)
    return bytes(rows)

def write_png(path, size):
    raw = render(size)
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)
    print('ok', path)

out = sys.argv[1]
for name, size in (('icon-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180)):
    write_png(os.path.join(out, name), size)
