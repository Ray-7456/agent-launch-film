from pathlib import Path
from tempfile import TemporaryDirectory
import json
import subprocess
import sys
import unittest

from scripts import mix

ROOT=Path(__file__).resolve().parents[1]


class ScoreSelection(unittest.TestCase):
    def project(self, kind, seconds, *args, preset=None):
        with TemporaryDirectory(dir=ROOT.parent) as folder:
            temp=Path(folder)
            p=dict(version=2,kind=kind,subject="subject",audience="audience",goal="goal",
                   mustCover=[],scenes=[dict(visual="type",copy="hello",motion="cut",visible="hello",end=seconds)])
            if preset:
                p["cues"]=preset
            story=temp/"plan.json"
            story.write_text(json.dumps(p))
            dest=temp/"film"
            if not args and not preset:
                args=("--music","library")
            proc=subprocess.run([sys.executable,ROOT/"scripts/create.py",dest,"--plan",story,*args],capture_output=True)
            if proc.returncode:
                self.assertFalse(dest.exists())
                raise ValueError(proc.stderr)
            cues=json.loads((dest/"src/story.json").read_text())["cues"]
            for c in cues:
                self.assertTrue((dest/"assets/sound"/mix.PRESETS[c["file"]]).is_file())
            return cues

    def test_topic(self):
        self.assertEqual(self.project("pitch",40)[0]["file"],"@city")
        self.assertEqual(self.project("event",22)[0]["file"],"@pulse")
        self.assertEqual(self.project("portrait",24)[0]["file"],"@score")

    def test_exclude(self):
        self.assertEqual(self.project("pitch",40,"--exclude-music","city")[0]["file"],"@pulse")
        with self.assertRaises(ValueError):
            self.project("pitch",40,"--music","city","--exclude-music","city")

    def test_continuity(self):
        self.assertEqual(len(self.project("portrait",72)),1)
        cues=self.project("pitch",100)
        self.assertEqual([i["at"] for i in cues],[0,90])
        self.assertNotEqual(cues[0]["file"],cues[1]["file"])

    def test_explicit(self):
        original=[dict(role="sfx",at=2,file="@turn"),dict(role="music",at=0,file="@score")]
        self.assertEqual(self.project("pitch",40,preset=original),original)
        with self.assertRaises(ValueError):
            self.project("pitch",40,"--music","city",preset=original)
