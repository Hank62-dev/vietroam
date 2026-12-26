"""Models twigs, fronds and flowers and photographs them flat, with holes: trees and hedges are put together from such cards.

  blender -b --factory-startup --python scripts/assets/foliage.py -- <out>

Each card is a square metre-like world of its own: x to the right, y up on the card, z towards the camera."""
import math, random, sys
import bpy
from mathutils import Vector

out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'; scene.cycles.samples = 40; scene.cycles.device = 'CPU'
scene.render.film_transparent = True; scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format, scene.render.image_settings.color_mode = 'PNG', 'RGBA'
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.95, 0.98, 1, 1); world.node_tree.nodes['Background'].inputs[1].default_value = 1.05
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 0.55; sun.data.angle = 0.6; sun.rotation_euler = (0.35, -0.2, 0); scene.collection.objects.link(sun)
camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera')); camera.data.type = 'ORTHO'; camera.location = (0, 0, 5); scene.collection.objects.link(camera); scene.camera = camera

material = bpy.data.materials.new('leaf'); material.use_nodes = True
nodes = material.node_tree; shader = next(n for n in nodes.nodes if n.type == 'BSDF_PRINCIPLED'); shader.inputs['Roughness'].default_value = 0.75; shader.inputs['Specular IOR Level'].default_value = 0.15
colour = nodes.nodes.new('ShaderNodeVertexColor'); colour.layer_name = 'Color'; nodes.links.new(colour.outputs[0], shader.inputs['Base Color'])
verts, faces, paints = [], [], []


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def leaf(at, angle, long, wide, color, tip=1.6, lift=0.25, fold=0.35, droop=0.0, vein=0.75, steps=9, roll=0.0):
    """A leaf from its stalk to its tip, folded along the middle, with veins."""
    ahead, side = Vector((math.cos(angle), math.sin(angle), 0)), Vector((-math.sin(angle), math.cos(angle), 0))
    base = len(verts)
    tint = random.uniform(0.82, 1.18); warm = random.uniform(-0.012, 0.02)
    for i in range(steps + 1):
        t = i / steps; w = wide * math.sin(math.pi * min(t ** (1 / tip) * 0.985 + 0.015, 1)) ** 0.8 if 0 < i < steps else 0.0
        middle = Vector(at) + ahead * long * t + Vector((0, 0, lift * long * t - droop * long * t * t))
        for k, s in enumerate((-1, -0.5, 0, 0.5, 1)):
            point = middle + side * (w * s) + Vector((0, 0, abs(s) * w * fold + s * w * roll))
            verts.append(tuple(point))
            c = mix(color, tuple(min(v * 1.5 + 0.012, 1) for v in color), (1 - vein) * 1.2 if s == 0 else 0.12 * (i % 2))
            paints.append((max(c[0] * tint + warm, 0), c[1] * tint, max(c[2] * tint, 0), 1))
    for i in range(steps):
        for k in range(4):
            a = base + i * 5 + k
            faces.append((a, a + 1, a + 6, a + 5))


def stem(points, radius, color):
    base = len(verts)
    for i, p in enumerate(points):
        ahead = (Vector(points[min(i + 1, len(points) - 1)]) - Vector(points[max(i - 1, 0)])).normalized(); side = Vector((-ahead.y, ahead.x, 0)).normalized(); r = radius * (1 - 0.6 * i / len(points))
        for k in range(5):
            angle = k / 4 * math.pi
            verts.append(tuple(Vector(p) + side * math.cos(angle) * r + Vector((0, 0, math.sin(angle) * r)))); paints.append((*color, 1))
    for i in range(len(points) - 1):
        for k in range(4):
            a = base + i * 5 + k; faces.append((a, a + 1, a + 6, a + 5))


def shoot(name, width, height, view):
    """Takes the picture and clears the table."""
    global verts, faces, paints
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update()
    paint = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(paints):
        paint.data[i].color = c
    for poly in mesh.polygons:
        poly.use_smooth = True
    obj = bpy.data.objects.new(name, mesh); mesh.materials.append(material); scene.collection.objects.link(obj)
    x, y, size = view
    camera.location = (x, y, 5); camera.data.ortho_scale = size
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.filepath = f'{out}/{name}.png'; bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(obj); verts, faces, paints = [], [], []
    print('CARD', name)


GREEN, DEEP, LIGHT, WOOD = (0.045, 0.125, 0.018), (0.022, 0.075, 0.014), (0.11, 0.21, 0.03), (0.10, 0.065, 0.04)

# Twig of a shade tree: a stem that forks, leaves all around it
random.seed(4)
def branch(at, angle, long, depth):
    points = [Vector(at)]; heading = angle
    for i in range(6):
        heading += random.uniform(-0.16, 0.16); points.append(points[-1] + Vector((math.cos(heading), math.sin(heading), random.uniform(-0.05, 0.12))) * long / 6)
    stem(points, 0.008 * (depth + 1), WOOD)
    for i, p in enumerate(points[1:], 1):
        for s in (-1, 1):
            leaf(p, heading + s * random.uniform(0.6, 1.25), random.uniform(0.15, 0.22), random.uniform(0.042, 0.06), mix(DEEP, LIGHT, random.random() ** 1.6), lift=random.uniform(-0.2, 0.45))
        if depth and i in (1, 2, 4):
            for s in (-1, 1):
                branch(p, heading + s * random.uniform(0.6, 1.0), long * 0.6 * (1.1 - i * 0.1), depth - 1)
    leaf(points[-1], heading, 0.21, 0.055, LIGHT)
branch((0, -0.46, 0), math.pi / 2, 0.72, 1)
shoot('broad', 512, 512, (0, 0.02, 1.06))

# Bougainvillea: small leaves, and bracts in threes that look like paper
random.seed(11)
for k in range(15):
    angle = random.uniform(0, math.tau); start = Vector((random.uniform(-0.18, 0.18), random.uniform(-0.18, 0.18), 0)); points = [start]
    for i in range(6):
        angle += random.uniform(-0.3, 0.3); points.append(points[-1] + Vector((math.cos(angle), math.sin(angle), 0.1)) * 0.055)
    stem(points, 0.005, WOOD)
    for p in points:
        for j in range(2):
            leaf(p, random.uniform(0, math.tau), random.uniform(0.07, 0.10), random.uniform(0.026, 0.036), mix(DEEP, LIGHT, random.random()), tip=1.2)
    for p in points[2:]:
        for j in range(random.randint(1, 3)):
            at = p + Vector((random.uniform(-0.05, 0.05), random.uniform(-0.05, 0.05), 0.06 + random.random() * 0.05)); turn = random.uniform(0, math.tau); pink = random.choice([(0.62, 0.02, 0.20), (0.72, 0.045, 0.28), (0.52, 0.012, 0.16)])
            for s in range(3):
                leaf(at, turn + s * math.tau / 3, 0.05, 0.022, pink, tip=1.1, lift=0.7, vein=0.6, steps=6)
            leaf(at + Vector((0, 0, 0.03)), turn, 0.012, 0.005, (0.85, 0.8, 0.55), steps=3)
shoot('bougainvillea', 512, 512, (0, 0, 0.98))

# Clipped hedge: many small, glossy leaves without a gap
random.seed(7)
for k in range(620):
    r, angle = 0.44 * math.sqrt(random.random()), random.uniform(0, math.tau)
    leaf((r * math.cos(angle), r * math.sin(angle), random.uniform(0, 0.12)), random.uniform(0, math.tau), random.uniform(0.055, 0.085), random.uniform(0.018, 0.027), mix(DEEP, LIGHT, random.random() ** 1.3), tip=1.2, lift=random.uniform(-0.2, 0.7), steps=6)
shoot('hedge', 512, 512, (0, 0, 1.0))

# Tip of a frangipani: a wheel of long leaves and a bunch of flowers
random.seed(21)
for k in range(17):
    leaf((0, 0, 0.01 * k), k * 2.4 + random.uniform(-0.12, 0.12), random.uniform(0.36, 0.46), random.uniform(0.05, 0.062), mix(GREEN, LIGHT, random.random()), tip=1.05, lift=0.1 + k * 0.03, droop=0.15, vein=0.35, steps=12)
for k in range(9):
    at = Vector((random.uniform(-0.12, 0.12), random.uniform(-0.12, 0.12), 0.36 + 0.02 * k)); turn = random.uniform(0, math.tau)
    for s in range(5):
        base = len(verts); leaf(at, turn + s * math.tau / 5, 0.062, 0.022, (0.86, 0.84, 0.76), tip=0.75, lift=0.35, fold=0.1, vein=1, steps=7, roll=0.35)
        for i in range(base, len(verts)):
            near = max(1 - (Vector(verts[i]) - at).length / 0.036, 0); paints[i] = (*mix(paints[i][:3], (0.92, 0.55, 0.04), min(near * 1.4, 1)), 1)
shoot('frangipani', 512, 512, (0, 0, 0.98))

# Coconut frond, 4 to 1: the rib from left to right, long narrow leaflets on both sides, a few of them torn or dry
random.seed(33)
rib = [Vector((-2 + 4 * i / 40, 0.03 * math.sin(i * 0.12), 0.05)) for i in range(41)]
stem(rib, 0.030, (0.24, 0.25, 0.07))
for i in range(92):
    t = 0.09 + 0.91 * i / 91; x = -2 + 4 * t
    for s in (-1, 1):
        if random.random() < 0.035:
            continue
        long = 0.60 * math.sin(math.pi * min(0.13 + t * 0.80, 1)) ** 0.7; lean = 1.18 - 0.62 * t + random.uniform(-0.07, 0.07)
        dry = random.random() < 0.05
        leaf((x + random.uniform(-0.01, 0.01), 0.03 * math.sin(t * 4.8), 0.05), s * lean, long * random.uniform(0.88, 1.05), 0.0165, (0.30, 0.22, 0.09) if dry else mix(DEEP, LIGHT, 0.15 + 0.6 * random.random()), tip=0.55, lift=random.uniform(-0.1, 0.12), fold=0.6, vein=0.45, steps=10)
shoot('palm', 2048, 512, (0, 0, 4.04))

# Tufts of grass from the side
random.seed(40)
for k in range(150):
    x = random.gauss(0, 0.34); high = random.uniform(0.35, 0.85) * (1 - abs(x) * 0.5)
    leaf((x, -0.02, random.uniform(-0.1, 0.1)), math.pi / 2 + random.gauss(-x * 0.35, 0.22), high, 0.0105, mix((0.07, 0.13, 0.02), (0.24, 0.27, 0.07), random.random() ** 1.5), tip=0.55, lift=0, droop=0, vein=0.8)
shoot('grass', 1024, 512, (0, 0.46, 2.0))

# Beach morning glory: a creeper with round leaves and purple funnels
random.seed(52)
for k in range(13):
    x = random.uniform(-0.9, 0.9); points = [Vector((x, random.uniform(-0.35, 0.35), 0.01))]; angle = random.uniform(0, math.tau)
    for i in range(9):
        angle += random.uniform(-0.3, 0.3); points.append(points[-1] + Vector((math.cos(angle), math.sin(angle) * 0.6, 0)) * 0.09)
    stem(points, 0.007, (0.20, 0.10, 0.05))
    for p in points:
        for j in range(3):
            at = p + Vector((random.uniform(-0.06, 0.06), random.uniform(-0.06, 0.06), 0.03 + random.random() * 0.05))
            if abs(at.x) < 0.95 and abs(at.y) < 0.42: leaf(at, random.uniform(0, math.tau), random.uniform(0.07, 0.095), random.uniform(0.034, 0.046), mix(GREEN, LIGHT, random.random()), tip=0.9, vein=0.4, steps=7)
    if k % 2 == 0:
        at = points[4] + Vector((0, 0, 0.13))
        if abs(at.x) < 0.9 and abs(at.y) < 0.38:
            for s in range(5):
                leaf(at, s * math.tau / 5, 0.055, 0.034, (0.50, 0.13, 0.50), tip=0.6, lift=0.5, vein=0.4, steps=6)
shoot('creeper', 1024, 512, (0, 0, 2.0))

# Tip of a three-needled pine: long needles in bundles all around a twig, lighter candles at the end
random.seed(61)
def needles(at, heading, long, count, spread, color):
    for k in range(count):
        angle = heading + random.uniform(-spread, spread)
        leaf(at + Vector((random.uniform(-0.01, 0.01), random.uniform(-0.01, 0.01), random.uniform(-0.04, 0.08))), angle, long * random.uniform(0.75, 1.05), 0.0042, mix(color, (0.10, 0.17, 0.045), random.random() ** 1.5), tip=0.6, lift=random.uniform(-0.3, 0.6), droop=0.25, fold=0.2, vein=1, steps=5)
for turn, long in ((0, 0.62), (0.75, 0.44), (-0.8, 0.46), (1.5, 0.3), (-1.55, 0.3)):
    heading = math.pi / 2 + turn; points = [Vector((0, -0.42 + abs(turn) * 0.1, 0))]
    for i in range(7):
        heading += random.uniform(-0.07, 0.07); points.append(points[-1] + Vector((math.cos(heading), math.sin(heading), 0.02)) * long / 7)
    stem(points, 0.011, (0.13, 0.075, 0.04))
    for p in points[2:]:
        needles(p, heading, 0.25, 26, 1.15, (0.028, 0.085, 0.024))
    needles(points[-1], heading, 0.27, 60, 1.5, (0.04, 0.11, 0.028))
    leaf(points[-1], heading, 0.09, 0.008, (0.30, 0.24, 0.10), vein=1)
shoot('pine', 512, 512, (0, 0.05, 1.12))

# Prunus cerasoides: pink flowers with five petals along bare twigs, a few young leaves
random.seed(73)
def flower(at, size, color, heart):
    turn = random.uniform(0, math.tau)
    for s in range(5):
        base = len(verts); leaf(at, turn + s * math.tau / 5, size, size * 0.42, color, tip=0.7, lift=random.uniform(0.2, 0.6), fold=0.15, vein=0.9, steps=5)
        for i in range(base, len(verts)):
            near = max(1 - (Vector(verts[i]) - at).length / (size * 0.5), 0); paints[i] = (*mix(paints[i][:3], heart, near), 1)
    for s in range(6):
        leaf(at + Vector((0, 0, 0.012)), random.uniform(0, math.tau), size * 0.45, 0.0016, (0.85, 0.55, 0.5), lift=0.8, vein=1, steps=3)
def twig(at, angle, long, depth):
    points = [Vector(at)]; heading = angle
    for i in range(8):
        heading += random.uniform(-0.2, 0.2); points.append(points[-1] + Vector((math.cos(heading), math.sin(heading), 0.02)) * long / 8)
    stem(points, 0.006 * (depth + 1), (0.09, 0.045, 0.04))
    for i, p in enumerate(points[1:], 1):
        for k in range(random.randint(2, 4)):
            flower(p + Vector((random.uniform(-0.055, 0.055), random.uniform(-0.055, 0.055), 0.03 + random.random() * 0.06)), random.uniform(0.034, 0.044), random.choice([(0.80, 0.24, 0.40), (0.86, 0.36, 0.50), (0.74, 0.17, 0.33), (0.90, 0.48, 0.60)]), (0.55, 0.05, 0.14))
        if random.random() < 0.18:
            leaf(p, heading + random.choice((-1, 1)) * 0.9, 0.09, 0.02, (0.16, 0.10, 0.03))
        if depth and i in (2, 4, 5):
            twig(p, heading + random.choice((-1, 1)) * random.uniform(0.5, 1.0), long * 0.55, depth - 1); twig(p, heading - random.uniform(0.4, 0.9), long * 0.45, 0)
for angle in (1.57, 0.85, 2.3):
    twig((0, -0.44, 0), angle, 0.82 if angle == 1.57 else 0.66, 1)
shoot('cherry', 512, 512, (0, 0, 1.06))

# Hydrangea: round heads of blue and violet above broad leaves
random.seed(85)
for k in range(46):
    r, angle = 0.40 * math.sqrt(random.random()), random.uniform(0, math.tau)
    leaf((r * math.cos(angle), r * math.sin(angle), random.uniform(0, 0.08)), angle + random.uniform(-0.8, 0.8), random.uniform(0.13, 0.19), random.uniform(0.045, 0.06), mix(DEEP, LIGHT, random.random()), tip=1.1, lift=random.uniform(-0.1, 0.4), vein=0.4)
for k, (x, y) in enumerate(((-0.24, 0.16), (0.05, 0.27), (0.27, 0.08), (-0.05, -0.02), (-0.28, -0.17), (0.18, -0.23))):
    paint = ((0.20, 0.28, 0.72), (0.38, 0.27, 0.70), (0.26, 0.40, 0.80), (0.24, 0.30, 0.74), (0.44, 0.30, 0.68), (0.30, 0.44, 0.80))[k]
    for i in range(64):
        high = 1 - (i + 0.5) / 64; a = i * 2.4; flat = math.sqrt(1 - high * high) * 0.135; at = Vector((x + math.cos(a) * flat, y + math.sin(a) * flat, 0.16 + high * 0.13)); turn = random.uniform(0, math.tau); shade = 0.55 + 0.45 * high
        for s in range(4):
            leaf(at, turn + s * math.tau / 4, 0.026, 0.0135, tuple(c * shade for c in mix(paint, (0.75, 0.78, 0.92), random.random() * 0.35)), tip=0.7, lift=0.1, fold=0.05, vein=1, steps=4)
shoot('hydrangea', 512, 512, (0, 0, 1.0))

# Water hyacinth from the side: round glossy leaves on swollen stalks, spikes of lilac flowers
random.seed(97)
for k in range(34):
    x = random.gauss(0, 0.17); high = random.uniform(0.18, 0.62) * (1 - abs(x) * 0.7); lean = random.gauss(-x * -0.9, 0.18); foot = Vector((x * 0.6, -0.44, random.uniform(-0.1, 0.1))); top = foot + Vector((lean * high, high, 0.03))
    stem([foot, foot.lerp(top, 0.3), foot.lerp(top, 0.7), top], 0.017, (0.13, 0.24, 0.05))
    leaf(top, math.pi / 2 - lean + random.uniform(-0.7, 0.7), random.uniform(0.13, 0.19), random.uniform(0.06, 0.085), mix(GREEN, LIGHT, random.random()), tip=0.9, lift=random.uniform(0, 0.4), fold=0.3, vein=0.6)
for x, high in ((-0.14, 0.72), (0.09, 0.84), (0.25, 0.62)):
    foot = Vector((x * 0.7, -0.44, 0.12)); top = foot + Vector((x * 0.3, high, 0))
    stem([foot, foot.lerp(top, 0.5), top], 0.011, (0.15, 0.26, 0.07))
    for i in range(15):
        at = foot.lerp(top, 0.68 + 0.34 * i / 15) + Vector((random.uniform(-0.055, 0.055) * (1 - i / 22), 0, 0.03 + random.random() * 0.04)); turn = random.uniform(0, math.tau)
        for s in range(6):
            leaf(at, turn + s * math.tau / 6, 0.046, 0.013, random.choice([(0.44, 0.34, 0.74), (0.55, 0.44, 0.80), (0.38, 0.27, 0.68)]) if s else (0.62, 0.52, 0.45), tip=0.9, lift=0.3, fold=0.1, vein=0.9, steps=4)
shoot('hyacinth', 512, 512, (0, 0, 1.0))
