import json
import shutil
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from scripts import check_story, mix, preflight

ROOT = Path(__file__).resolve().parents[1]


def plan():
    story = json.loads((ROOT/"assets/plans/exhibit.json").read_text(encoding="utf8"))
    story.pop("cues", None)
    story["soundtrack"] = dict(style="pulse", seed=2)
    return story


class SoundDesign(unittest.TestCase):
    def test_settings(self):
        self.assertTrue(preflight.has_kit())
        data = plan()
        check_story.check(data)
        for invalid in (dict(bpm=0), dict(bpm=161), dict(foley=1), dict(seed=-1), dict(style="other")):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                check_story.check({**data,"soundtrack":{**data["soundtrack"],**invalid}})
        for conflict in (dict(audio="master.mp3"),dict(cues=[dict(at=0,file="@city",role="music")])):
            with self.assertRaises(ValueError):
                check_story.check({**data,**conflict})

    def test_protect_existing(self):
        with TemporaryDirectory(dir=ROOT.parent) as tmp:
            root = Path(tmp)
            data = plan()
            del data["soundtrack"]
            keep = [dict(at=.2,file="@air",role="sfx"),dict(at=1,file="read.wav",role="voice",source="test")]
            def create(dest,*options):
                src=root/"story.json"
                src.write_text(json.dumps(data))
                return subprocess.run([sys.executable,ROOT/"scripts/create.py",root/dest,
                                       "--plan",src,*options],capture_output=True)
            data["cues"] = keep + [dict(at=0,file="@city",role="music")]
            create("a","--music","compose","--style","intimate","--bpm","80").check_returncode()
            saved = json.loads((root/"a/src/story.json").read_text(encoding="utf8"))
            self.assertEqual(saved["cues"],keep)
            self.assertEqual(saved["soundtrack"],dict(style="intimate",bpm=80))
            data["cues"][-1].update(file="song.wav",source="test")
            self.assertNotEqual(create("b","--music","compose").returncode,0)
            self.assertFalse((root/"b").exists())
            create("silent","--silent").check_returncode()
            self.assertFalse({"audio","cues","soundtrack"} & json.loads(
                (root/"silent/src/story.json").read_text(encoding="utf8")).keys())

    @unittest.skipUnless(shutil.which("node"),"Needs Node")
    def test_rescore(self):
        def render(data,light=.2):
            with TemporaryDirectory(dir=ROOT.parent) as tmp:
                job=dict(plan=data,duration=7.2,frames=[dict(light=light,motion=.17)]*2)
                result=subprocess.run(["node",ROOT/"scripts/compose.cjs"],cwd=tmp,check=True,
                                      input=json.dumps(job),capture_output=True,text=True)
                return (Path(tmp)/"composition.wav").read_bytes(),json.loads(result.stdout)
        data = plan()
        original,report=render(data)
        self.assertEqual((original,report),render(data))
        self.assertNotEqual(original,render(data,.9)[0])
        data["subject"]="other"
        self.assertNotEqual(original,render(data)[0])
        data["soundtrack"]["seed"]=99
        self.assertNotEqual(render({**data,"soundtrack":dict(style="pulse",seed=2)})[0],render(data)[0])
        data["scenes"][0]["end"]=4.1
        self.assertAlmostEqual(render(data)[1]["gestures"][-1]["at"]-report["gestures"][-1]["at"],.5)

    @unittest.skipUnless(all(shutil.which(t) for t in ("node","ffmpeg","ffprobe")),"Needs AV tools")
    def test_stems(self):
        with TemporaryDirectory(dir=ROOT.parent) as tmp:
            root = Path(tmp)
            video = root/"silent.mp4"
            mix.run(["ffmpeg","-v","error","-f","lavfi","-i","color=size=160x90:duration=7.2:rate=30",str(video)])
            for mode in ("auto","off","manual"):
                data = plan()
                if mode=="off":
                    data["soundtrack"]["foley"]=False
                if mode=="manual":
                    data["cues"]=[dict(at=1,file="@air",role="sfx"),dict(at=0,file="@turn",role="voice")]
                dest=root/"mix"/mode
                mix.mix(data,video,root,dest)
                self.assertEqual((dest/"voice_stem.wav").is_file(),mode=="manual")
                self.assertEqual((dest/"sfx_stem.wav").is_file(),mode!="off")
                self.assertEqual(bool(json.loads((dest/"score.json").read_text())["gestures"]),mode=="auto")
                self.assertTrue((dest/"music_stem.wav").is_file())
