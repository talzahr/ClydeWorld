"""Offline structural checks. Run with python tests/check_world.py."""
from pathlib import Path
import json
import math
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "data/geography/downtown.json").read_text(encoding="utf-8"))
BUILDINGS = DATA["buildings"]


def building(parcel):
    return next(b for b in BUILDINGS if b["parcelId"] == str(parcel))


def extent(parcel, axis, op):
    return op(p[axis] for p in building(parcel)["footprint"])


class Geography(unittest.TestCase):
    def test_footprints(self):
        self.assertEqual(len(BUILDINGS), len({b["id"] for b in BUILDINGS}))
        for b in BUILDINGS:
            points = b["footprint"]
            self.assertEqual(len(points), 4)
            area2 = sum(a[0]*v[1] - v[0]*a[1] for a,v in zip(points, points[1:]+points[:1]))
            self.assertGreater(area2, 0, b["id"])
            self.assertGreater(b["height"], 0)
            self.assertIn(b.get("frontEdge", 0), range(4))

    def test_alleys(self):
        for north, south in [(12221, 12222), (12214, 12213)]:
            gap = extent(south, 1, min) - extent(north, 1, max)
            self.assertTrue(4 <= gap <= 5.5, (north, south, gap))

    def test_oak_frontages(self):
        self.assertLess(extent(12225, 0, max), extent(12224, 0, min))
        self.assertAlmostEqual(extent(12224, 0, max), -13.08)
        for parcel in [12218, 12219, 12220, 12221, 12222, 12223, 12224]:
            self.assertEqual(building(parcel)["frontEdge"], 1)
        for parcel in [12211, 12212, 12213, 12214, 12215, 12217]:
            self.assertEqual(building(parcel)["frontEdge"], 3)

    def test_mural_bounds(self):
        front, rear = [b for b in BUILDINGS if b["parcelId"] == "12218"]
        self.assertGreater(front["height"], 2 * rear["height"])
        self.assertEqual(front["footprint"][0], rear["footprint"][1])
        self.assertEqual(front["footprint"][3], rear["footprint"][2])
        self.assertLess(extent(12232, 0, max), extent(12230, 0, min))
        self.assertLess(extent(12230, 0, max), extent("studio", 0, min))
        for art in ["bulldog", "pecan", "train"]:
            path = ROOT / "assets/textures" / (art + "-mural.webp")
            self.assertEqual(path.read_bytes()[8:12], b"WEBP")

    def test_streets(self):
        for r in DATA["roads"]:
            self.assertEqual(len(r["points"]), 2)
            self.assertGreater(math.dist(*r["points"]), r["width"])
        self.assertGreater(math.dist(*DATA["railroad"]), 500)

    def test_local_modules(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        imports = json.loads(re.search(r'<script type="importmap">(.*?)</script>',html,re.S)[1])["imports"]
        for module in (ROOT / "src").rglob("*.js"):
            for name in re.findall(r"""from\s*['"]([^'"]+)['"]""", module.read_text(encoding="utf-8")):
                file = module.parent/name if name.startswith(".") else ROOT/imports[name]
                self.assertTrue(file.is_file(), str(file))


if __name__ == "__main__":
    unittest.main()
