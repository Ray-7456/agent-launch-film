import unittest

from scripts.check_story import check


class StoryTests(unittest.TestCase):
    def plan(self):
        return dict(audience="product", anchors=["B17"], scenes=[
            dict(end=2, role="source", visible="B17"),
            dict(end=4, role="action", visible="换仓"),
            dict(end=7, role="result", visible="B17 已更新")])

    def test_ok(self):
        self.assertFalse(check(self.plan())["review"])

    def test_unmatched(self):
        p = self.plan()
        p["scenes"][-1]["visible"] = "B18"
        self.assertIn("B17", check(p)["review"][0])

    def test_sample(self):
        p = self.plan()
        p["scenes"][1]["visible"] = "谁做什么"
        self.assertIn("模板", check(p)["review"][0])

    def test_pitch(self):
        p = dict(audience="pitch", scenes=[dict(end=10, role="pitch", visible="市场")])
        self.assertFalse(check(p)["review"])
        p.update(audience="product", anchors=["A"])
        self.assertGreaterEqual(len(check(p)["review"]), 2)

    def test_bad_time(self):
        for t in (1, float("nan"), "4", True):
            p = self.plan()
            p["scenes"][1]["end"] = t
            with self.assertRaises(ValueError):
                check(p)
