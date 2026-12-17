"""Import text only. Run with pinned zbpdata and ZeroBot-Plugin-Playground roots."""
from pathlib import Path
import gzip
import json
import re
import shutil
import sqlite3
from contextlib import closing
import sys

import zipfile
import tempfile

data, pg = map(Path, sys.argv[1:])
if data.is_file():
    # Only materialize selected tables and the wish card archive.
    tmp = tempfile.TemporaryDirectory()
    with zipfile.ZipFile(data) as source:
        themes=sorted(x.removeprefix("zbpdata-main/") for x in source.namelist() if x.startswith("zbpdata-main/Fortune/") and x.endswith(".zip"))
        data = Path(tmp.name)
        for entry in source.namelist():
            name = entry.removeprefix("zbpdata-main/")
            if ".." in name or "\\" in name or ":" in name or name.startswith("/"):
                continue
            if name in ("LICENSE", "Genshin/Genshin.zip") or (
                name.startswith(("Curse/","Diana/","CpStory/","Truthordare/","Fadian/","Tarot/","Reborn/","Fortune/","McFish/","Wordle/","Nihongo/","Dish/","Handou/","Poker/","Pig/","ChouXiangHua/"))
                and name.endswith((".db",".txt",".json"))
            ):
                dest = data / name
                dest.parent.mkdir(exist_ok=True, parents=True)
                dest.write_bytes(source.read(entry))
root = Path(__file__).resolve().parents[1]
static = root / "public" / "zbp"
packs = root / "src" / "packs"
for directory in [static, packs]:
    directory.mkdir(exist_ok=True)
shutil.copyfile(data / "LICENSE", static / "LICENSE.txt")


def read(path):
    return json.loads((data / path).read_text(encoding="utf-8-sig"))


def write(name, obj, binary=False):
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()
    if binary:
        (static / (name + ".bin")).write_bytes(gzip.compress(raw, mtime=0))
    else:
        (packs / (name + ".json")).write_bytes(raw + b"\n")
    print(name, len(obj))


def query(db, sql):
    with closing(sqlite3.connect((data / db).resolve().as_uri() + "?mode=ro", uri=True)) as con:
        return [[(x or "").strip() for x in row] for row in con.execute(sql)]


# Names only. Original images stay in the user-selected pack.
with zipfile.ZipFile(data / "Genshin/Genshin.zip") as wish:
    cards = [p for p in wish.namelist() if len(p.split("/"))==3 and p.split("/")[1] in ("five","four","five2","four2","Three") and p.endswith(".png")]
    assert len(cards)==173
    write("wish", cards)
write("essays", [s for s, in query("Diana/text.db", "select data from text where rowid in (17,171,201,226) order by rowid")])

# Only distribute reviewed samples. Keep the complete database in the optional pack.
excerpts = {}
for level, ids in {
    "min": (2, 3, 4, 14, 17, 47, 54, 57, 63, 67, 68, 71),
    "max": (201, 761, 1350, 1456, 1582),
}.items():
    lines = query("Curse/curse.db", f"select text from curse where level='{level}' and id in {ids} order by id")
    assert len(lines) == len(ids) and all(s for s, in lines)
    excerpts[level] = [s for s, in lines]
write("curse", excerpts)

# Reviewed two-role excerpts for CP shorts.
story_ids = (2, 7, 8, 21, 52, 87, 89, 92, 111, 117, 126, 148, 164, 169, 334, 342, 343, 426, 437, 465)
stories = query("CpStory/cp.db", f"select story from cp_story where id in {story_ids} order by id")
assert len(stories) == len(story_ids) and all("<攻>" in s and "<受>" in s for s, in stories)
write("stories", [s for s, in stories])

# Public, in-person prompts only. Preserve the original text, tips and tags.
for name, ids in [
    ("question", [4,7,8,9,11,13,14,15,16,21,22,26,27,28,29,30,31,33,35,36,37,38,39,40,53,54,57,58,59,60,61]),
    ("action", [0,2,3,4,5,13,15,16,17,18,22,24]),
]:
    cards = read("Truthordare/" + name + ".json")["data"]
    write(name, [cards[i] for i in ids])
posts = read("Fadian/post.json")["post"]
write("posts", [posts[i] for i in [1,3,9,14,28,51,58,72]])
deck = read((pg / "plugin/anotherfortune/tarots.json").resolve())
write("another", list(deck.values()))
write("fish",read("McFish/articlesInfo.json"))
write("poker",read("Poker/imgdata.json"))
write("pig",read("Pig/pig_data.json")["images"])
write("symbols", query("ChouXiangHua/cxh.db","select word,emoji from pinyin join emoji using(pronunciation)"), True)
write("themes",themes if "themes" in globals() else sorted("Fortune/"+p.name for p in (data/"Fortune").glob("*.zip")))
write("fortune", read("Fortune/text.json"))
write("regions", read("Reborn/rate.json"))
write("spreads", {k:v["represent"][0] for k,v in read("Tarot/formation.json").items()})
write("tarot", [[x["name"], x["info"]["description"], x["info"]["reverseDescription"],x["info"]["imgUrl"]]
                for x in read("Tarot/tarots.json").values()])
write("dish", query("Dish/dishes.db", "select name,materials,steps from dish order by id"), True)
write("jp", query("Nihongo/nihongo.db", "select name,meaning,tag,pronunciation,usage,explanation,example from grammar order by id"), True)
idioms = read("Handou/idiom.json")
write("idiom", [[k, " ".join(v["pinyin"]), v.get("explanation",""), v.get("derivation",""), v.get("example","")]
     for k,v in idioms.items() if re.fullmatch(r"[\u4e00-\u9fff]{4}",k) and k==v["word"]
     and list(k)==v["chars"] and len(v["pinyin"])==4 and all(v["pinyin"])], True)


def words(prefix, n):
    text = (data / "Wordle" / f"{prefix}_{n}.txt").read_text(encoding="utf-8-sig")
    return sorted({w.lower() for w in text.split() if w.isascii() and w.isalpha() and len(w)==n})


write("word", [[words("cet-4", n), words("dict", n)] for n in [5,6,7]], True)
