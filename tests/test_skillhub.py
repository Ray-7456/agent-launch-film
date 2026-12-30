"""Test the actual store archive, with no local files from the source checkout."""
import json
import shutil
import subprocess
import sys
import unittest
import wave
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


class StoreBuild(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = TemporaryDirectory(dir=ROOT.parent)
        cls.addClassCleanup(temp.cleanup)
        cls.base = Path(temp.name)
        subprocess.run([sys.executable, ROOT/"tools/preview_pack.py", cls.base, "--release"],
                       capture_output=True, check=True)
        cls.skill = cls.base/"hub/agent-launch-film"

    def test_source_package(self):
        with zipfile.ZipFile(self.base/"agent-launch-film-skillhub.zip") as archive:
            self.assertTrue(all(Path(n).suffix in {".md",".py",".yaml",".json",".js",".cjs",".jsx"}
                                for n in archive.namelist()))
        self.assertEqual((self.skill/"LICENSE.md").read_bytes(),(ROOT/"LICENSE").read_bytes())
        self.assertIn("](LICENSE.md)",(self.skill/"NOTICE.md").read_text("utf8"))
        self.assertIn("--sound-pack",(self.skill/"SKILL.md").read_text("utf8"))

    def test_unknown_pack_rejected(self):
        dest = self.base/"rejected"
        p = subprocess.run([sys.executable, self.skill/"scripts/create.py",dest,
                            "--sound-pack",self.base/"agent-launch-film-skillhub.zip"],
                           capture_output=True)
        self.assertNotEqual(p.returncode,0)
        self.assertIn(b"official standard or DSH",p.stderr)
        self.assertFalse(dest.exists())

    @unittest.skipUnless(shutil.which("node"),"Needs Node")
    def test_offline_instruments(self):
        dest = self.base/"offline"
        subprocess.run([sys.executable,self.skill/"scripts/create.py",dest,
                        "--plan",self.skill/"assets/plans/exhibit.json"],check=True,capture_output=True)
        bank = dest/"assets/sound"
        self.assertEqual(len(list((bank/"kit").glob("*.wav"))),26)
        self.assertEqual(len(list(bank.glob("*.wav"))),4)
        story = json.loads((dest/"src/story.json").read_text("utf8"))
        job = dict(plan=story,duration=story["scenes"][-1]["end"],frames=[{},{}])
        subprocess.run(["node","scripts/compose.cjs"],cwd=dest,check=True,
                       input=json.dumps(job),capture_output=True,text=True)
        with wave.open(str(dest/"composition.wav")) as music:
            self.assertEqual(music.getnchannels(),2)
            self.assertAlmostEqual(music.getnframes()/music.getframerate(),job["duration"])
            self.assertTrue(any(music.readframes(music.getnframes())))
