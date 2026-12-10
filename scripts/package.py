from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
root = Path(__file__).resolve().parents[1]
version = json.loads((root / "manifest.json").read_text())["version"]
destination = root / "dist" / f"shopping-music-{version}.zip"
destination.parent.mkdir(exist_ok=True)
files = ["manifest.json", "background.js", "settings.js", "stores.js", "player.html", "player.js", "popup.html", "popup.js", "popup.css"]
files += [str(p.relative_to(root)) for p in (root / "data").rglob("*") if p.is_file()]
files += [f"audio/shop-{i}.mp3" for i in (1, 2)]
files += [f"icons/icon{i}.png" for i in (16, 32, 48, 128)]
with ZipFile(destination, "w", ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root / name, name)
print(destination)
