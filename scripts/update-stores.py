"""Atualiza a base local usando UT1, Shop List e o complemento brasileiro."""
import hashlib
import io
import json
from pathlib import Path
import re
import tarfile
from datetime import datetime, timezone
from urllib.request import urlopen

root = Path(__file__).resolve().parents[1]
sources = {
    "ut1": "https://dsi.ut-capitole.fr/blacklists/download/shopping.tar.gz",
    "shop-list": "https://raw.githubusercontent.com/corbindavenport/shop-list/main/list.txt",
}
def download(url):
    with urlopen(url, timeout=60) as response:
        return response.read()

def normalize(text):
    result = set()
    for line in text.splitlines():
        value = line.strip().lower().rstrip(".")
        if not value or value.startswith("#"):
            continue
        try:
            value = value.encode("idna").decode("ascii")
        except UnicodeError:
            continue
        if len(value) <= 253 and "." in value and all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label) for label in value.split(".")) and not re.fullmatch(r"[0-9.]+", value):
            result.add(value)
    return result

if __name__ == "__main__":
    raw = {name: download(url) for name, url in sources.items()}
    with tarfile.open(fileobj=io.BytesIO(raw["ut1"]), mode="r:gz") as archive:
        members = [member for member in archive.getmembers() if member.name.endswith("/domains") and member.isfile()]
        if len(members) != 1:
            raise RuntimeError("Formato inesperado da lista UT1")
        ut1 = archive.extractfile(members[0]).read().decode("utf-8")
    lists = {
        "ut1": normalize(ut1),
        "shop-list": normalize(raw["shop-list"].decode("utf-8")),
        "complemento": normalize((root / "data/lojas-br.txt").read_text()),
    }
    if len(lists["ut1"]) < 10000 or len(lists["shop-list"]) < 1000:
        raise RuntimeError("Download incompleto ou lista mudou de formato; base anterior preservada.")
    combined = sorted(set.union(*lists.values()))
    destination = root / "data/lojas.json"
    temporary = destination.with_suffix(".tmp")
    temporary.write_text(json.dumps(combined, ensure_ascii=False, separators=(",", ":")) + "\n")
    temporary.replace(destination)
    metadata = {"updatedAt": datetime.now(timezone.utc).isoformat(), "total": len(combined), "sources": sources, "counts": {name: len(values) for name, values in lists.items()}, "sha256": {name: hashlib.sha256(content).hexdigest() for name, content in raw.items()}}
    (root / "data/sources.json").write_text(json.dumps(metadata, indent=2) + "\n")
    print(f"{len(combined):,} domínios")
