"""Align a 950px Survey of India PDF render with the highway schematic."""

import sys

import numpy as np
from PIL import Image


# Corresponding landmarks in the PDF render and schematic, in pixels.
anchors = [
    ((207, 186), (252, 98)),    # Srinagar
    ((232, 315), (301, 286)),   # Delhi
    ((203, 347), (269, 348)),   # Jaipur
    ((157, 438), (172, 486)),   # Ahmedabad
    ((106, 455), (67, 505)),    # Porbandar
    ((140, 533), (160, 615)),   # Mumbai
    ((153, 543), (187, 622)),   # Pune
    ((244, 564), (338, 685)),   # Hyderabad
    ((306, 591), (409, 726)),   # Vijayawada
    ((231, 659), (291, 824)),   # Bengaluru
    ((290, 661), (384, 823)),   # Chennai
    ((184, 724), (254, 936)),   # Kochi
    ((225, 769), (284, 987)),   # Kanyakumari
    ((330, 487), (365, 546)),   # Nagpur region (see coordinates below)
    ((453, 450), (649, 506)),   # Kolkata
    ((489, 368), (756, 373)),   # Guwahati
    ((500, 397), (775, 426)),   # Silchar
    ((603, 311), (917, 310)),   # Eastern outline
    ((564, 661), (818, 855)),   # Andaman islands
]
anchors[13] = ((267, 483), (365, 546))


def kernel(a, b):
    squared = ((a[:, None] - b[None, :]) ** 2).sum(axis=2)
    return squared * np.log(np.maximum(squared, 1e-12))


source, target = np.array(anchors, dtype=float).transpose(1, 0, 2)
target /= 1000
affine = np.column_stack((np.ones(len(target)), target))
system = np.block([
    [kernel(target, target), affine],
    [affine.T, np.zeros((3, 3))],
])
weights = np.linalg.solve(system, np.vstack((source, np.zeros((3, 2)))))

image = np.asarray(Image.open(sys.argv[1]).convert("L"))
alpha = np.zeros_like(image)
alpha[122:800, 43:631] = np.clip(
    (155 - image[122:800, 43:631].astype(float)) / 155 * 210, 0, 210
)
layer = Image.new("RGBA", (937, 1024), (36, 48, 63, 0))
output = np.zeros((1024, 937), np.uint8)
for top in range(0, 1024, 32):
    y, x = np.mgrid[top:top + 32, :937]
    points = np.column_stack((x.ravel(), y.ravel())) / 1000
    coords = np.round(np.column_stack((
        kernel(points, target), np.ones(len(points)), points,
    )) @ weights).astype(int)
    sx, sy = coords.T
    valid = (sx >= 0) & (sx < image.shape[1]) & (sy >= 0) & (sy < image.shape[0])
    output[top:top + 32].flat[valid] = alpha[sy[valid], sx[valid]]
layer.putalpha(Image.fromarray(output))
layer.save(sys.argv[2])
