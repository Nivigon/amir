"""Gedeelde hulpjes voor de Krijgsheer-skin (key, op magenta, uitlijnen)."""
import numpy as np
from PIL import Image

MAG = np.array([255, 0, 255])


def key(rgb):
    """Magenta eruit op verhouding (min(R,B)-G)/max, met despill. In: HxWx3 uint8. Uit: HxWx4 uint8."""
    a = rgb[..., :3].astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (np.minimum(r, b) - g) / np.maximum(np.maximum(r, b), 1)
    al = np.clip((0.80 - m) / 0.30, 0, 1)
    al[(np.minimum(r, b) - g) < 25] = 1
    ex = np.clip(np.minimum(r, b) - g, 0, None) * (1 - al)
    out = np.stack([r - ex, g, b - ex], -1)
    return np.dstack([np.clip(out, 0, 255), al * 255]).astype('uint8')


def op_magenta(rgba):
    a = rgba[..., 3:4].astype(float) / 255
    return (rgba[..., :3] * a + MAG * (1 - a)).astype('uint8')


def laad(p):
    return np.array(Image.open(p).convert('RGBA'))


def iou(a, b):
    a = a > 0; b = b > 0
    return (a & b).sum() / max((a | b).sum(), 1)
