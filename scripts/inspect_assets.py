import os
from collections import Counter

import UnityPy
from UnityPy.helpers.TypeTreeGenerator import TypeTreeGenerator

DATA = r"E:\SteamLibrary\steamapps\common\How to Fish\How to Fish\How to Fish_Data"
gen = TypeTreeGenerator("6000.4.4f1")
gen.load_local_dll_folder(os.path.join(DATA, "Managed"))


def inspect(path, label):
    env = UnityPy.load(path)
    env.typetree_generator = gen
    gos = []
    scripts = {}
    mb_fail = []
    mb_ok_classes = Counter()
    named_hits = []
    for obj in env.objects:
        t = obj.type.name
        if t == "GameObject":
            try:
                d = obj.read()
                gos.append(getattr(d, "m_Name", ""))
            except Exception:
                pass
        elif t == "MonoScript":
            try:
                d = obj.read()
                scripts[obj.path_id] = getattr(d, "m_ClassName", None) or getattr(d, "m_Name", None)
            except Exception:
                pass
        elif t == "MonoBehaviour":
            try:
                tree = obj.read_typetree()
                name = tree.get("m_Name") or ""
                interesting = tuple(
                    k
                    for k in [
                        "_id",
                        "_worth",
                        "_cost",
                        "_maxHp",
                        "_timeBetweenShots",
                        "_itemWeights",
                        "_itemToSpawn",
                        "_fullAuto",
                        "_spread",
                        "_questItems",
                    ]
                    if k in tree
                )
                if interesting:
                    mb_ok_classes[interesting] += 1
                    if name:
                        named_hits.append((name, interesting, tree.get("_id"), tree.get("_worth"), tree.get("_cost"), tree.get("_maxHp")))
            except Exception as e:
                mb_fail.append((obj.path_id, str(e)[:120], getattr(obj, "byte_size", None)))
    print("===", label, "gos", len(gos), "scripts", len(scripts), "fail", len(mb_fail))
    print("known names", [g for g in gos if g in ("Cod", "Pistol", "Pike", "Assault Rifle", "Knife", "Seagull")])
    print("interesting combos", mb_ok_classes.most_common(15))
    print("named hits", named_hits[:25])
    print("fails", mb_fail[:8])
    if scripts:
        print("script sample", list(scripts.items())[:8])


def main():
    inspect(os.path.join(DATA, "resources.assets"), "resources")
    inspect(os.path.join(DATA, "globalgamemanagers.assets"), "ggm")
    inspect(os.path.join(DATA, "sharedassets0.assets"), "sa0")
    inspect(os.path.join(DATA, "level0"), "level0")


if __name__ == "__main__":
    main()
