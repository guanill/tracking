"""
Generate GymTracker PNG icons using only Python stdlib (no Pillow needed).
Run once: python create-icons.py
Creates icons/icon-192.png and icons/icon-512.png
"""
import os, struct, zlib, math

os.makedirs('icons', exist_ok=True)

# ── colours ────────────────────────────────────────────────────────────────
BG    = (10, 10, 26)       # #0a0a1a  app dark background
ACC   = (139, 92, 246)     # #8b5cf6  purple accent
LIGHT = (196, 165, 255)    # lighter purple highlight
WHITE = (255, 255, 255)

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i]-a[i])*t) for i in range(3))

# ── raw PNG builder ─────────────────────────────────────────────────────────
def png_chunk(tag, data):
    c = struct.pack('>I', len(data)) + tag + data
    return c + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

def make_png(pixels, w, h):
    """pixels: flat list of (r,g,b) tuples, row-major."""
    raw = b''
    for row in range(h):
        raw += b'\x00'  # filter = None
        for col in range(w):
            r, g, b = pixels[row * w + col]
            raw += bytes([r, g, b])
    sig  = b'\x89PNG\r\n\x1a\n'
    ihdr = png_chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
    idat = png_chunk(b'IDAT', zlib.compress(raw, 9))
    iend = png_chunk(b'IEND', b'')
    return sig + ihdr + idat + iend

# ── draw an icon ─────────────────────────────────────────────────────────────
def draw_icon(size):
    pixels = []
    cx = cy = size / 2
    r  = size / 2

    # dumbbell geometry (in normalised -1..1 space, then scaled)
    bar_half_len = 0.42    # half-length of the horizontal bar
    bar_half_h   = 0.08    # bar height
    plate_half_w = 0.13    # plate width
    plate_half_h = 0.28    # plate height

    def in_bar(nx, ny):
        return abs(nx) <= bar_half_len and abs(ny) <= bar_half_h

    def in_plate(nx, ny):
        return abs(ny) <= plate_half_h and (
            (bar_half_len - plate_half_w <= nx <= bar_half_len + plate_half_w) or
            (-bar_half_len - plate_half_w <= nx <= -bar_half_len + plate_half_w)
        )

    def in_dumbbell(nx, ny):
        return in_bar(nx, ny) or in_plate(nx, ny)

    for row in range(size):
        for col in range(size):
            nx = (col - cx) / r   # -1 .. 1
            ny = (row - cy) / r

            dist    = math.sqrt(nx*nx + ny*ny)
            in_circ = dist <= 0.91

            if in_circ and in_dumbbell(nx, ny):
                # Slight highlight based on position
                t = max(0.0, min(1.0, 0.5 - ny * 0.6))
                pixels.append(lerp(ACC, LIGHT, t * 0.6))
            elif in_circ:
                # Background circle with subtle gradient (lighter at top)
                t = max(0.0, min(1.0, 0.5 - ny * 0.4))
                pixels.append(lerp(BG, (30, 20, 60), t))
            else:
                pixels.append(BG)

    return pixels

for size, name in [(192, 'icons/icon-192.png'), (512, 'icons/icon-512.png')]:
    pix = draw_icon(size)
    with open(name, 'wb') as f:
        f.write(make_png(pix, size, size))
    print(f'Created {name}  ({size}x{size})')

print('\nDone! Icons are ready in the icons/ folder.')
