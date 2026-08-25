"""Copy extracted clean JSON into website data/ without reshaping."""

from __future__ import annotations

import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CLEAN = ROOT / "scripts" / "extracted" / "clean"
DATA = ROOT / "data"

GAME_FILES = ("fish.json", "baits.json", "weapons.json", "items.json", "quests.json")


def main() -> None:
    missing = [name for name in GAME_FILES if not (CLEAN / name).exists()]
    if missing:
        raise SystemExit(f"Missing extracted files: {', '.join(missing)}")
    for name in GAME_FILES:
        shutil.copyfile(CLEAN / name, DATA / name)
        print(f"copied {name}")


if __name__ == "__main__":
    main()
