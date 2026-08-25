"""Extract How to Fish game data from original Unity assets via UnityPy."""

from __future__ import annotations

import json
import os
import traceback
from collections import defaultdict
from copy import deepcopy

import UnityPy
from UnityPy.helpers.TypeTreeGenerator import TypeTreeGenerator
from UnityPy.helpers.TypeTreeNode import TypeTreeNode

GAME_ROOT = r"E:\SteamLibrary\steamapps\common\How to Fish\How to Fish"
DATA = os.path.join(GAME_ROOT, "How to Fish_Data")
AA = os.path.join(DATA, "StreamingAssets", "aa", "StandaloneWindows64")
OUT_DIR = r"d:\dev\github\howtofish\scripts\extracted"


def strip_extra_managed_refs(node: TypeTreeNode) -> TypeTreeNode:
    """Keep only the last ManagedReferencesRegistry on a MonoBehaviour."""
    if not node.m_Children:
        return node
    refs = [
        i
        for i, c in enumerate(node.m_Children)
        if c.m_Type == "ManagedReferencesRegistry" or c.m_Name == "references"
    ]
    if len(refs) <= 1:
        return node
    keep = set(range(len(node.m_Children))) - set(refs[:-1])
    node.m_Children = [c for i, c in enumerate(node.m_Children) if i in keep]
    return node


def pptr_info(value) -> dict | None:
    if value is None:
        return None
    if isinstance(value, dict):
        return {"m_FileID": value.get("m_FileID"), "m_PathID": value.get("m_PathID")}
    return {"raw": str(value)[:200]}


def loc_key(value) -> dict | None:
    if not isinstance(value, dict):
        return None
    table = value.get("m_TableReference") or {}
    entry = value.get("m_TableEntryReference") or {}
    return {
        "table": table.get("m_TableCollectionName"),
        "key": entry.get("m_Key"),
        "keyId": entry.get("m_KeyId"),
    }


def load_env() -> UnityPy.Environment:
    files = [
        os.path.join(DATA, "globalgamemanagers"),
        os.path.join(DATA, "globalgamemanagers.assets"),
        os.path.join(DATA, "resources.assets"),
        os.path.join(DATA, "sharedassets0.assets"),
    ]
    files += [os.path.join(DATA, f"level{i}") for i in range(7)]
    if os.path.isdir(AA):
        for name in os.listdir(AA):
            low = name.lower()
            if not low.endswith(".bundle"):
                continue
            if "duplicateassetisolation" in low:
                continue
            files.append(os.path.join(AA, name))
    env = UnityPy.load(*files)
    gen = TypeTreeGenerator("6000.4.4f1")
    gen.load_local_dll_folder(os.path.join(DATA, "Managed"))
    env.typetree_generator = gen
    return env


def read_mb(obj) -> tuple[str, dict] | None:
    try:
        head = obj.parse_monobehaviour_head()
        script = head.m_Script.deref_parse_as_object()
        class_name = script.m_ClassName
        assembly = script.m_AssemblyName
    except Exception:
        class_name = "?"
        assembly = "Assembly-CSharp.dll"
        script = None

    nodes = None
    try:
        if script is not None:
            fullname = (
                f"{script.m_Namespace}.{script.m_ClassName}"
                if script.m_Namespace
                else script.m_ClassName
            )
            nodes = obj.assets_file.environment.typetree_generator.get_nodes_up(assembly, fullname)
            if nodes:
                strip_extra_managed_refs(nodes)
    except Exception:
        nodes = None

    try:
        tree = obj.read_typetree(nodes=nodes, check_read=False) if nodes else obj.read_typetree(check_read=False)
        return class_name, tree
    except Exception:
        return None


def go_name_map(env) -> dict[tuple[str, int], str]:
    """(assets_file_name, path_id) -> GameObject name for component lookup."""
    names = {}
    for obj in env.objects:
        if obj.type.name != "GameObject":
            continue
        try:
            data = obj.read()
            name = data.m_Name
            for comp in data.m_Component:
                try:
                    ptr = comp["component"] if isinstance(comp, dict) else comp.component
                    file_id = ptr.m_FileID if hasattr(ptr, "m_FileID") else ptr.get("m_FileID", 0)
                    path_id = ptr.m_PathID if hasattr(ptr, "m_PathID") else ptr.get("m_PathID")
                except Exception:
                    continue
                # components on same file usually file_id 0
                names[(obj.assets_file.name, path_id)] = name
        except Exception:
            continue
    return names


def extract_localization(env) -> dict:
    tables = defaultdict(dict)
    for obj in env.objects:
        if obj.type.name != "MonoBehaviour":
            continue
        try:
            head = obj.parse_monobehaviour_head()
            script = head.m_Script.deref_parse_as_object()
            cls = script.m_ClassName
        except Exception:
            continue
        if cls not in ("StringTable", "SharedTableData"):
            continue
        try:
            tree = obj.read_typetree(check_read=False)
        except Exception:
            continue
        name = tree.get("m_Name") or tree.get("m_TableName") or cls
        if cls == "SharedTableData":
            entries = tree.get("m_Entries") or tree.get("m_TableEntries") or []
            key_map = {}
            for e in entries:
                if not isinstance(e, dict):
                    continue
                key_map[e.get("m_Id") or e.get("m_KeyId")] = e.get("m_Key")
            tables[name]["_keys"] = key_map
        else:
            locale = tree.get("m_LocaleId") or tree.get("LocaleIdentifier") or {}
            if isinstance(locale, dict):
                locale = locale.get("m_Code") or locale.get("Code") or name
            entries = {}
            raw = tree.get("m_TableData") or tree.get("m_TableEntries") or tree.get("m_Entries") or []
            if isinstance(raw, dict):
                raw = raw.get("Array") or raw.get("entries") or []
            for e in raw:
                if not isinstance(e, dict):
                    continue
                kid = e.get("m_Id") or e.get("m_KeyId") or e.get("m_SharedEntryId")
                val = e.get("m_Localized") or e.get("Value") or e.get("m_Value")
                if kid is not None:
                    entries[str(kid)] = val
            tables[name][str(locale)] = entries
    return tables


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print("loading env...")
    env = load_env()
    print("objects", len(env.objects))

    go_names = go_name_map(env)
    print("go component map", len(go_names))

    by_class = defaultdict(list)
    fails = defaultdict(int)

    for obj in env.objects:
        if obj.type.name != "MonoBehaviour":
            continue
        parsed = read_mb(obj)
        if not parsed:
            fails["unreadable"] += 1
            continue
        cls, tree = parsed
        go = go_names.get((obj.assets_file.name, obj.path_id))
        rec = {
            "class": cls,
            "asset": obj.assets_file.name,
            "path_id": obj.path_id,
            "m_Name": tree.get("m_Name") or go,
            "gameObject": go,
            "tree": tree,
        }
        by_class[cls].append(rec)

    print("classes", {k: len(v) for k, v in sorted(by_class.items(), key=lambda x: -len(x[1])) if len(v) > 0})
    print("fails", dict(fails))

    # ---- baits ----
    baits = []
    for rec in by_class.get("BaitInfo", []):
        t = rec["tree"]
        weights = t.get("_itemWeights") or []
        if isinstance(weights, dict):
            weights = weights.get("Array") or []
        baits.append(
            {
                "name": rec["m_Name"],
                "internalName": t.get("_name"),
                "cost": t.get("_cost"),
                "lostOnBaitChance": t.get("_lostOnBaitChance"),
                "catchTimeMinMax": t.get("_catchTimeMinMax"),
                "requireReelingToCatch": t.get("_requireReelingToCatch"),
                "locName": loc_key(t.get("_nameLocalized")),
                "locDesc": loc_key(t.get("_descriptionLocalized")),
                "itemWeights": [
                    {
                        "fishable": pptr_info(w.get("fishable") or w.get("_itemInfo")),
                        "weight": w.get("_weight"),
                    }
                    for w in weights
                    if isinstance(w, dict)
                ],
            }
        )

    # ---- fishables ----
    fishables = []
    for rec in by_class.get("Fishable", []):
        t = rec["tree"]
        fishables.append(
            {
                "name": rec["m_Name"],
                "itemToSpawn": pptr_info(t.get("_itemToSpawn")),
                "asset": rec["asset"],
                "path_id": rec["path_id"],
            }
        )

    # ---- creatures / fish / items / weapons ----
    creature_classes = {
        "Fish",
        "Creature",
        "AttackingFish",
        "RunningFish",
        "Piranha",
        "Pufferfish",
        "Crab",
        "Spidercrab",
        "BowheadWhale",
        "Albatross",
        "Bird",
    }

    creatures = []
    for cls in sorted(by_class):
        if cls not in creature_classes and "Fish" not in cls and cls not in {"Seahorse"}:
            continue
        for rec in by_class[cls]:
            t = rec["tree"]
            if t.get("_id") is None and t.get("_worth") is None and t.get("_maxHp") is None:
                continue
            creatures.append(
                {
                    "class": cls,
                    "name": rec["m_Name"] or rec["gameObject"],
                    "id": t.get("_id"),
                    "cost": t.get("_cost"),
                    "worth": t.get("_worth"),
                    "weight": t.get("_weight"),
                    "maxHp": t.get("_maxHp"),
                    "bossHpMultiplier": t.get("_bossHpMultiplier"),
                    "fullnessToRestore": t.get("_fullnessToRestore"),
                    "hpToRestore": t.get("_hpToRestore"),
                    "isEndangered": t.get("_isEndangered"),
                    "excludeFromJournal": t.get("_excludeFromJournal"),
                    "bossType": t.get("_bossType"),
                    "bossTimeInSeconds": t.get("_bossTimeInSeconds"),
                    "ignoreDeathByWater": t.get("_ignoreDeathByWater"),
                    "locName": loc_key(t.get("_nameLocalized")),
                    "isQuestItem": t.get("<IsQuestItem>k__BackingField"),
                    "asset": rec["asset"],
                    "path_id": rec["path_id"],
                }
            )

    weapons = []
    for cls in ("Weapon", "Melee", "Tool", "FishingRod", "FishingRodCrab", "Explosive"):
        for rec in by_class.get(cls, []):
            t = rec["tree"]
            info = t.get("_weaponInfo") or {}
            weapons.append(
                {
                    "class": cls,
                    "name": rec["m_Name"] or rec["gameObject"],
                    "id": t.get("_id"),
                    "cost": t.get("_cost"),
                    "worth": t.get("_worth"),
                    "weight": t.get("_weight"),
                    "locName": loc_key(t.get("_nameLocalized")),
                    "fullAuto": t.get("_fullAuto"),
                    "canAds": t.get("_canAds"),
                    "timeBetweenShots": t.get("_timeBetweenShots"),
                    "projSpeed": t.get("_projSpeed"),
                    "spread": t.get("_spread"),
                    "projectileCountPerShot": t.get("_projectileCountPerShot"),
                    "recoilKnockback": t.get("_recoilKnockback"),
                    "projectileType": info.get("<ProjectileType>k__BackingField"),
                    "projectileDamage": info.get("<ProjectileDamage>k__BackingField"),
                    "projectileForce": info.get("<ProjectileForce>k__BackingField"),
                    "projectileGravity": info.get("<ProjectileGravity>k__BackingField"),
                    "shootVFX": info.get("<ShootVFX>k__BackingField"),
                    "range": t.get("_range"),
                    "hitRadius": t.get("_hitRadius"),
                    "force": t.get("_force"),
                    "sharpnessUpgrades": t.get("_sharpnessUpgrades"),
                    "asset": rec["asset"],
                    "path_id": rec["path_id"],
                }
            )

    items = []
    for rec in by_class.get("Item", []):
        t = rec["tree"]
        items.append(
            {
                "name": rec["m_Name"] or rec["gameObject"],
                "id": t.get("_id"),
                "cost": t.get("_cost"),
                "worth": t.get("_worth"),
                "weight": t.get("_weight"),
                "locName": loc_key(t.get("_nameLocalized")),
                "isQuestItem": t.get("<IsQuestItem>k__BackingField"),
            }
        )

    quests = []
    for rec in by_class.get("NPCQuest", []):
        t = rec["tree"]
        quests.append(
            {
                "name": rec["m_Name"],
                "type": t.get("_type"),
                "totalItems": t.get("_totalItems"),
                "onlyCreatures": t.get("_onlyCreatures"),
                "islandToUnlock": t.get("_islandToUnlock"),
                "questItems": [pptr_info(x) for x in (t.get("_questItems") or [])],
                "baitToReceive": pptr_info(t.get("_baitToReceive")),
            }
        )

    loc = extract_localization(env)

    summary = {
        "baits": len(baits),
        "fishables": len(fishables),
        "creatures": len(creatures),
        "weapons": len(weapons),
        "items": len(items),
        "quests": len(quests),
        "locTables": list(loc.keys())[:40],
        "classCounts": {k: len(v) for k, v in sorted(by_class.items(), key=lambda x: -len(x[1]))},
        "sampleCreatures": creatures[:8],
        "sampleWeapons": weapons[:8],
        "sampleBaits": [{k: v for k, v in b.items() if k != "itemWeights"} | {"nWeights": len(b["itemWeights"])} for b in baits[:8]],
    }

    def dump(name, data):
        path = os.path.join(OUT_DIR, name)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print("wrote", path, "n=", len(data) if hasattr(data, "__len__") else "?")

    dump("summary.json", summary)
    dump("baits.json", baits)
    dump("fishables.json", fishables)
    dump("creatures.json", creatures)
    dump("weapons.json", weapons)
    dump("items.json", items)
    dump("quests.json", quests)
    dump("localization.json", loc)
    print("done")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        traceback.print_exc()
        raise
