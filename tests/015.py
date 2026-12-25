"""Проверка разбиения исходников без Chrome, личной фототеки и записи в проект."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def build(folder, number, *args):
    subprocess.run(
        [sys.executable, "build.py", number, *args],
        cwd=folder, check=True, stdout=subprocess.DEVNULL,
    )


def preview(folder, number):
    build(folder, number, "--public")
    return (folder / f"preview/Hiace-{number}-public.html").read_bytes()


def check_split(folder):
    for path in ("src/014", "src/015", "vendor"):
        shutil.copytree(ROOT / path, folder / path)
    (folder / "data").mkdir()
    shutil.copyfile(ROOT / "data/photos.json", folder / "data/photos.json")
    shutil.copyfile(ROOT / "build.py", folder / "build.py")

    original = preview(folder, "014")
    heading = "Toyota Hiace · 014".encode()
    badge = b'class="version">014<'
    assert original.count(heading) == 2 and original.count(badge) == 1
    # Проверяем также копирование подкаталогов и смену номера при следующем start.
    build(folder, "016", "--action", "start")
    for number in ("015", "016"):
        expected = original.replace(heading, f"Toyota Hiace · {number}".encode())
        expected = expected.replace(badge, f'class="version">{number}<'.encode())
        assert preview(folder, number) == expected, f"{number} отличается от 014 помимо номера"
    print("Содержимое 014, 015 и пробной копии 016 совпадает за вычетом номера")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as work:
        check_split(Path(work))
