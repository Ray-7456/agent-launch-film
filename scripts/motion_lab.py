"""Find a baseline shot, its requirements and a possible enhancement."""
import argparse
import json
from pathlib import Path

def choices(kind, media, tools):
    items=json.loads((Path(__file__).resolve().parents[1]/"assets/motion.json").read_text(encoding="utf8"))
    result=[]
    for item in items:
        if kind not in item["kinds"] and "*" not in item["kinds"]:
            continue
        if not set(item["needs"]).issubset(media):
            continue
        result.append({**item,"optional":{t:v for t,v in item["optional"].items() if t in tools}})
    return result

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind")
    parser.add_argument("--media",action="append",default=[])
    parser.add_argument("--has",action="append",default=[])
    args=parser.parse_args()
    print(json.dumps(choices(args.kind,args.media,args.has),ensure_ascii=False,indent=2))
