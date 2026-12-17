"""Restore missing public card and sticker assets from the checked-in indexes."""
from pathlib import Path
import json
import re
import subprocess
import time

root = Path(__file__).resolve().parents[1]


def read(name):
    return json.loads((root / "src/packs" / (name + ".json")).read_text(encoding="utf8"))


def fetch(url, output, signature):
    path = root / "public" / output
    if path.is_file() and path.read_bytes().startswith(signature):
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    data = subprocess.check_output([
        "curl", "--proto", "=https", "--retry", "3", "--max-time", "45",
        "--fail", "--silent", "--show-error", "--location",
        "--user-agent", "PlayPocket-static-materials/1.0 (https://github.com/guohuiyuan/playpocket)", url,
    ])
    if not data.startswith(signature):
        raise ValueError(output)
    path.write_bytes(data)
    print(output)
    time.sleep(1)


for card in read("poems"):
    url = card["image"].replace("http:", "https:")
    if not url.startswith("https://upload.wikimedia.org/wikipedia/commons/"):
        raise ValueError(url)
    fetch(url, f"hyaku/{int(card['no'])}.jpg", b"\xff\xd8")

dates = read("emojidates")
for name in read("mix"):
    if not re.fullmatch("u[a-f0-9]+_u[a-f0-9]+", name):
        raise ValueError(name)
    first = name.split("_")[0]
    date = int(dates[chr(int(first[1:], 16))])
    fetch(f"https://www.gstatic.com/android/keyboard/emojikitchen/{date}/{first}/{name}.png",
          f"mix/{name}.png", b"\x89PNG")
