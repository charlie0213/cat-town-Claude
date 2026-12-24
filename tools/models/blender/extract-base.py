# Made by Claude — 從 Blender Studio「Human Base Meshes」(CC0) 取出素體幾何，轉成本專案的座標（Y 朝上、面向 +Z、1 單位 = 10 公分）
# 用法：blender --background --factory-startup --python-exit-code 3 --python extract-base.py -- <human_base_meshes_bundle.blend> <輸出資料夾> 物件名稱…
import bpy, json, os, sys

args = sys.argv[sys.argv.index('--') + 1:]
src, out, names = args[0], args[1], args[2:]
bpy.ops.wm.open_mainfile(filepath=src, load_ui=False, use_scripts=False)
os.makedirs(out, exist_ok=True)


def conv(v):
    return [round(v.x * 10, 4), round(v.z * 10, 4), round(-v.y * 10, 4)]


for n in names:
    o = bpy.data.objects[n]
    m = o.data
    base = o.location.copy()
    mw = o.matrix_world.copy()
    mw.translation = (0, 0, 0)
    fs = m.attributes.get('.sculpt_face_set')
    d = {
        'name': n, 'license': 'CC0',
        'v': [c for v in m.vertices for c in conv(mw @ v.co)],
        'f': [list(p.vertices) for p in m.polygons],
        's': [a.value for a in fs.data] if fs else [],
        'eyes': [],
    }
    for c in bpy.data.objects:
        if c.name.startswith(n + '.') and c.type == 'MESH':
            w = c.matrix_world.translation - o.matrix_world.translation
            r = max(max(abs(x) for x in v.co) for v in c.data.vertices)
            d['eyes'].append({'name': c.name, 'c': conv(w), 'r': round(r * 10, 4)})
    p = os.path.join(out, n.replace('GEO-', '') + '.json')
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(d, f, separators=(',', ':'))
    print('OUT', p, len(m.vertices), len(m.polygons), sorted(set(d['s']))[:40], d['eyes'])
