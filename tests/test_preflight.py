import json
from pathlib import Path
import os
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from scripts import preflight as pf


class PreflightTests(unittest.TestCase):
    def test_no_inferred_permissions(self):
        report = pf.inspect()
        self.assertFalse(any(report["reported_by_agent"].values()))
        self.assertEqual(report["plan"]["visual"], "code_only")
        self.assertEqual(report["plan"]["sound"], "bundled_score_and_fx")

    def test_reported_tools(self):
        plan = pf.inspect(pf.TOOLS, voice=True, ui=True)["plan"]
        self.assertEqual(plan["visual"], "capture_authorized_ui")
        self.assertTrue(plan["optional_illustrations"])
        self.assertEqual(plan["sound"], "plan_narration")

    def test_images_do_not_replace_recording(self):
        report = pf.inspect(pf.TOOLS, recording=True)
        self.assertEqual(report["plan"]["visual"], "request_recording")
        self.assertFalse(report["plan"]["optional_illustrations"])

    def test_explicit_media_only(self):
        with TemporaryDirectory(dir=Path(__file__).resolve().parents[1]) as temp:
            root = Path(temp)
            (root / "nested").mkdir()
            for f in ["logo.PNG", "music.mp3", ".personal.jpg", "nested/screen.mp4", "notes.txt"]:
                (root / f).write_bytes(b"x")
            (root / "empty.jpg").touch()
            result = pf.inspect(pf.TOOLS, [root, root / "logo.PNG"])
            self.assertEqual(result["media_candidates"], {"image": 1, "audio": 1})
            self.assertNotIn("logo.PNG", json.dumps(result))
            self.assertEqual(result["plan"]["visual"], "review_local_assets")
            self.assertEqual(result["plan"]["sound"], "review_local_audio")
            result = pf.inspect(assets=[root / "nested"], recording=True)
            self.assertEqual(result["plan"]["visual"], "verify_recording")

    def test_no_voice(self):
        self.assertEqual(pf.inspect(voice=True)["plan"]["sound"], "request_voice_or_caption_draft")

    def test_unavailable_tools(self):
        with patch.object(pf.shutil, "which", return_value=None):
            self.assertEqual(pf.inspect()["next_step"], "project_handoff")
            self.assertFalse(pf.inspect()["review_tools_present"])

    def test_bad_browser_override(self):
        with patch.dict(os.environ, {"CHROME_PATH": "missing-chrome-test"}), patch.object(
            pf.shutil, "which", return_value="available"
        ):
            self.assertEqual(pf.inspect()["next_step"], "fix_chrome_path")

    def test_missing_media(self):
        with self.assertRaises(ValueError):
            pf.inspect(assets=[Path("missing-media-test")])

    def test_cli(self):
        raw = subprocess.check_output([sys.executable, pf.__file__, "--has", "screenshot",
                                       "--has", "speech_synthesis", "--voice"])
        self.assertEqual(json.loads(raw)["plan"]["sound"], "plan_narration")


if __name__ == "__main__":
    unittest.main()
