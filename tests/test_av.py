import json
import shutil
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from scripts import preflight, mix, motion_lab, check_story

ROOT = Path(__file__).resolve().parents[1]
PLAN = ROOT / "assets/starter/src/story.json"


class AV(unittest.TestCase):
    def test_missing_models(self):
        report = preflight.inspect()
        self.assertEqual(report["plan"]["available_extras"], [])
        self.assertEqual(report["plan"]["sound_base"], "bundled_score_and_fx")
        self.assertEqual(report["visual_review"], "human_review_needed")

    def test_host_enhancements(self):
        extras = ["video_generation","render_3d","music_generation","sfx_generation"]
        r = preflight.inspect(extras)
        self.assertEqual(set(r["plan"]["available_extras"]),set(extras))
        self.assertNotIn("video_generation",preflight.inspect(extras,recording=True)["plan"]["available_extras"])

    def test_remote_only(self):
        with patch.object(preflight.shutil, "which", return_value=None):
            r = preflight.inspect(["render_service"])
            self.assertFalse(r["can_mix_locally"])
            self.assertEqual(r["next_step"], "verify_authorized_render_service")

    def test_selection(self):
        plain=motion_lab.choices("portrait",[],[])
        self.assertFalse(any(r["visual"]=="ui" or r["optional"] for r in plain))
        self.assertTrue(any(r.get("design")=="line" for r in motion_lab.choices("pitch",["series"],[])))
        self.assertTrue(any("render_3d" in r["optional"] for r in motion_lab.choices("brand",[],["render_3d"])))

    def test_bad_audio(self):
        for change in ({"file":"../unapproved.wav"},{"file":"@bad"},{"file":"unknown.wav"},
                       {"db":False},{"db":19},{"at":8},{"at":-1},{"role":"picture"}):
            with self.subTest(change=change),self.assertRaises(ValueError):
                mix.check_cues([{**dict(file="@score",role="music",at=0),**change}],8)

    def test_bad_visual(self):
        for scene in (dict(design="roster",visual="type",rows=[]),
                      dict(design="line",visual="chart",unit="USD",chart=[dict(label="A",value=1)]),
                      dict(design="ring",visual="chart",unit="USD",chart=[dict(label="B",value=0)])):
            p = json.loads(PLAN.read_text())
            p["scenes"]=[dict(**scene,source="test",visible="a",motion="b",copy="c",end=3)]
            with self.assertRaises(ValueError):
                check_story.check(p)

    def test_create_audio(self):
        with TemporaryDirectory(dir=ROOT.parent) as tmp:
            for mode in ["default","silent"]:
                dest=Path(tmp)/mode
                cmd=[sys.executable,ROOT/"scripts/create.py",dest]
                if mode=="silent":
                    cmd.append("--silent")
                subprocess.run(cmd,check=True,capture_output=True)
                plan=json.loads((dest/"src/story.json").read_text(encoding="utf8"))
                self.assertEqual("soundtrack" in plan,mode=="default")
                check_story.check(plan)

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"),"Needs FFmpeg")
    def test_four_roles(self):
        with TemporaryDirectory(dir=ROOT.parent) as tmp:
            d=Path(tmp)
            video=d/"video.mp4"
            mix.run(["ffmpeg","-v","error","-f","lavfi","-i","color=size=160x90:duration=3:rate=30",str(video)])
            plan=dict(scenes=[dict(end=3)],cues=[
                dict(file="@score",role="music",at=0),
                dict(file="@air",role="ambience",at=0,db=-30),
                dict(file="@turn",role="sfx",at=.1,db=-15),
                dict(file="@score",role="voice",offset=6,length=1,at=1,db=-3)])
            mix.mix(plan,video,d,d/"delivery")
            out=d/"delivery"
            self.assertEqual(len(list(out.glob("*_stem.wav"))),4)
            # The pre-normalization bus must be quieter than unattenuated music under the test key.
            import struct
            def values(name):
                raw = subprocess.check_output(["ffmpeg","-v","error","-ss","1.25","-i",str(out/name),
                                               "-t","0.4","-f","f32le","-"])
                return [v[0] for v in struct.iter_unpack("<f", raw)]
            music, voice, master = map(values, ["music_stem.wav","voice_stem.wav","master.wav"])
            self.assertLess(sum((m-v)**2 for m,v in zip(master,voice)),sum(m*m for m in music)*.85)
            data=mix.probe(out/"final.mp4")
            self.assertEqual([s["codec_type"] for s in data["streams"]],["video","audio"])
            self.assertAlmostEqual(float(data["format"]["duration"]),3,delta=.05)
            with self.assertRaises(FileExistsError):
                mix.mix(plan,video,d,out)
            with self.assertRaises(ValueError):
                mix.mix(plan,out/"final.mp4",d,d/"bad")
