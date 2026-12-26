"""Films the opening of the game with Cycles: An comes up to a loft in the late afternoon, finds grandfather's things, and opens his notebook.

  blender -b --factory-startup --python scripts/assets/intro.py -- <raw> <prints> <gear.glb> <out> <shot> [width] [samples] [from-to]

Still pictures: desk, case, book, pages, map. Each comes with how far away everything is, and what gets written also without the ink and with the order of its strokes.
Moving pictures: walk, open. They are written frame by frame, 24 to the second; frames that exist are kept, so that it can go on after a break."""
import math, os, random, re, sys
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
WALL = surface('wall', 'worn_plaster_wall', 0.42, (1.18, 1.02, 0.74), sat=0.8)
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

# His drawings, pinned to the wall and along a string under the beam; books on a shelf; a bulb
PAPER = [printed(f'drawing {k}', f'page{k}', 0.9, 0.05) for k in range(5)]


def pinned(k, at, turn, size=1.0, curl=0.02):
    sheet('drawing', 1, 1.34, PAPER[k % 5], lambda u, v: ((u - 0.5) * 0.27 * size, (v - 0.5) * 0.36 * size, curl * (1 - v) ** 2 + 0.006 * math.sin(u * 5 + k)), 12).matrix_world = Matrix.Translation(at) @ Euler(turn).to_matrix().to_4x4()
    pin = box((0.012, 0.012, 0.012), (0, 0, 0), plain('pin', (0.5, 0.04, 0.03), 0.3), bevel=0.004)
    pin.matrix_world = Matrix.Translation(at) @ Euler(turn).to_matrix().to_4x4() @ Matrix.Translation((0, 0.16 * size, 0.006))


for k, (px, pz, tilt) in enumerate([(-0.62, 1.62, 0.04), (-0.98, 1.50, -0.05), (-0.66, 1.18, -0.03), (-1.34, 1.38, 0.06), (1.22, 1.55, -0.05), (1.56, 1.36, 0.05), (1.20, 1.14, 0.03)]):
    pinned(k, (px, D / 2 - 0.012, pz), (math.pi / 2, tilt, 0), 1.0)
for k in range(6):
    pinned(k + 2, (-1.45 + k * 0.42, 1.43, WALLS + 0.44 - 0.03 * math.sin(k * math.pi / 5)), (math.pi / 2, 0.03 * math.sin(k * 2.3), 0.05 * math.sin(k * 1.7)), 0.86, 0.05)
SPINES = [plain(f'spine {k}', c, 0.7) for k, c in enumerate([(0.28, 0.06, 0.04), (0.05, 0.13, 0.12), (0.36, 0.24, 0.09), (0.08, 0.09, 0.17), (0.42, 0.36, 0.26), (0.16, 0.08, 0.04)])]
for level in (0.32, 0.68, 1.04):
    box((0.26, 1.3, 0.024), (-W / 2 + 0.14, 0.55, level), WOOD, bevel=0.004)
    along = -0.06
    while along < 1.12 and level < 1.0:
        thick, high = random.uniform(0.018, 0.05), random.uniform(0.19, 0.27)
        lean_ = 0.0 if random.random() < 0.8 else 0.12
        box((0.16, thick, high), (-W / 2 + 0.15 + random.uniform(0, 0.02), along, level + 0.012 + high / 2), random.choice(SPINES), (lean_, 0, 0), 0.003)
        along += thick + 0.003 + lean_ * 0.12
for y_ in (-0.07, 1.17):
    box((0.24, 0.03, 1.1), (-W / 2 + 0.14, y_, 0.55), WOOD, bevel=0.004)
box((0.005, 0.005, 0.5), (0.1, 0.7, RIDGE - 0.4), plain('wire', (0.02, 0.02, 0.02)), bevel=0)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035, location=(0.1, 0.7, RIDGE - 0.68))
link(bpy.context.object, plain('bulb', (0.7, 0.62, 0.5), 0.1))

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


THICK, LEAVES = 0.05, 7
swell = lambda u: 0.007 + 0.017 * (1 - math.exp(-u * 9)) * (1 - 0.35 * u * u)
rise = lambda t, a, b: (lambda x: x * x * (3 - 2 * x))(min(max((t - a) / (b - a), 0), 1))


def book(at, turn, t, right='right', written=True):
    """The notebook at a moment of its opening, 0 shut to 1 open: it opens in the middle, then the wind turns the pages up to the map. Its spine lies at `at`."""
    made, hold = [], Matrix.Translation(at) @ Euler(turn).to_matrix().to_4x4()
    keep = lambda obj, where=Matrix(): (made.append(obj), setattr(obj, 'matrix_world', hold @ where))[0]
    half = math.pi * rise(t, 0.05, 0.44)
    about = Matrix.Translation((0, 0, THICK / 2)) @ Matrix.Rotation(half - math.pi, 4, 'Y') @ Matrix.Translation((0, 0, -THICK / 2))
    turned = [math.pi * rise(t, 0.36 + 0.055 * k, 0.62 + 0.055 * k) for k in range(LEAVES)]
    face = lambda name: printed(name, name, 0.9, 0.06)

    def leaf(far, v, angle, rest, sag=0.0):
        """A point of a sheet that has turned by `angle`; it trails behind near its free edge."""
        a = min(max(angle - sag * math.sin(angle) * far, 0), math.pi)
        lie = swell(far) + rest
        flat = 1 - math.sin(a)
        reach = far * 0.255
        return (math.cos(a) * reach, (v - 0.5) * 0.345, lie * flat + math.sin(a) * reach * (1 - 0.18 * sag * far) + 0.012 * math.sin(a))

    def page(name, side, angle, rest, sag=0.0, where=Matrix(), cuts=44):
        # Seen from above, the sheet on the left runs from its edge to the spine.
        keep(sheet('page', 1, 1.34, face(name), lambda u, v: leaf(1 - u if side < 0 else u, v, angle, rest, sag), cuts), where)
    # The right half stays; the left one swings over with the cover.
    keep(box((0.268, 0.36, 0.006), (0, 0, 0), LEATHER, bevel=0.002), Matrix.Translation((0.136, 0, 0.0)))
    keep(box((0.268, 0.36, 0.006), (0, 0, 0), LEATHER, bevel=0.002), about @ Matrix.Translation((-0.136, 0, 0.0)))
    top = sheet('cover', 1, 1.34, COVER, lambda u, v: (-u * 0.268, (v - 0.5) * 0.358, -0.0034), 4)
    keep(top, about)
    back = Matrix.Translation((0, 0, THICK / 2 * math.sin(half / 2 + math.pi / 2) ** 2 - 0.002)) @ Matrix.Rotation(math.pi / 2 - half / 2 if half < math.pi else 0, 4, 'Y')
    keep(box((THICK + 0.006, 0.36, 0.006), (0, 0, 0), LEATHER, bevel=0.0025), back)
    keep(box((0.012, 0.10, 0.001), (0, 0, 0), RIBBON, bevel=0), Matrix.Translation((0.07, -0.215, 0.012)))
    for side, where in ((-1, about), (1, Matrix())):
        for k in range(1, 9):                                         # the edges of the pages below
            keep(sheet('below', 1, 1.34, PAGES, lambda u, v, side=side, k=k: (lambda far: (side * far * (0.255 + 0.0012 * k), (v - 0.5) * (0.345 + 0.0008 * (k % 3)), max(swell(far) - 0.0026 * k, 0.0032)))(1 - u if side < 0 else u), 24), where)
    page('page0', -1, math.pi, 0, where=about)
    page(right, 1, 0, 0)
    for k, angle in enumerate(turned):
        if t > 0.06:
            last = k == LEAVES - 1
            up, down = 0.0004 * (LEAVES - k), 0.0004 * (k + 1)
            rest = up + (down - up) * angle / math.pi
            page(('left' if written else 'left-blank') if last else f'page{(k + 1) % 5}', -1, max(angle - 0.005, 0), rest - 0.0002 * math.cos(angle), 0.9)
            page(f'page{(k * 2 + 1) % 5}', 1, min(angle + 0.005, math.pi), rest + 0.0002 * math.cos(angle), 0.9)
    return made


# ---------------------------------------------------------------- An, from the people of the game
def person(moves):
    """An, and a function that puts them into the pose of a frame of one recorded movement, or between two."""
    base = f'{raw}/rocketbox/people/Male_Adult_10'
    old = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=f'{base}/Male_Adult_10.fbx')
    parts = [o for o in bpy.data.objects if o not in old]
    rig, mesh = next(o for o in parts if o.type == 'ARMATURE'), max((o for o in parts if o.type == 'MESH'), key=lambda o: len(o.data.polygons))
    donors = {}
    for move in moves:
        old = set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=f'{raw}/rocketbox/moves/{move}.fbx')
        new = [o for o in bpy.data.objects if o not in old]
        donors[move] = next(o for o in new if o.type == 'ARMATURE')
        for o in new:
            o.hide_render = True
    for o in (rig, mesh):
        o.animation_data_clear()
    for o in [p for p in parts if p.type == 'MESH' and p is not mesh]:
        bpy.data.objects.remove(o)

    def turns(move, frame):
        other = donors[move]
        scene.frame_set(int(frame), subframe=frame % 1)
        return {b.name: (b.matrix.copy() if b.parent is None else (b.parent.matrix.inverted() @ b.matrix).to_quaternion()) for b in other.pose.bones}
    start = rig.matrix_world.copy()

    def pose(at, turn, one, two=None, share=0.0):
        a, b = turns(*one), turns(*two) if two else None
        rig.matrix_world = start
        # Bone by bone, parents first, as they are turned against their parent.
        for bone in rig.pose.bones:
            if bone.name not in a:
                continue
            bone.rotation_mode = 'QUATERNION'
            if bone.parent is None:
                bone.matrix = a[bone.name].lerp(b[bone.name], share) if b else a[bone.name]
            else:
                turned = a[bone.name].slerp(b[bone.name], share) if b else a[bone.name]
                joint = (bone.parent.bone.matrix_local.inverted() @ bone.bone.matrix_local).to_translation()
                bone.matrix = bone.parent.matrix @ Matrix.LocRotScale(joint, turned, None)
            bpy.context.view_layer.update()
        middle = (rig.matrix_world @ rig.pose.bones['Bip01 Pelvis'].matrix).translation
        rig.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Translation((-middle.x, -middle.y, 0)) @ start
        bpy.context.view_layer.update()
        shape = mesh.evaluated_get(bpy.context.evaluated_depsgraph_get())
        rig.location.z -= min((shape.matrix_world @ v.co).z for v in shape.data.vertices)
        bpy.context.view_layer.update()
    pose.donors = donors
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
    return pose


# ---------------------------------------------------------------- light: a low sun through the window, and a warm sky
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy, sun.data.angle, sun.data.color = 30, math.radians(0.7), (1.0, 0.64, 0.32)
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
fill.size, fill.energy, fill.color = 3.0, 60, (1.0, 0.86, 0.70)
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
if shot in ('walk', 'case', 'desk'):
    air = box((W - 0.02, D - 0.02, RIDGE - 0.02), (0, 0, RIDGE / 2 + 0.005), plain('air', (1, 1, 1)), bevel=0)
    m = air.data.materials[0]
    m.node_tree.nodes.remove(m.node_tree.nodes['Principled BSDF'])
    dust = m.node_tree.nodes.new('ShaderNodeVolumeScatter')
    dust.inputs['Density'].default_value, dust.inputs['Anisotropy'].default_value = 0.03, 0.6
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


exposure = {'walk': 1.25, 'desk': 1.1, 'case': 1.0, 'book': 0.8, 'open': 0.8, 'pages': 0.1, 'map': 0.1}[shot]
SPINE, BOOK_TURN = BOOK + Vector((-0.10, -0.06, 0.004)), (0, 0, 0.06)
FRAMES = {'walk': 156, 'open': 104}.get(shot, 1)
moment = lambda frame: None

if shot in ('walk', 'case', 'desk'):
    lying = book(BOOK + Vector((-0.12, 0, 0.003)), (0, 0, 0.35), 0)
if shot == 'walk':
    model('wooden_broom', (-1.62, 2.78, 0.125), (-0.17, 0.05, 0.1))
    pose = person(['m_walk_stroll_01', 'm_idle_neutral_01'])
    aim((-0.35, -2.75, 1.42), (-0.02, 1.6, 1.0), 25)
    donor = pose.donors['m_walk_stroll_01']
    first, last = donor.animation_data.action.frame_range
    pelvis = []
    for f in (first, last):
        scene.frame_set(int(f))
        pelvis.append((donor.matrix_world @ donor.pose.bones['Bip01 Pelvis'].matrix).translation.copy())
    pace = (pelvis[1] - pelvis[0]).xy.length / (last - first)
    print('GEAR walk', first, last, 'step', pace, scene.render.fps, 'idle', *pose.donors['m_idle_neutral_01'].animation_data.action.frame_range)
    RATE, STOP = 30 / 24, 92                                          # recorded at 30 to the second
    speed = (pace if pace > 0.002 else 0.0345) * RATE
    end = Vector((0.60, -0.35, 0))
    way = Vector((0.10, 1, 0)).normalized()

    def moment(frame):
        slow = rise(frame, STOP - 14, STOP + 10)
        gone = speed * min(frame, STOP) - speed * STOP
        pose(end + way * gone, math.pi + 0.10 + 0.22 * rise(frame, STOP - 6, STOP + 34), ('m_walk_stroll_01', first + (min(frame, STOP + 8) * RATE) % (last - first)), ('m_idle_neutral_01', 20 + frame * RATE), slow)
elif shot == 'desk':
    aim((1.02, -0.62, 1.22), (1.66, 0.42, 0.80), 40, 4)
    model('Camera_01', (1.60, 0.20, 0.79), 2.3, 1.0)
    for k, (px, py, tilt) in enumerate([(1.52, 0.52, 0.3), (1.80, 0.62, -0.25), (1.86, 0.30, 0.15), (1.48, 0.02, -0.5)]):
        sheet('drawing', 1, 1.34, PAPER[k], lambda u, v, k=k: ((u - 0.5) * 0.24, (v - 0.5) * 0.32, 0.018 * max(0, abs(u - 0.5) + abs(v - 0.5) - 0.7) * 3 + 0.0015 * k), 20).matrix_world = Matrix.Translation((px, py, 0.812)) @ Matrix.Rotation(tilt - 1.2, 4, 'Z')
    for k, (px, py, tilt, tone) in enumerate([(1.42, 0.24, 0.5, (0.45, 0.05, 0.03)), (1.70, 0.40, -0.7, (0.05, 0.10, 0.22)), (1.45, 0.30, 0.8, (0.5, 0.33, 0.05))]):
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0042, depth=0.15, location=(px, py, 0.822), rotation=(math.pi / 2, 0, tilt))
        link(bpy.context.object, plain(f'pencil {k}', tone, 0.35))
        bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.0042, radius2=0.0006, depth=0.02, location=Vector((px, py, 0.822)) + Vector((math.sin(tilt), -math.cos(tilt), 0)) * 0.085, rotation=(math.pi / 2, 0, tilt))
        link(bpy.context.object, plain('pencil wood', (0.62, 0.42, 0.22), 0.8))
    model('vintage_oil_lamp', (1.92, 0.86, 0.79), 0.7, 0.62)
    low = bpy.data.lights.new('low', 'SPOT')
    low.energy, low.color, low.spot_size, low.spot_blend, low.shadow_soft_size = 210, (1.0, 0.62, 0.30), 0.55, 0.35, 0.03
    lamp = bpy.data.objects.new('low', low)
    scene.collection.objects.link(lamp)
    lamp.location = (0.30, 2.7, 1.75)
    lamp.rotation_euler = (Vector((1.68, 0.36, 0.8)) - lamp.location).to_track_quat('-Z', 'Y').to_euler()
elif shot == 'case':
    aim(CASE + Vector((0.16, -1.72, 0.90)), CASE + Vector((0.08, -0.12, 0.16)), 34, 5.6)
elif shot == 'map':
    book(SPINE, BOOK_TURN, 1, 'right')
    aim(SPINE + Vector((0.135, -0.13, 0.56)), SPINE + Vector((0.13, -0.030, 0.02)), 44, 11)
else:
    shown = book(SPINE, BOOK_TURN, {'book': 0, 'open': 0, 'pages': 1}[shot], 'right-blank')
    aim(SPINE + Vector((0.01, -0.22, 0.72)), SPINE + Vector((0.0, -0.012, 0.02)), 36, 11)

    def moment(frame):
        global shown
        if shot != 'open':
            return
        for o in shown:
            mesh = o.data
            bpy.data.objects.remove(o)
            bpy.data.meshes.remove(mesh)
        t = frame / (FRAMES - 1)
        shown = book(SPINE, BOOK_TURN, t, 'right-blank', False)
        scene.view_settings.exposure = 0.8 + (0.1 - 0.8) * rise(t, 0.08, 0.5)

scene.render.engine = 'CYCLES'
c = scene.cycles
c.device, c.samples, c.use_denoising, c.denoiser = 'CPU', SAMPLES, True, 'OPENIMAGEDENOISE'
c.adaptive_threshold, c.max_bounces, c.volume_bounces, c.sample_clamp_indirect = 0.03, 6, 0, 4
c.caustics_reflective = c.caustics_refractive = False
scene.render.resolution_x, scene.render.resolution_y = WIDE, HIGH
scene.render.use_persistent_data = shot == 'walk'
scene.view_settings.view_transform, scene.view_settings.look, scene.view_settings.exposure = 'AgX', 'AgX - Medium High Contrast', exposure
scene.render.image_settings.file_format = 'PNG'
if FRAMES > 1:
    begin, end_ = (int(v) for v in (rest[2] if len(rest) > 2 else f'0-{FRAMES - 1}').split('-'))
    os.makedirs(f'{out}/{shot}', exist_ok=True)
    every = int(rest[3]) if len(rest) > 3 else 1
    for frame in range(begin, end_ + 1, every):
        path = f'{out}/{shot}/{frame:04d}.png'
        if os.path.exists(path):
            continue
        moment(frame)
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
    sys.exit()


def swap(names):
    """Puts other prints on the pages, without moving anything."""
    for m in bpy.data.materials:
        for a, b in names.items():
            if m.name.split('.')[0] == a:
                next(n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE').image = picture(f'{prints}/{b}.png')


scene.render.filepath = f'{out}/{shot}.png'
bpy.ops.render.render(write_still=True)
INK = {'pages': 'left', 'map': 'right'}.get(shot)
if INK:
    swap({INK: f'{INK}-blank'})
    scene.render.filepath = f'{out}/{shot}-blank.png'
    bpy.ops.render.render(write_still=True)
    # When each stroke is written, as a shade of grey on the page.
    page = next(m for m in bpy.data.materials if m.name.split('.')[0] == INK)
    kept = [(o, [s.material for s in o.material_slots]) for o in bpy.data.objects if o.type == 'MESH']
    order, dark = bpy.data.materials.new('order'), bpy.data.materials.new('dark')
    for m, source in ((order, f'{INK}-order'), (dark, None)):
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        shine = n.new('ShaderNodeEmission')
        shine.inputs['Color'].default_value = (1, 1, 1, 1)
        if source:
            t = n.new('ShaderNodeTexImage')
            t.image = picture(f'{prints}/{source}.png', True)
            l.new(t.outputs['Color'], shine.inputs['Color'])
        l.new(shine.outputs[0], n['Material Output'].inputs['Surface'])
    for o, _ in kept:
        for s_ in o.material_slots:
            s_.material = order if s_.material is page else dark

view = scene.view_settings


def flat_picture(name, width):
    camera.data.dof.use_dof = False
    c.samples, c.use_denoising = 8, False
    scene.render.resolution_x, scene.render.resolution_y = width, round(width * 9 / 16)
    view.view_transform, view.look, view.exposure = 'Raw', 'None', 0
    scene.render.filepath = f'{out}/{name}.png'
    bpy.ops.render.render(write_still=True)


if INK:
    flat_picture(f'{shot}-order', WIDE)
    for o, old in kept:
        for s_, m in zip(o.material_slots, old):
            s_.material = m

# How far away things are: white is near.
flat = bpy.data.materials.new('depth')
flat.use_nodes = True
n, l = flat.node_tree.nodes, flat.node_tree.links
light, seen, range_ = n.new('ShaderNodeEmission'), n.new('ShaderNodeCameraData'), n.new('ShaderNodeMapRange')
near, far = {'desk': (0.6, 3.2), 'case': (0.8, 4.5), 'book': (0.55, 1.1), 'pages': (0.55, 1.1), 'map': (0.4, 0.9)}[shot]
for key, value in (('From Min', near), ('From Max', far), ('To Min', 1), ('To Max', 0)):
    range_.inputs[key].default_value = value
l.new(seen.outputs['View Z Depth'], range_.inputs['Value'])
l.new(range_.outputs['Result'], light.inputs['Color'])
l.new(light.outputs[0], n['Material Output'].inputs['Surface'])
if shot in ('case', 'desk'):
    bpy.data.objects.remove(air)
bpy.context.view_layer.material_override = flat
flat_picture(f'{shot}-depth', WIDE // 2)
