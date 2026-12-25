"""Cuts an open-license typeface out of paper: curves become short straight snips, and no two neighbors match.

Usage: python scripts/cut-letters.py <source.woff2> <output.woff2> <new family name>
Needs: pip install fonttools brotli
"""
import math
import random
import sys

from fontTools import subset
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SNIP = 15  # How far a straight cut may miss the curve, in font units of 1000.
SLIP = 5  # How far a corner may miss its place.
TURN_DEGREES = 2
CHARACTERS = ''.join(map(chr, range(0x20, 0x7F))) + '’‘“”–×é'


class Outline(BasePen):
    """Collects each contour as a list of points along the curve."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.contours = []

    def _moveTo(self, point):
        self.contours.append([point])

    def _lineTo(self, point):
        self.contours[-1].append(point)

    def _curveToOne(self, a, b, c):
        start = self._getCurrentPoint()
        for step in range(1, 13):
            t = step / 12
            u = 1 - t
            self.contours[-1].append(tuple(
                u**3 * p + 3 * u * u * t * q + 3 * u * t * t * r + t**3 * s
                for p, q, r, s in zip(start, a, b, c)
            ))


def simplify(points, tolerance):
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    length = math.hypot(x2 - x1, y2 - y1) or 1
    far, index = max(
        (abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / length, i) for i, (x, y) in enumerate(points[1:-1], 1)
    )
    if far < tolerance:
        return [points[0], points[-1]]
    return simplify(points[: index + 1], tolerance)[:-1] + simplify(points[index:], tolerance)


def snip(contour, scale, dice, center, turn):
    if contour[0] == contour[-1]:
        contour = contour[:-1]
    # Cut the loop at its two farthest points, because a loop has no ends to simplify between.
    far = max(range(len(contour)), key=lambda i: math.dist(contour[0], contour[i]))
    half = simplify(contour[: far + 1], SNIP * scale)[:-1] + simplify(contour[far:] + contour[:1], SNIP * scale)[:-1]
    cos, sin = math.cos(turn), math.sin(turn)
    out = []
    for x, y in half:
        x, y = x - center[0] + dice.uniform(-SLIP, SLIP) * scale, y - center[1] + dice.uniform(-SLIP, SLIP) * scale
        out.append((round(center[0] + x * cos - y * sin), round(center[1] + x * sin + y * cos)))
    return out


def main(source, target, family):
    font = TTFont(source)
    for table in font['cmap'].tables:
        # Tall figures, because a score or a step number stands next to capitals.
        table.cmap.update({code: f'{name}.lf' for code, name in table.cmap.items() if f'{name}.lf' in font.getReverseGlyphMap()})
    options = subset.Options(layout_features=['kern'], hinting=False, name_IDs=['*'], notdef_outline=True)
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=CHARACTERS)
    subsetter.subset(font)
    scale = font['head'].unitsPerEm / 1000
    glyphs, table, metrics = font.getGlyphSet(), font['glyf'], font['hmtx']
    names = [name for name in font.getGlyphOrder() if name != '.notdef']
    cut = {}
    for name in names:
        outline = Outline(glyphs)
        glyphs[name].draw(outline)
        for copy in ('', '.alt'):
            dice = random.Random(name + copy)
            width = metrics[name][0]
            turn = math.radians(dice.uniform(-TURN_DEGREES, TURN_DEGREES))
            pen = TTGlyphPen(None)
            for contour in outline.contours:
                points = snip(contour, scale, dice, (width / 2, 300 * scale), turn)
                if len(points) < 3:
                    continue
                pen.moveTo(points[0])
                for point in points[1:]:
                    pen.lineTo(point)
                pen.closePath()
            cut[name + copy] = (pen.glyph(), width)
    font.setGlyphOrder(font.getGlyphOrder() + [name + '.alt' for name in names])
    for name, (glyph, width) in cut.items():
        table[name] = glyph
        glyph.recalcBounds(table)
        metrics[name] = (width, getattr(glyph, 'xMin', 0))
    font['maxp'].numGlyphs = len(font.getGlyphOrder())
    if 'GSUB' in font:
        del font['GSUB']
    letters = [name for name in names if cut[name][0].numberOfContours]
    base, other = ' '.join(letters), ' '.join(name + '.alt' for name in letters)
    addOpenTypeFeaturesFromString(
        font, f"@base=[{base}]; @other=[{other}]; feature calt {{ sub @base @base' by @other; }} calt;", tables=['GSUB']
    )
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16):
            record.string = family.replace(' ', '') if record.nameID == 6 else family
    font.flavor = 'woff2'
    font.save(target)


main(*sys.argv[1:])
