import json
from pathlib import Path
import subprocess
import sys
import unittest
from tempfile import TemporaryDirectory

from scripts.check_story import check
from scripts.preflight import inspect

ROOT = Path(__file__).resolve().parents[1]


def brief(kind="portrait"):
    return dict(version=2, kind=kind, subject="Potter", goal="Show the craft",
                audience="Visitors", mustCover=["Glaze"], scenes=[
                    dict(end=4, visible="Vase", motion="Hold", visual="photo",
                         media="vase.jpg", source="Artist", covers=["Glaze"])])


class GeneralTests(unittest.TestCase):
    def test_screen_not_implied(self):
        self.assertEqual(inspect(["screenshot"])["plan"]["visual"], "code_only")

    def test_no_interaction_required(self):
        for kind in ["portrait", "physical", "brand", "place", "event", "education",
                     "abstract", "software", "custom"]:
            with self.subTest(kind=kind):
                self.assertEqual(check(brief(kind))["review"], [])

    def test_pitch_coverage(self):
        p = brief("pitch")
        p["mustCover"].extend(["Market", "Raise"])
        self.assertEqual(len(check(p)["review"]), 2)
        p["scenes"].append(dict(end=8, visual="chart", visible="Market",
                                motion="Grow", covers=["Market"], source="p.5",
                                chart=[dict(label="2025", value=25)], unit="M"))
        self.assertEqual(len(check(p)["review"]), 1)
        p["scenes"].append(dict(end=10, visual="type", visible="Raise",
                                motion="Hold", copy="Seed round", covers=["Raise"]))
        self.assertFalse(check(p)["review"])

    def test_ui_bias(self):
        p = brief("software")
        p["scenes"][0]["visual"] = "ui"
        self.assertTrue(check(p)["review"])
        p["scenes"][0]["uiReason"] = "Check calendar confirmation"
        self.assertFalse(check(p)["review"])
        p["kind"] = "portrait"
        self.assertTrue(check(p)["review"])

    def test_media_and_timing(self):
        for changes in [dict(media="../x.jpg"), dict(media="https://site/x"),
                        dict(end=.001), dict(end=False), dict(visual="graph"),
                        dict(source=""), dict(visual="type",copy="Hello")]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                p = brief()
                p["scenes"][0].update(changes)
                check(p)

    def test_examples(self):
        for filename in ("starter/src/story.json", "plans/ceramics.json"):
            self.assertFalse(check(json.loads((ROOT/"assets"/filename).read_text(encoding="utf8")))["review"])

    def test_project_modes(self):
        with TemporaryDirectory(dir=ROOT.parent) as tmp:
            for mode, args in [("default", []), ("classic", ["--dialogue"]),
                               ("custom", ["--plan", ROOT/"assets/plans/ceramics.json"])]:
                dest = Path(tmp)/mode
                subprocess.run([sys.executable, ROOT/"scripts/create.py", dest, *args],
                               check=True, capture_output=True)
                data = json.loads((dest/"src/story.json").read_text(encoding="utf8"))
                if mode == "classic":
                    self.assertIn("languages", data)
                else:
                    self.assertNotIn("languages", data)
                    self.assertEqual(data["kind"], "physical" if args else "abstract")
