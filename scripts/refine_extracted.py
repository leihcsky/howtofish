"""Turn raw UnityPy dumps into readable wiki JSON."""

from __future__ import annotations

import json
import os
import re

SRC = r"d:\dev\github\howtofish\scripts\extracted"
OUT = os.path.join(SRC, "clean")

BOSS_TYPE = {0: "none", 1: "mini", 2: "boss"}
QUEST_TYPE = {
    0: "giveBait",
    1: "money",
    2: "unlockGrill",
    3: "unlockIsland",
    4: "unlockBoat",
    5: "nothing",
    6: "finalBoss",
}

BAIT_ISLAND = {
    "EmptyBeerCan": 1,
    "HotDog": 1,
    "Beginner Boss Lure": 2,
    "Beginner Lure": 2,
    "Leech Bait": 2,
    "Carrot": 3,
    "Coconut": 3,
    "Standard Boss Lure": 3,
    "Standard Lure": 3,
    "Professional Boss Lure": 4,
    "Professional Lure": 4,
    "FishBucket": 5,
    "Scientific Boss Lure": 5,
    "Scientific Lure": 5,
    "Default Crab Bait": 1,
    "Default Fish Bait": 1,
    "Empty Bait": 0,
    "Testing": None,
}


def slug(name: str) -> str:
    s = name.strip().lower()
    s = s.replace("ä", "a").replace("ö", "o").replace("ü", "u")
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def load(name):
    with open(os.path.join(SRC, name), encoding="utf-8") as f:
        return json.load(f)


def loc_lookup(loc: dict) -> dict[int, dict]:
    shared = loc.get("Item Labels Shared Data", {}).get("_keys", {})
    en = loc.get("Item Labels_en", {}).get("None") or loc.get("Item Labels_en", {})
    zh = loc.get("Item Labels_zh-CN", {}).get("None") or loc.get("Item Labels_zh-CN", {})
    # locale tables are {locale_code: {id: text}} or flat
    def flatten(table):
        if not isinstance(table, dict):
            return {}
        if any(isinstance(v, dict) for v in table.values()):
            merged = {}
            for v in table.values():
                if isinstance(v, dict):
                    merged.update(v)
            return merged
        return table

    en_map = flatten(en)
    zh_map = flatten(zh)
    out = {}
    for kid, key in shared.items():
        kid_s = str(kid)
        out[int(kid)] = {
            "key": key,
            "en": en_map.get(kid_s) or en_map.get(kid),
            "zhCN": zh_map.get(kid_s) or zh_map.get(kid),
        }
    # also index any leftover en keys
    for kid_s, text in en_map.items():
        try:
            kid = int(kid_s)
        except Exception:
            continue
        if kid not in out:
            out[kid] = {"key": None, "en": text, "zhCN": zh_map.get(kid_s)}
    return out


def resolve_loc(entry, lookup):
    if not entry:
        return None
    kid = entry.get("keyId")
    if kid is None:
        return None
    hit = lookup.get(int(kid))
    if not hit:
        return {"keyId": kid}
    return {"keyId": kid, **hit}


def main():
    os.makedirs(OUT, exist_ok=True)
    loc = loc_lookup(load("localization.json"))
    creatures_raw = load("creatures.json")
    fishables = load("fishables.json")
    baits_raw = load("baits.json")
    weapons_raw = load("weapons.json")
    items_raw = load("items.json")
    quests_raw = load("quests.json")

    # creature path_id -> record
    by_path = {}
    by_id = {}
    for c in creatures_raw:
        locn = resolve_loc(c.get("locName"), loc)
        rec = {
            "gameId": c["id"],
            "slug": slug(c["name"] or locn.get("en") if locn else "unknown"),
            "internalName": c["name"],
            "name": (locn or {}).get("en") or c["name"],
            "nameZh": (locn or {}).get("zhCN"),
            "locKey": (locn or {}).get("key"),
            "class": c["class"],
            "cost": c["cost"],
            "sellPrice": c["worth"],
            "baseWeight": c["weight"],
            "maxHp": c["maxHp"],
            "bossHpMultiplier": c["bossHpMultiplier"],
            "fullnessToRestore": c["fullnessToRestore"],
            "hpToRestore": c["hpToRestore"],
            "endangered": bool(c["isEndangered"]),
            "excludeFromJournal": bool(c["excludeFromJournal"]),
            "bossType": BOSS_TYPE.get(c["bossType"], c["bossType"]),
            "bossTimeInSeconds": c["bossTimeInSeconds"],
            "ignoreDeathByWater": bool(c["ignoreDeathByWater"]),
            "questItem": bool(c["isQuestItem"]),
            "pathId": c["path_id"],
        }
        by_path[c["path_id"]] = rec
        if rec["class"] in {"FishingRod", "FishingRodCast", "FishingRodCrab", "FishingUI"}:
            continue
        if c["id"] is not None:
            prev = by_id.get(c["id"])
            if prev is None or (prev.get("excludeFromJournal") and not rec["excludeFromJournal"]):
                by_id[c["id"]] = rec

    # fishable path_id (in resources) -> name, and spawn path -> fishable
    fishable_by_path = {f["path_id"]: f for f in fishables}
    spawn_to_fishable = {}
    for f in fishables:
        spawn = (f.get("itemToSpawn") or {}).get("m_PathID")
        if spawn:
            spawn_to_fishable[spawn] = f["name"]

    def fishable_name(ptr):
        if not ptr:
            return None
        pid = ptr.get("m_PathID")
        f = fishable_by_path.get(pid)
        if f:
            return f["name"]
        # maybe points at creature
        c = by_path.get(pid)
        if c:
            return c["internalName"]
        return f"path:{pid}"

    def creature_from_spawn(path_id):
        return by_path.get(path_id)

    baits = []
    catch_index = {}  # fish internal name -> list of baits
    for b in baits_raw:
        if b["name"] == "Testing":
            continue
        locn = resolve_loc(b.get("locName"), loc)
        locd = resolve_loc(b.get("locDesc"), loc)
        table = []
        total_w = sum((row.get("weight") or 0) for row in b["itemWeights"]) or 1
        for row in b["itemWeights"]:
            fname = fishable_name(row.get("fishable"))
            spawn_id = None
            fptr = row.get("fishable") or {}
            fobj = fishable_by_path.get(fptr.get("m_PathID"))
            if fobj:
                spawn_id = (fobj.get("itemToSpawn") or {}).get("m_PathID")
            cre = creature_from_spawn(spawn_id) if spawn_id else None
            w = row.get("weight") or 0
            entry = {
                "fishable": fname,
                "fish": (cre or {}).get("name") or fname,
                "fishSlug": (cre or {}).get("slug"),
                "gameId": (cre or {}).get("gameId"),
                "weight": w,
                "chance": round(w / total_w, 4),
            }
            table.append(entry)
            catch_index.setdefault(entry["fishSlug"] or slug(str(fname)), []).append(
                {"bait": b["name"], "chance": entry["chance"], "weight": w}
            )
        mm = b.get("catchTimeMinMax") or {}
        baits.append(
            {
                "slug": slug(b["internalName"] or b["name"]),
                "internalName": b["name"],
                "name": (locn or {}).get("en") or b["internalName"] or b["name"],
                "nameZh": (locn or {}).get("zhCN"),
                "description": (locd or {}).get("en"),
                "descriptionZh": (locd or {}).get("zhCN"),
                "cost": b["cost"],
                "lostOnBaitChance": b["lostOnBaitChance"],
                "catchTimeMin": mm.get("x"),
                "catchTimeMax": mm.get("y"),
                "requireReeling": bool(b["requireReelingToCatch"]),
                "island": BAIT_ISLAND.get(b["name"]),
                "lootTable": table,
            }
        )

    fish = []
    for rec in sorted(by_id.values(), key=lambda x: (x["sellPrice"] or 0, x["gameId"] or 0)):
        slug_key = rec["slug"]
        rec = dict(rec)
        rec["caughtWith"] = catch_index.get(slug_key, [])
        # also try internal name slug variants
        if not rec["caughtWith"]:
            rec["caughtWith"] = catch_index.get(slug(rec["internalName"] or ""), [])
        rec.pop("pathId", None)
        fish.append(rec)

    skip_weapon = {"KnifePackedBackup", "BrassKnucklesPackedBackup"}
    weapons = []
    for w in weapons_raw:
        if w["name"] in skip_weapon:
            continue
        locn = resolve_loc(w.get("locName"), loc)
        upgrades = w.get("sharpnessUpgrades") or []
        weapons.append(
            {
                "gameId": w["id"],
                "slug": slug(w["name"]),
                "internalName": w["name"],
                "name": (locn or {}).get("en") or w["name"],
                "nameZh": (locn or {}).get("zhCN"),
                "class": w["class"],
                "cost": w["cost"],
                "sellPrice": w["worth"],
                "fullAuto": bool(w["fullAuto"]) if w.get("fullAuto") is not None else None,
                "canAds": bool(w["canAds"]) if w.get("canAds") is not None else None,
                "timeBetweenShots": w.get("timeBetweenShots"),
                "rpm": round(60 / w["timeBetweenShots"]) if w.get("timeBetweenShots") else None,
                "projSpeed": w.get("projSpeed"),
                "spread": w.get("spread"),
                "projectileCountPerShot": w.get("projectileCountPerShot"),
                "recoilKnockback": w.get("recoilKnockback"),
                "projectileForce": w.get("projectileForce"),
                "range": w.get("range"),
                "hitRadius": w.get("hitRadius"),
                "meleeForce": w.get("force"),
                "damageUpgrades": [
                    {"damage": u.get("_damage"), "cost": u.get("_cost")} for u in upgrades
                ]
                if upgrades
                else None,
                "baseDamage": (upgrades[0].get("_damage") if upgrades else None),
            }
        )

    items = []
    for it in items_raw:
        locn = resolve_loc(it.get("locName"), loc)
        items.append(
            {
                "gameId": it["id"],
                "slug": slug(it["name"]),
                "internalName": it["name"],
                "name": (locn or {}).get("en") or it["name"],
                "nameZh": (locn or {}).get("zhCN"),
                "cost": it["cost"],
                "sellPrice": it["worth"],
                "questItem": bool(it["isQuestItem"]),
            }
        )

    quests = []
    for q in quests_raw:
        qitems = []
        for ptr in q.get("questItems") or []:
            pid = ptr.get("m_PathID")
            cre = by_path.get(pid)
            qitems.append(cre["name"] if cre else spawn_to_fishable.get(pid) or f"path:{pid}")
        bait_ptr = q.get("baitToReceive") or {}
        bait_name = None
        bpid = bait_ptr.get("m_PathID")
        if bpid:
            # baits in resources: match later by scanning fishables? bait assets path ids 9873 etc
            pass
        quests.append(
            {
                "internalName": q["name"],
                "slug": slug(q["name"]),
                "type": QUEST_TYPE.get(q["type"], q["type"]),
                "totalItems": q["totalItems"],
                "onlyCreatures": bool(q["onlyCreatures"]),
                "islandToUnlock": q["islandToUnlock"] or None,
                "questItems": qitems,
                "baitToReceivePathId": bpid or None,
            }
        )

    def dump(name, data):
        path = os.path.join(OUT, name)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(name, len(data) if hasattr(data, "__len__") else data)

    dump("fish.json", fish)
    dump("weapons.json", weapons)
    dump("baits.json", baits)
    dump("items.json", items)
    dump("quests.json", quests)
    print("fish sample", fish[0]["name"], fish[0]["sellPrice"], fish[0]["maxHp"])
    print("weapon sample", weapons[0])


if __name__ == "__main__":
    main()
