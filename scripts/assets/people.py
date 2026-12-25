"""Turns people and movements from Microsoft Rocketbox into small files for the browser.

  blender -b --factory-startup --python scripts/assets/people.py -- person <raw> <out> <name>
  blender -b --factory-startup --python scripts/assets/people.py -- moves <raw> <out>

Pictures are put together by build-people.mjs, which also runs this script."""
import json, re, sys
import bpy
from mathutils import Vector

mode, raw, out, *rest = sys.argv[sys.argv.index('--') + 1:]
PELVIS = 'Bip01 Pelvis'
FACE = ('Eye', 'Jaw', 'Lip', 'Tongue', 'Mouth', 'Masseter', 'Caninus', 'Cheek', 'Nose', 'brow', 'Nub')
SAMPLE = 15                       # keys per second


def is_face(name):
    return any(part in name for part in FACE)


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30


def load(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path)
    return [o for o in bpy.data.objects if o not in before]


def person(name):
    """One mesh with one material on a skeleton of about fifty bones, in two or three levels of detail."""
    clear()
    parts = load(f'{raw}/people/{name}/{name}.fbx')
    rig = next(o for o in parts if o.type == 'ARMATURE')
    mesh = max((o for o in parts if o.type == 'MESH'), key=lambda o: len(o.data.polygons))
    for o in parts:
        if o not in (rig, mesh):
            bpy.data.objects.remove(o)

    for named in [*mesh.vertex_groups, *rig.data.bones]:                 # children have a Bip02
        named.name = re.sub(r'^Bip\d+', 'Bip01', named.name)

    # The face does not move: its weights go to the head.
    head = mesh.vertex_groups['Bip01 Head'].index
    faces = {g.index for g in mesh.vertex_groups if is_face(g.name)}
    for v in mesh.data.vertices:
        extra = sum(g.weight for g in v.groups if g.group in faces)
        if extra:
            mesh.vertex_groups[head].add([v.index], extra, 'ADD')
    for g in [g for g in mesh.vertex_groups if is_face(g.name)]:
        mesh.vertex_groups.remove(g)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for bone in [b for b in rig.data.edit_bones if is_face(b.name)]:
        rig.data.edit_bones.remove(bone)
    bpy.ops.object.mode_set(mode='OBJECT')

    # Body, head and hair share one picture: two squares side by side and a small one.
    order = {'body': 0, 'head': 1, 'opacity': 2}
    cell = [next(v for k, v in order.items() if k in m.name.lower()) if m else 0 for m in mesh.data.materials]
    uv, wild = mesh.data.uv_layers[0].data, 0
    for poly in mesh.data.polygons:
        c = cell[poly.material_index]
        for i in poly.loop_indices:
            u, v = uv[i].uv
            if not (-0.02 <= u <= 1.02 and -0.02 <= v <= 1.02):
                wild += 1
                u, v = u % 1, v % 1
            uv[i].uv = ((u + c) / 2.5, v) if c < 2 else ((u * 0.5 + 2) / 2.5, 0.5 + v * 0.5)
    material = bpy.data.materials.new('person')
    mesh.data.materials.clear()
    mesh.data.materials.append(material)
    for poly in mesh.data.polygons:
        poly.material_index = 0

    hip = (rig.matrix_world @ rig.data.bones[PELVIS].matrix_local).translation.z
    top = max((mesh.matrix_world @ v.co).z for v in mesh.data.vertices)
    levels = [('near', 1.0), ('middle', 0.42), ('far', 0.12)]
    for level, ratio in levels:
        copy = mesh if ratio == 1 else mesh.copy()
        if ratio != 1:
            copy.data = mesh.data.copy()
            bpy.context.collection.objects.link(copy)
            shrink = copy.modifiers.new('shrink', 'DECIMATE')
            shrink.ratio = ratio
            copy.modifiers.move(len(copy.modifiers) - 1, 0)
            bpy.context.view_layer.objects.active = copy
            bpy.ops.object.modifier_apply(modifier='shrink')
        copy.name = copy.data.name = level
    bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb', export_format='GLB', export_animations=False, export_materials='NONE', export_yup=True,
                              export_skins=True, export_all_influences=False, export_morph=False, export_apply=False)
    print('PERSON', json.dumps({'name': name, 'hip': round(hip, 4), 'height': round(top, 3), 'wild': wild, 'triangles': len(mesh.data.polygons)}))


def poses(path, rate=SAMPLE):
    """Rotation of every bone relative to its parent for each sample, and where the pelvis is in the world."""
    objects = load(path)
    rig = next(o for o in objects if o.type == 'ARMATURE')
    bones = [b for b in rig.data.bones if not is_face(b.name)]
    first, last = (int(v) for v in rig.animation_data.action.frame_range)
    frames, step = [], bpy.context.scene.render.fps // rate
    for frame in range(first, last + 1, step):
        bpy.context.scene.frame_set(frame)
        turn = {}
        for b in bones:
            pose = rig.pose.bones[b.name]
            if b.name == PELVIS:
                whole = rig.matrix_world @ pose.matrix
                turn[b.name] = whole.to_quaternion()
                at = whole.translation.copy()
            elif b.parent:
                turn[b.name] = (pose.parent.matrix.inverted() @ pose.matrix).to_quaternion()
        frames.append((turn, at))
    for o in objects:
        bpy.data.objects.remove(o)
    return frames


WEIGHED = [PELVIS] + [f'Bip01 {side} {part}' for side in 'LR' for part in ('Thigh', 'Calf', 'UpperArm', 'Forearm')] + ['Bip01 Spine1', 'Bip01 Head']


def differ(a, b):
    return sum(1 - abs(a[0][n].dot(b[0][n])) for n in WEIGHED) + 4 * abs(a[1].z - b[1].z)


def stride(frames, rate):
    """A walk is recorded as exactly one pair of steps, so all of it is the loop."""
    start, last = frames[0][1], len(frames) - 1
    drift = frames[last][1] - start; drift.z = 0
    flat = Vector((start.x, start.y, 0))
    return [(turn, at - flat - drift * (k / last)) for k, (turn, at) in enumerate(frames)], drift.length / (last / rate), differ(frames[0], frames[last])


def loop(frames, shortest, longest, blend):
    """The stretch that ends the way it begins. Its end melts into what comes before its beginning."""
    best = None
    for i in range(blend, max(blend + 1, len(frames) - shortest), max(1, len(frames) // 60)):
        for j in range(i + shortest, min(i + longest, len(frames) - 1) + 1):
            score = differ(frames[i], frames[j]) + differ(frames[i - blend // 2], frames[j - blend // 2])
            if best is None or score < best[0] - 1e-6:
                best = (score, i, j)
    if best is None:
        best = (0, blend, len(frames) - 1)
    score, i, j = best
    # On the way, the walk is taken out: what is left moves on the spot.
    drift = (frames[j][1] - frames[i][1]); drift.z = 0
    result = []
    for k in range(i, j + 1):
        turn, at = {n: q.copy() for n, q in frames[k][0].items()}, frames[k][1].copy()
        share = max(0.0, (k - (j - blend)) / blend)
        at -= Vector((frames[i][1].x, frames[i][1].y, 0)) + drift * ((k - i) / (j - i))
        if share > 0:
            before = frames[i - (j - k)]
            for n in turn:
                other = before[0][n]
                turn[n] = turn[n].slerp(other if turn[n].dot(other) >= 0 else -other, share)
            there = before[1] - Vector((frames[i][1].x, frames[i][1].y, 0)) + drift * ((j - k) / (j - i))
            at = at.lerp(there, share)
        result.append((turn, at))
    return result, drift.length / ((j - i) / SAMPLE), score


# Name in the game: file, and the shortest and longest loop in seconds. 0 keeps the whole movement.
MOVES = {
    'm': {'idle': ('m_idle_neutral_01', 4, 8), 'breathe': ('m_idle_breathe_01', 3, 6), 'sit': ('m_sit_chair_idle_neutral_01', 4, 8), 'look': ('m_sit_chair_idle_look_around', 5, 9),
          'table': ('m_sit_table_idle_neutral_01', 4, 8), 'drink': ('m_drink_drinking', 0, 0), 'talk': ('m_gestic_talk_neutral_01', 5, 9), 'phone': ('m_cell_phone_textmessage', 4, 8),
          'picture': ('m_take_picture', 0, 0), 'crouch': ('m_crouch_idle', 3, 7), 'work': ('m_work_table', 5, 9), 'walk': ('m_walk_neutral', 0.8, 1.5), 'run': ('m_run_neutral', 0.5, 1.0), 'stroll': ('m_walk_stroll_01', 0.9, 1.9)},
    'f': {'idle': ('f_idle_neutral_01', 4, 8), 'breathe': ('f_idle_breathe_01', 3, 6), 'sit': ('f_sit_chair_idle_neutral_01', 4, 8), 'table': ('f_sit_table_idle_neutral_01', 4, 8), 'talk': ('f_gestic_talk_neutral_01', 5, 9),
          'work': ('f_work_table', 5, 9), 'phone': ('f_cell_phone_textmessage', 4, 8), 'walk': ('f_walk_neutral', 0.8, 1.5), 'run': ('f_run_neutral', 0.5, 1.0), 'stroll': ('f_walk_stroll_01', 0.9, 1.9)},
}


def moves():
    """Written as plain numbers: rotations relative to the parent, which fit every body of this family."""
    result = {}
    for kind, wanted in MOVES.items():
        for name, (file, shortest, longest) in wanted.items():
            clear()
            fast = 0 < longest < 2.5
            rate = 30 if fast else SAMPLE
            frames = poses(f'{raw}/moves/{file}.fbx', rate)
            if fast:
                frames, speed, score = stride(frames, rate)
            elif longest:
                frames, speed, score = loop(frames, round(shortest * SAMPLE), round(longest * SAMPLE), 8)
            else:
                start = frames[0][1]
                frames, speed, score = [(t, a - Vector((start.x, start.y, 0))) for t, a in frames[:SAMPLE * 9]], 0, 0
            tracks = {}
            for bone in frames[0][0]:
                last, values = None, []
                for turn, _ in frames:
                    q = turn[bone]
                    if last and last.dot(q) < 0:
                        q = -q
                    last = q
                    values += [round(v, 5) for v in (q.x, q.y, q.z, q.w)]
                tracks[bone] = values
            result[f'{kind}-{name}'] = {'rate': rate, 'frames': len(frames), 'speed': round(speed, 3), 'pelvis': [round(v, 4) for _, at in frames for v in at], 'tracks': tracks}
            print('MOVE', kind, name, len(frames), 'frames', round(speed, 2), 'm/s', 'loop error', round(score, 4), flush=True)
    with open(f'{out}/moves.json', 'w') as file:
        json.dump(result, file)


if mode == 'moves':
    moves()
else:
    person(rest[0])
