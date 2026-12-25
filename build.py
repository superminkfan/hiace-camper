"""Автономная сборка. Выпущенные версии доступны только для проверки."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent
VERSIONS = ROOT / "versions"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("version", type=int)
parser.add_argument("--action", choices=["start", "preview", "release", "check"], default="preview")
parser.add_argument("--public", action="store_true", help="черновик без чтения оригиналов фото")
args = parser.parse_args()
if args.public and args.action != "preview":
    parser.error("--public доступен только для preview")
number = f"{args.version:03d}"
source = ROOT / "src" / number
target = VERSIONS / f"Hiace-{number}.html"
if args.action == "start":
    old_number = f"{args.version - 1:03d}"
    previous = ROOT / "src" / old_number
    if target.exists() or source.exists():
        raise SystemExit("Этот номер уже занят")
    shutil.copytree(previous, source)
    template = source / "index.html"
    text = template.read_text(encoding="utf-8")
    text = text.replace(f"Toyota Hiace · {old_number}", f"Toyota Hiace · {number}")
    text = text.replace(f'class="version">{old_number}<', f'class="version">{number}<')
    template.write_text(text, encoding="utf-8")
    print(source)
    raise SystemExit()
index = json.loads((ROOT / "data/photos.json").read_text(encoding="utf-8"))
images = []
for number_in_gallery, item in enumerate(index, 1):
    assert item["id"] == number_in_gallery
    if args.public:
        # Номера сохраняют привязку кнопок к галерее даже в чистом клоне.
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">'
               '<rect width="100%" height="100%" fill="#192b3a"/>'
               '<g text-anchor="middle" fill="white" font-family="sans-serif">'
               f'<text x="400" y="240" font-size="80">{number_in_gallery:02d}</text>'
               '<text x="400" y="310" font-size="26">Фото доступно в локальной сборке</text>'
               '</g></svg>')
        uri = "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode("ascii")
        images.append([item["title"], "Без исходных фотографий", uri])
        continue
    photo = ROOT / "data" / item["file"]
    if not photo.is_file():
        raise SystemExit(f"Нет файла {photo.name}. Для черновика без фото запустите python3 build.py {number} --public")
    raw = photo.read_bytes()
    images.append([item["title"], item["source"], "data:image/webp;base64," + base64.b64encode(raw).decode("ascii")])


def read(name):
    return (source / name).read_text(encoding="utf-8")


# Вставки разворачиваются на месте, в том числе внутри замыкания climate9.
# У выпусков до 015 оба входных файла уже содержат весь код.
INCLUDE = re.compile(
    r"/\* @include (controls/(?:tech/)?[a-z0-9-]+\.js|styles/[a-z0-9-]+\.css) \*/"
    r"|<!-- @include (markup/[a-z0-9-]+\.html) -->"
)


def assemble(name):
    seen = set()
    result = []
    for lineno, line in enumerate(read(name).splitlines(keepends=True), 1):
        if "@include" not in line:
            result.append(line)
            continue
        match = INCLUDE.fullmatch(line.strip())
        if not match:
            raise SystemExit(f"{name}:{lineno} — неверная директива @include")
        path = match[1] or match[2]
        if path in seen:
            raise SystemExit(f"{name}:{lineno} — повторная вставка {path}")
        seen.add(path)
        if not (source / path).is_file():
            raise SystemExit(f"{name}:{lineno} — нет файла {path}")
        part = read(path)
        if "@include" in part:
            raise SystemExit(f"{path} — вложенные вставки не поддерживаются")
        result.append(part if part.endswith("\n") else part + "\n")
    return "".join(result)


page = assemble("index.html")
for module in ("powertrain", "suspension", "chassis"):
    marker = f"/*{module.upper()}*/"
    if marker in page:
        assert page.count(marker) == 1
        page = page.replace(marker, read(f"{module}.js"))
for token, value in {
    "THREE": (ROOT / "vendor/three-0.160.0.min.js").read_text(encoding="utf-8"),
    "GALLERY": read("gallery.js").replace("/*PHOTOS*/", json.dumps(images, ensure_ascii=False)),
    "MODEL": read("model.js"),
    "CONTROLS": assemble("controls.js")
}.items():
    assert page.count("/*" + token + "*/") == 1
    page = page.replace("/*" + token + "*/", value)
data = page.encode("utf-8")
if args.action == "check":
    if data != target.read_bytes():
        raise SystemExit("Архив и пересборка отличаются")
elif args.action == "release":
    VERSIONS.mkdir(exist_ok=True)
    with target.open("xb") as file:
        file.write(data)
else:
    filename = f"Hiace-{number}-public.html" if args.public else target.name
    target = ROOT / "preview" / filename
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(data)
print(target, hashlib.sha256(data).hexdigest())
