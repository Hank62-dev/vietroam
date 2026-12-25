"""Paints the opening of the game with Cycles: a loft in the late afternoon, grandfather's suitcase, and his notebook.

  blender -b --factory-startup --python scripts/assets/intro.py -- <raw> <prints> <gear.glb> <out> <shot> [width] [samples]

Shots: loft, case, cover, pages. Each one gives a picture and, for the slow camera of the browser, how far away everything is."""
import math, random, re, sys
import bpy
from mathutils import Euler, Matrix, Vector

raw, prints, gear, out, shot, *rest = sys.argv[sys.argv.index('--') + 1:]
WIDE, SAMPLES = int(rest[0]) if rest else 1920, int(rest[1]) if len(rest) > 1 else 160
HIGH = round(WIDE * 9 / 16)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
random.seed(4)

# ---------------------------------------------------------------- materials
def picture(path, data=False):
    image = bpy.data.images.load(path, check_existing=True)
    if data:
        image.colorspace_settings.name = 'Non-Color'
    return image


def surface(name, folder, scale, tint=(1, 1, 1), bump=1.0, sat=1.0):
    """A material from Poly Haven, laid on from three sides."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    out_ = n['Principled BSDF']
    at, size = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping')
    size.inputs['Scale'].default_value = (scale, scale, scale)
    l.new(at.outputs['Object'], size.inputs['Vector'])

    def tex(kind, data):
        t = n.new('ShaderNodeTexImage')
        t.image = picture(f'{raw}/polyhaven/surfaces/{folder}/{kind}.jpg', data)
        t.projection, t.projection_blend = 'BOX', 0.2
        l.new(size.outputs['Vector'], t.inputs['Vector'])
        return t
    colour, mix, hue = tex('Diffuse', False), n.new('ShaderNodeMix'), n.new('ShaderNodeHueSaturation')
    mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1
    hue.inputs['Saturation'].default_value = sat
    l.new(colour.outputs['Color'], hue.inputs['Color'])
    l.new(hue.outputs['Color'], mix.inputs[6])
    mix.inputs[7].default_value = (*tint, 1)
    l.new(mix.outputs[2], out_.inputs['Base Color'])
    arm, split = tex('arm', True), n.new('ShaderNodeSeparateColor')
    l.new(arm.outputs['Color'], split.inputs['Color'])
    l.new(split.outputs['Green'], out_.inputs['Roughness'])
    # Its relief comes from the picture itself: a normal map would need uvs.
    relief = n.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = 0.5 * bump, 0.02
    l.new(colour.outputs['Color'], relief.inputs['Height'])
    l.new(relief.outputs['Normal'], out_.inputs['Normal'])
    return m


def plain(name, color, rough=0.7, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal
    return m


def printed(name, file, rough=0.85, bump=0.15, through=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    t, relief, b = n.new('ShaderNodeTexImage'), n.new('ShaderNodeBump'), n['Principled BSDF']
    t.image = picture(f'{prints}/{file}.png')
    l.new(t.outputs['Color'], b.inputs['Base Color'])
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = bump, 0.002
    l.new(t.outputs['Color'], relief.inputs['Height'])
    l.new(relief.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = rough
    return m


FLOOR = surface('floor', 'weathered_planks', 0.55, (0.95, 0.72, 0.52), sat=1.1)
WOOD = surface('wood', 'weathered_planks', 0.9, (0.62, 0.40, 0.25), sat=1.1)
WALL = surface('wall', 'worn_plaster_wall', 0.42, (1.05, 1.0, 0.86))
TILES = surface('tiles', 'clay_roof_tiles', 0.6, (0.9, 0.75, 0.65))


# ---------------------------------------------------------------- things
def link(obj, material=None):
    if obj.name not in scene.collection.all_objects:
        scene.collection.objects.link(obj)
    if material:
        obj.data.materials.clear()
        obj.data.materials.append(material)
    return obj


def box(size, at, material, turn=(0, 0, 0), bevel=0.004):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    obj.location, obj.rotation_euler = at, turn
    if bevel:
        mod = obj.modifiers.new('b', 'BEVEL')
        mod.width, mod.segments = bevel, 2
    return link(obj, material)


def model(name, at, turn=0.0, scale=1.0, only=None):
    """A thing from Poly Haven, standing at a place."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f'{raw}/polyhaven/things/{name}/{name}.gltf')
    new = [o for o in bpy.data.objects if o not in before]
    if only:
        for o in [o for o in new if not only(o.name)]:
            new.remove(o)
            bpy.data.objects.remove(o)
    hold = bpy.data.objects.new(f'{name} holder', None)
    scene.collection.objects.link(hold)
    for o in new:
        if o.parent is None:
            o.parent = hold
    hold.location, hold.rotation_euler, hold.scale = at, turn if isinstance(turn, tuple) else (0, 0, turn), (scale,) * 3
    return new


def sheet(name, wide, high, material, shape, cuts=48):
    """Paper: `shape(u, v)` gives the height of each point, u and v from 0 to 1."""
    verts, faces, uvs = [], [], []
    rows = max(2, round(cuts * high / wide))
    for j in range(rows + 1):
        for i in range(cuts + 1):
            u, v = i / cuts, j / rows
            p = shape(u, v)
            verts.append(p if isinstance(p, tuple) else ((u - 0.5) * wide, (v - 0.5) * high, p))
            uvs.append((u, v))
    for j in range(rows):
        for i in range(cuts):
            a = j * (cuts + 1) + i
            faces.append((a, a + 1, a + cuts + 2, a + cuts + 1))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    layer = mesh.uv_layers.new(name='uv').data
    for poly in mesh.polygons:
        poly.use_smooth = True
        for i in poly.loop_indices:
            layer[i].uv = uvs[mesh.loops[i].vertex_index]
    obj = bpy.data.objects.new(name, mesh)
    return link(obj, material)


# ---------------------------------------------------------------- the loft: x to the right, y away, z up
W, D, WALLS, RIDGE = 4.6, 6.2, 1.55, 3.3
box((W + 0.4, D + 0.4, 0.05), (0, 0, -0.025), FLOOR, bevel=0)
box((0.12, D + 0.6, WALLS + 0.2), (-W / 2 - 0.06, 0, WALLS / 2 + 0.1), WALL, bevel=0)
box((0.12, D + 0.6, WALLS + 0.2), (W / 2 + 0.06, 0, WALLS / 2 + 0.1), WALL, bevel=0)
# The far gable, with an opening for the window
WIN = (0.35, 1.32, 0.98, 1.12)                                        # middle x and z, width, height


def gable(y):
    """A wall under the roof, in strips around the window."""
    x0, x1, z0, z1 = WIN[0] - WIN[2] / 2, WIN[0] + WIN[2] / 2, WIN[1] - WIN[3] / 2, WIN[1] + WIN[3] / 2
    top = lambda x: WALLS + (RIDGE - WALLS) * (1 - abs(x) / (W / 2)) + 0.16
    parts = [[(-W / 2, 0), (x0, 0), (x0, top(x0)), (0, top(0)) if x0 > 0 else (x0, top(x0)), (-W / 2, top(-W / 2))], [(x1, 0), (W / 2, 0), (W / 2, top(W / 2)), (x1, top(x1))],
             [(x0, 0), (x1, 0), (x1, z0), (x0, z0)], [(x0, z1), (x1, z1), (x1, top(x1))] + ([(0, top(0))] if x0 < 0 < x1 else []) + [(x0, top(x0))]]
    for part in parts:
        mesh = bpy.data.meshes.new('gable')
        verts = [(x, y, z) for x, z in part] + [(x, y + 0.14, z) for x, z in part]
        n = len(part)
        mesh.from_pydata(verts, [], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)])
        link(bpy.data.objects.new('gable', mesh), WALL)


gable(D / 2)
box((W + 0.4, 0.12, RIDGE), (0, -D / 2 - 0.06, RIDGE / 2), WALL, bevel=0)
slope, lean = math.hypot(W / 2, RIDGE - WALLS), math.atan2(RIDGE - WALLS, W / 2)
for side in (-1, 1):
    middle = Vector((side * W / 4, 0, (WALLS + RIDGE) / 2))
    normal = Vector((side * math.sin(lean), 0, math.cos(lean)))
    box((slope + 0.3, D + 0.4, 0.03), middle + normal * 0.13, TILES, (0, side * lean, 0), bevel=0)
    for k in range(7):                                                # rafters
        y = -D / 2 + 0.35 + k * (D - 0.7) / 6
        box((slope + 0.1, 0.07, 0.12), middle + normal * 0.0 + Vector((0, y, 0)), WOOD, (0, side * lean, 0), 0.008)
    for k in range(11):                                               # battens
        along = (k + 0.5) / 11 - 0.5
        box((0.05, D, 0.026), middle + normal * 0.075 + Vector((-side * math.cos(lean), 0, math.sin(lean))) * along * slope, WOOD, (0, side * lean, 0), 0.003)
box((0.12, D, 0.18), (0, 0, RIDGE - 0.07), WOOD, bevel=0.01)
box((W, 0.13, 0.15), (0, 1.5, WALLS + 0.72), WOOD, bevel=0.012)       # a tie beam
box((0.12, 0.12, RIDGE - WALLS - 0.8), (0, 1.5, (WALLS + RIDGE) / 2 + 0.32), WOOD, bevel=0.01)

# The window: a frame, bars, and two louvred shutters that stand open outside
x, z, w, h = WIN
y = D / 2
for dx in (-w / 2, w / 2):
    box((0.06, 0.2, h + 0.06), (x + dx, y + 0.05, z), WOOD, bevel=0.006)
for dz in (-h / 2, h / 2):
    box((w + 0.14, 0.24, 0.06), (x, y + 0.04, z + dz), WOOD, bevel=0.006)
for k in range(1, 6):
    box((0.018, 0.018, h), (x - w / 2 + w * k / 6, y + 0.09, z), plain('bar', (0.05, 0.045, 0.04), 0.5, 0.6), bevel=0.003)
GREEN = plain('shutter', (0.12, 0.2, 0.15), 0.6)
for side, open_ in ((-1, 1.95), (1, 1.15)):
    hinge = Matrix.Translation((x + side * w / 2, y + 0.16, z)) @ Matrix.Rotation(-side * open_ + (math.pi if side > 0 else 0), 4, 'Z')
    for size, at in [((0.05, 0.03, h), (0.025, 0, 0)), ((0.05, 0.03, h), (w / 2 - 0.025, 0, 0)), ((w / 2, 0.03, 0.06), (w / 4, 0, h / 2 - 0.03)), ((w / 2, 0.03, 0.06), (w / 4, 0, 0)), ((w / 2, 0.03, 0.06), (w / 4, 0, 0.03 - h / 2))]:
        box(size, (0, 0, 0), GREEN).matrix_world = hinge @ Matrix.Translation(at)
    for k in range(20):
        box((w / 2 - 0.08, 0.036, 0.007), (0, 0, 0), GREEN, bevel=0).matrix_world = hinge @ Matrix.Translation((w / 4, 0, -h / 2 + 0.08 + k * (h - 0.13) / 20)) @ Matrix.Rotation(0.7, 4, 'X')
# A thin curtain, moved by the wind
CLOTH = plain('curtain', (0.82, 0.76, 0.62), 0.9)
CLOTH.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 0.0
thin = CLOTH.node_tree.nodes.new('ShaderNodeBsdfTranslucent')
thin.inputs['Color'].default_value = (0.9, 0.78, 0.55, 1)
both = CLOTH.node_tree.nodes.new('ShaderNodeMixShader')
both.inputs[0].default_value = 0.55
CLOTH.node_tree.links.new(CLOTH.node_tree.nodes['Principled BSDF'].outputs[0], both.inputs[1])
CLOTH.node_tree.links.new(thin.outputs[0], both.inputs[2])
CLOTH.node_tree.links.new(both.outputs[0], CLOTH.node_tree.nodes['Material Output'].inputs['Surface'])
box((w + 0.5, 0.022, 0.022), (x, y - 0.09, z + h / 2 + 0.13), WOOD, bevel=0.005)
for left, wide in ((x - w / 2 - 0.18, 0.34), (x + w / 2 - 0.12, 0.30)):
    sheet('curtain', 1, 3, CLOTH, lambda u, v, left=left, wide=wide: (left + u * wide * (0.72 + 0.28 * v), y - 0.09 - 0.035 * math.sin(u * 27) * (0.5 + 0.5 * (1 - v)) - 0.10 * (1 - v) ** 2 * (0.6 + 0.4 * math.sin(u * 5)), z - h / 2 - 0.1 + v * (h + 0.22)), 40)

# What is kept up here, tidied by now
model('cardboard_box_01', (-1.92, 2.35, 0), 0.15, 1.25)
model('cardboard_box_01', (-1.95, 2.33, 0.43), -0.2, 1.0)
model('cardboard_box_01', (-1.9, 1.55, 0), 1.5, 1.1)
model('cardboard_box_01', (1.95, 2.55, 0), 1.45, 1.2)
model('wooden_stool_01', (1.62, 1.72, 0), 0.4)
model('vintage_oil_lamp', (1.62, 1.72, 0.44), 0.7, 0.62)

# A table under the slope of the roof, with the old map spread out
model('wooden_table_02', (1.78, 0.35, 0), math.pi / 2, 1.0)
MAP = printed('map', 'map', 0.9, 0.1)
sheet('map', 0.62, 0.72, MAP, lambda u, v: 0.006 + 0.004 * abs(math.sin(u * math.pi * 4)) + 0.003 * abs(math.sin(v * math.pi * 3)) + 0.03 * max(0, abs(u - 0.5) + abs(v - 0.5) - 0.86) * 4).matrix_world = Matrix.Translation((1.74, 0.30, 0.80)) @ Matrix.Rotation(math.pi / 2 + 0.12, 4, 'Z')
box((0.074, 0.155, 0.009), (1.62, 0.78, 0.808), plain('phone', (0.012, 0.012, 0.014), 0.12), (0, 0, 0.5), 0.004)

# Grandfather's corner, where the sun falls: suitcases, his hat, his backpack, his camera, and the notebook
CASE = Vector((-0.62, 0.95, 0))
gear_before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=gear)
worn = {re.sub(r'\W.*', '', o.name): o for o in bpy.data.objects if o not in gear_before and o.type == 'MESH'}
print('GEAR', {k: [round(v, 2) for v in o.dimensions] for k, o in worn.items()})


def stand(obj, at, turn):
    """Puts something down by its lowest point."""
    obj.data.transform(obj.matrix_world)
    obj.parent = None
    obj.matrix_world = Euler(turn).to_matrix().to_4x4()
    bpy.context.view_layer.update()
    corners = [obj.matrix_world @ v.co for v in obj.data.vertices]
    low, mid = min(c.z for c in corners), sum(corners, Vector()) / len(corners)
    obj.location = (at[0] - mid.x, at[1] - mid.y, at[2] - low)


for o in worn.values():                                               # colours come with each point
    m = plain(o.name, (1, 1, 1), 0.85)
    paint = m.node_tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name = o.data.color_attributes[0].name
    m.node_tree.links.new(paint.outputs['Color'], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    o.data.materials.clear()
    o.data.materials.append(m)
model('vintage_suitcase', CASE + Vector((-0.42, 0.42, 0.085)), (math.pi / 2, 0, 0.12), 1.0, lambda name: '_01_' in name or 'suitcase_01' in name)
stand(worn['pack'], (CASE.x + 0.74, CASE.y + 0.55, -0.055), (0.12, 0, math.pi + 0.35))
stand(worn['hat'], (CASE.x - 0.56, CASE.y + 0.44, -0.115), (0.10, 0.06, 0.4))
model('Camera_01', CASE + Vector((0.36, 0.04, 0)), -0.5, 1.0)

BOOK = CASE + Vector((-0.02, -0.36, 0.0))
LEATHER, PAGES, RIBBON = plain('leather', (0.10, 0.045, 0.02), 0.55), plain('pages', (0.66, 0.53, 0.33), 0.95), plain('ribbon', (0.42, 0.03, 0.02), 0.6)
COVER = printed('cover', 'cover', 0.5, 0.5)


def closed_book(at, turn, size=1.0):
    """27 by 36 cm of leather around thick paper, its cover up."""
    hold = Matrix.Translation(at) @ Euler(turn).to_matrix().to_4x4() @ Matrix.Scale(size, 4)
    for dims, spot, material, bevel in [((0.27, 0.36, 0.006), (0, 0, 0.003), LEATHER, 0.002), ((0.255, 0.345, 0.034), (0.004, 0, 0.023), PAGES, 0.003), ((0.27, 0.36, 0.006), (0, 0, 0.043), LEATHER, 0.0025), ((0.014, 0.36, 0.046), (-0.134, 0, 0.023), LEATHER, 0.006), ((0.012, 0.10, 0.001), (0.05, -0.215, 0.02), RIBBON, 0)]:
        box(dims, (0, 0, 0), material, bevel=bevel).matrix_world = hold @ Matrix.Translation(spot)
    top = sheet('cover', 0.268, 0.358, COVER, lambda u, v: 0.0466, 4)
    top.matrix_world = hold
    return hold


def open_book(at, turn):
    """Two halves of the block, curved towards the middle, with the open spread on top."""
    hold = Matrix.Translation(at) @ Euler(turn).to_matrix().to_4x4()
    swell = lambda u: 0.012 + 0.03 * (1 - math.exp(-u * 9)) * (1 - 0.35 * u * u)
    for side, file in ((-1, 'left'), (1, 'right')):
        page = printed(file, file, 0.9, 0.06)
        shape = lambda u, v, side=side: (lambda far: (side * far * 0.255, (v - 0.5) * 0.345, swell(far) + 0.0009 * math.sin(v * 9 + side)))(1 - u if side < 0 else u)
        sheet('page', 1, 1.34, page, shape, 60).matrix_world = hold
        for k in range(1, 9):                                         # the edges of the pages below
            sheet('below', 1, 1.34, PAGES, lambda u, v, side=side, k=k: (lambda far: (side * far * (0.255 + 0.0012 * k), (v - 0.5) * (0.345 + 0.0008 * (k % 3)), swell(far) - 0.0026 * k - 0.0002))(1 - u if side < 0 else u), 24).matrix_world = hold
        box((0.268, 0.36, 0.006), (0, 0, 0), LEATHER, bevel=0.002).matrix_world = hold @ Matrix.Translation((side * 0.136, 0, 0.0))
    return hold


# ---------------------------------------------------------------- An, from the people of the game
def person(move, frame, at, turn, hands):
    """In the pose of a recorded movement, with the hands led to where they should be."""
    base = f'{raw}/rocketbox/people/Male_Adult_10'
    old = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=f'{base}/Male_Adult_10.fbx')
    parts = [o for o in bpy.data.objects if o not in old]
    rig, mesh = next(o for o in parts if o.type == 'ARMATURE'), max((o for o in parts if o.type == 'MESH'), key=lambda o: len(o.data.polygons))
    old = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=f'{raw}/rocketbox/moves/{move}.fbx')
    donor = [o for o in bpy.data.objects if o not in old]
    other = next(o for o in donor if o.type == 'ARMATURE')
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    for o in (rig, mesh):
        o.animation_data_clear()
    # Bone by bone, parents first, as they are turned against their parent.
    for bone in rig.pose.bones:
        if bone.name not in other.pose.bones:
            continue
        there = other.pose.bones[bone.name]
        bone.rotation_mode = 'QUATERNION'
        if bone.parent is None:
            bone.matrix = there.matrix
        else:
            turned = (there.parent.matrix.inverted() @ there.matrix).to_quaternion()
            joint = (bone.parent.bone.matrix_local.inverted() @ bone.bone.matrix_local).to_translation()
            bone.matrix = bone.parent.matrix @ Matrix.LocRotScale(joint, turned, None)
        bpy.context.view_layer.update()
    for o in [*donor, *(p for p in parts if p.type == 'MESH' and p is not mesh)]:
        bpy.data.objects.remove(o)
    for slot in mesh.material_slots:                                  # what Rocketbox painted, in the colours An wears
        kind = next(k for k in ('body', 'head', 'opacity') if k in slot.material.name.lower())
        m = bpy.data.materials.new(kind)
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        t, b = n.new('ShaderNodeTexImage'), n['Principled BSDF']
        t.image = picture(f'{base}/m024_{kind}_color.tga')
        b.inputs['Roughness'].default_value = 0.75
        if kind == 'opacity':
            l.new(t.outputs['Alpha'], b.inputs['Alpha'])
        else:
            relief, bend = n.new('ShaderNodeTexImage'), n.new('ShaderNodeNormalMap')
            relief.image = picture(f'{base}/m024_{kind}_normal.tga', True)
            l.new(relief.outputs['Color'], bend.inputs['Color'])
            l.new(bend.outputs['Normal'], b.inputs['Normal'])
        l.new(t.outputs['Color'], b.inputs['Base Color'])
        if kind == 'body':                                            # the red of the jacket becomes khaki; skin is less red
            split, cloth, paint, khaki = n.new('ShaderNodeSeparateColor'), n.new('ShaderNodeMath'), n.new('ShaderNodeMix'), n.new('ShaderNodeMix')
            split.mode, paint.data_type, khaki.data_type, khaki.blend_type = 'HSV', 'RGBA', 'RGBA', 'MULTIPLY'
            away = n.new('ShaderNodeMath')
            away.operation, away.inputs[1].default_value = 'PINGPONG', 0.5
            cloth.operation, cloth.inputs[1].default_value = 'LESS_THAN', 0.028
            l.new(t.outputs['Color'], split.inputs['Color'])
            l.new(split.outputs[0], away.inputs[0])
            l.new(away.outputs[0], cloth.inputs[0])
            khaki.inputs['Factor'].default_value = 1
            l.new(split.outputs[2], khaki.inputs[6])
            khaki.inputs[7].default_value = (1.15, 0.95, 0.52, 1)
            l.new(cloth.outputs[0], paint.inputs['Factor'])
            l.new(t.outputs['Color'], paint.inputs[6])
            l.new(khaki.outputs[2], paint.inputs[7])
            l.new(paint.outputs[2], b.inputs['Base Color'])
        slot.material = m
    foot = lambda: min((mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world @ v.co).z for v in mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices)
    middle = (rig.matrix_world @ rig.pose.bones['Bip01 Pelvis'].matrix).translation
    rig.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Translation((-middle.x, -middle.y, 0)) @ rig.matrix_world
    bpy.context.view_layer.update()
    rig.location.z -= foot()
    for side, spot in hands.items():
        goal = bpy.data.objects.new('goal', None)
        scene.collection.objects.link(goal)
        goal.location = spot
        ik = rig.pose.bones[f'Bip01 {side} Forearm'].constraints.new('IK')
        ik.target, ik.chain_count = goal, 2
    bpy.context.view_layer.update()
    print('HANDS', {side: [round(v, 2) for v in (rig.matrix_world @ rig.pose.bones[f'Bip01 {side} Hand'].matrix).translation] for side in 'LR'})
    return rig, mesh


# ---------------------------------------------------------------- light: a low sun through the window, and a warm sky
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy, sun.data.angle, sun.data.color = 26, math.radians(0.7), (1.0, 0.62, 0.30)
scene.collection.objects.link(sun)
target = BOOK + Vector((0.04, 0.05, 0.0))
sun.rotation_euler = (target - Vector((WIN[0], D / 2, WIN[1] + 0.05))).to_track_quat('-Z', 'Y').to_euler()
sky = bpy.data.lights.new('window', 'AREA')
sky.shape, sky.size, sky.size_y, sky.energy, sky.color = 'RECTANGLE', w, h, 130, (1.0, 0.80, 0.58)
glow = bpy.data.objects.new('window', sky)
scene.collection.objects.link(glow)
glow.location, glow.rotation_euler = (x, y + 0.5, z), (math.pi / 2, 0, math.pi)
glow.rotation_euler = Vector((0, -1, 0)).to_track_quat('-Z', 'Y').to_euler()
glow.visible_camera = False
fill = bpy.data.lights.new('fill', 'AREA')
fill.size, fill.energy, fill.color = 3.0, 42, (0.75, 0.82, 1.0)
soft = bpy.data.objects.new('fill', fill)
scene.collection.objects.link(soft)
soft.location = (0, -2.6, 2.3)
soft.rotation_euler = (Vector((0, 1.5, 0.4)) - soft.location).to_track_quat('-Z', 'Y').to_euler()
world = bpy.data.worlds.new('sky')
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (1.0, 0.78, 0.50, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 2.2

# Air that shows the beams of the sun
if shot in ('loft', 'case'):
    air = box((W - 0.02, D - 0.02, RIDGE - 0.02), (0, 0, RIDGE / 2 + 0.005), plain('air', (1, 1, 1)), bevel=0)
    m = air.data.materials[0]
    m.node_tree.nodes.remove(m.node_tree.nodes['Principled BSDF'])
    dust = m.node_tree.nodes.new('ShaderNodeVolumeScatter')
    dust.inputs['Density'].default_value, dust.inputs['Anisotropy'].default_value = 0.045, 0.55
    m.node_tree.links.new(dust.outputs[0], m.node_tree.nodes['Material Output'].inputs['Volume'])

# ---------------------------------------------------------------- the four pictures
camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
scene.collection.objects.link(camera)
scene.camera = camera


def aim(at, look, lens, stop=None):
    camera.location = at
    camera.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    camera.data.lens, camera.data.clip_start = lens, 0.02
    if stop:
        camera.data.dof.use_dof, camera.data.dof.aperture_fstop, camera.data.dof.focus_distance = True, stop, (Vector(look) - Vector(at)).length


exposure = {'loft': 1.0, 'case': 0.9, 'cover': 0.9, 'pages': 0.1}[shot]
if shot == 'loft':
    closed_book(BOOK, (0, 0, 0.35))
    person('m_idle_neutral_01', 40, (0.52, -0.55, 0), math.pi + 0.25, {})
    model('wooden_broom', (-0.62, 2.78, 0.125), (-0.17, 0.05, 0.1))
    aim((-0.35, -2.75, 1.5), (-0.02, 1.6, 1.02), 26)
elif shot == 'case':
    closed_book(BOOK, (0, 0, 0.35))
    aim(CASE + Vector((0.16, -1.72, 0.90)), CASE + Vector((0.08, -0.12, 0.16)), 34, 5.6)
elif shot == 'cover':
    hold = closed_book(BOOK, (0, 0, 0.12))
    aim(BOOK + Vector((0.06, -0.42, 0.62)), BOOK + Vector((0.0, -0.005, 0.04)), 42, 6)
else:
    open_book(BOOK + Vector((0.05, -0.15, 0.004)), (0, 0, 0.05))
    aim(BOOK + Vector((0.06, -0.36, 0.72)), BOOK + Vector((0.05, -0.16, 0.03)), 38, 9)

scene.render.engine = 'CYCLES'
c = scene.cycles
c.device, c.samples, c.use_denoising, c.denoiser = 'CPU', SAMPLES, True, 'OPENIMAGEDENOISE'
c.adaptive_threshold, c.max_bounces, c.volume_bounces, c.sample_clamp_indirect = 0.03, 6, 0, 4
c.caustics_reflective = c.caustics_refractive = False
scene.render.resolution_x, scene.render.resolution_y = WIDE, HIGH
scene.view_settings.view_transform, scene.view_settings.look, scene.view_settings.exposure = 'AgX', 'AgX - Medium High Contrast', exposure
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = f'{out}/{shot}.png'
bpy.ops.render.render(write_still=True)

# How far away things are: white is near. One sample is enough.
flat = bpy.data.materials.new('depth')
flat.use_nodes = True
n, l = flat.node_tree.nodes, flat.node_tree.links
light, view, range_ = n.new('ShaderNodeEmission'), n.new('ShaderNodeCameraData'), n.new('ShaderNodeMapRange')
near, far = {'loft': (1.2, 6.5), 'case': (0.8, 4.5), 'cover': (0.45, 1.3), 'pages': (0.55, 1.1)}[shot]
for key, value in (('From Min', near), ('From Max', far), ('To Min', 1), ('To Max', 0)):
    range_.inputs[key].default_value = value
l.new(view.outputs['View Z Depth'], range_.inputs['Value'])
l.new(range_.outputs['Result'], light.inputs['Color'])
l.new(light.outputs[0], n['Material Output'].inputs['Surface'])
if shot in ('loft', 'case'):
    bpy.data.objects.remove(air)
bpy.context.view_layer.material_override = flat
camera.data.dof.use_dof = False
c.samples, c.use_denoising = 4, False
scene.render.resolution_x, scene.render.resolution_y = WIDE // 2, HIGH // 2
scene.view_settings.view_transform, scene.view_settings.look, scene.view_settings.exposure = 'Raw', 'None', 0
scene.render.filepath = f'{out}/{shot}-depth.png'
bpy.ops.render.render(write_still=True)
