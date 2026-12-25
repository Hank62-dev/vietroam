"""Models what the traveller wears and carries: a leaf hat, and a canvas backpack whose straps lie on the body.

  blender -b --factory-startup --python scripts/assets/gear.py -- <raw> <out> [picture.png]

Everything is modelled around the body at rest: x to the side, -y to the front, z up, in metres."""
import math, sys
import bpy
from mathutils import Vector, noise

raw, out, *rest = sys.argv[sys.argv.index('--') + 1:]
BODY = 'Male_Adult_10'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.fbx(filepath=f'{raw}/people/{BODY}/{BODY}.fbx')
body = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.polygons))
body.data = body.data.copy()

CANVAS, FLAP, LEATHER, BRASS = (0.235, 0.135, 0.06), (0.165, 0.088, 0.037), (0.10, 0.043, 0.018), (0.55, 0.38, 0.13)
MAT, MAT_DARK, STEEL, PAPER, ROPE = (0.36, 0.30, 0.21), (0.17, 0.135, 0.09), (0.42, 0.46, 0.48), (0.72, 0.62, 0.42), (0.42, 0.29, 0.13)
# What a piece is made of travels in the second uv map: roughness and metal.
KIND = {'cloth': (0.95, 0), 'leather': (0.5, 0), 'metal': (0.32, 1), 'paper': (0.85, 0)}
made = []


def finish(obj, color, kind, smooth=True, bake=True):
    for mod in list(obj.modifiers):
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name='UVMap')
    # Cloth is laid on from three sides, so that its weave has the same size everywhere: 1 is ten centimetres.
    weave, info = mesh.uv_layers[0].data, mesh.uv_layers.new(name='kind').data
    for poly in mesh.polygons:
        poly.use_smooth = smooth
        n = [abs(v) for v in poly.normal]
        axis = n.index(max(n))
        for i in poly.loop_indices:
            co = mesh.vertices[mesh.loops[i].vertex_index].co
            weave[i].uv = Vector([co[k] for k in range(3) if k != axis]) * 10
            info[i].uv = KIND[kind]
    paint = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for v in mesh.vertices:
        worn = 0.86 + 0.32 * noise.noise(v.co * 14) + 0.12 * noise.noise(v.co * 47)
        paint.data[v.index].color = (*(min(c * worn, 1) for c in color), 1)
    made.append(obj)
    return obj


def link(mesh, name):
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def cushion(name, size, at, color, turn=(0, 0, 0), bulge=0.12, wrinkle=0.006, cuts=2, round_=0.35, kind='cloth'):
    """A filled bag: a box with soft edges that bulges in the middle and has creases."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    obj = bpy.context.object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    bevel = obj.modifiers.new('b', 'BEVEL'); bevel.width = min(size) * round_; bevel.segments = 2
    sub = obj.modifiers.new('s', 'SUBSURF'); sub.levels = cuts; sub.subdivision_type = 'SIMPLE'
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    seed = Vector((hash(name) % 97, len(name) * 3.1, 0))
    seed.x = sum(ord(c) for c in name) % 97
    for v in obj.data.vertices:
        u = [2 * v.co[k] / size[k] for k in range(3)]
        for k in range(3):
            others = [1 - min(abs(u[j]), 1) ** 2 for j in range(3) if j != k]
            v.co[k] += (1 if u[k] > 0 else -1) * others[0] * others[1] * bulge * size[k] * min(abs(u[k]) * 1.2, 1)
        crease = noise.noise(v.co * Vector((9, 9, 17)).length * 0.6 + seed) + 0.6 * abs(noise.noise(v.co * 31 + seed))
        v.co += v.co.normalized() * crease * wrinkle
    obj.rotation_euler = turn
    obj.location = at
    bpy.ops.object.transform_apply(location=True, rotation=True)
    return finish(obj, color, kind)


def tube(name, points, radius, color, kind='cloth', sides=8, flat=None, cyclic=False):
    """Follows points smoothly; `flat` makes a strap of that width instead of a rope."""
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 6
    line = curve.splines.new('NURBS')
    line.points.add(len(points) - 1)
    for p, co in zip(line.points, points):
        p.co = (*co, 1)
    line.use_endpoint_u = not cyclic
    line.use_cyclic_u = cyclic
    line.order_u = 3
    curve.bevel_depth = radius
    curve.bevel_resolution = max(sides // 4, 1)
    curve.use_fill_caps = True
    obj = link(curve, name)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.object
    obj.select_set(False)
    return finish(obj, color, kind)


def strap(name, path, width, thick, color, on_body=False, across=None):
    """A band along a path. On the body it follows the surface."""
    points = [Vector(p) for p in path]
    fine = []
    for i in range(len(points) - 1):
        a, b, c, d = points[max(i - 1, 0)], points[i], points[i + 1], points[min(i + 2, len(points) - 1)]
        for k in range(8):
            t = k / 8
            fine.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    fine.append(points[-1])
    verts, faces = [], []
    for i, p in enumerate(fine):
        along = (fine[min(i + 1, len(fine) - 1)] - fine[max(i - 1, 0)]).normalized()
        if on_body:
            _, _, normal, _ = nearest(p)
        else:
            normal = Vector(across)
        side = along.cross(normal).normalized()
        for s in (-1, -0.34, 0.34, 1):
            q = p + side * s * width / 2
            if on_body:
                _, spot, n, _ = nearest(q)
                q = spot + n * 0.007
            verts.append(q)
    for i in range(len(fine) - 1):
        for k in range(3):
            a = i * 4 + k
            faces.append((a, a + 1, a + 5, a + 4))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = link(mesh, name)
    solid = obj.modifiers.new('t', 'SOLIDIFY'); solid.thickness = thick; solid.offset = 0
    bevel = obj.modifiers.new('b', 'BEVEL'); bevel.width = thick * 0.35; bevel.segments = 2; bevel.limit_method = 'ANGLE'
    return finish(obj, color, 'leather')


def buckle(at, turn=(0, 0, 0), w=0.036, h=0.03):
    bpy.ops.mesh.primitive_torus_add(major_segments=4, minor_segments=6, major_radius=0.7, minor_radius=0.13, location=(0, 0, 0), rotation=(0, 0, math.pi / 4))
    obj = bpy.context.object
    bpy.ops.object.transform_apply(rotation=True)
    obj.scale = (w, h, 0.03)
    obj.rotation_euler = (math.pi / 2 + turn[0], turn[1], turn[2])
    obj.location = at
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return finish(obj, BRASS, 'metal')


def barrel(name, radius, length, at, turn, color, kind='cloth', top=None, sides=20):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=radius, radius2=top or radius, depth=length, location=at, rotation=turn)
    obj = bpy.context.object
    obj.name = name
    bevel = obj.modifiers.new('b', 'BEVEL'); bevel.width = min(radius, length) * 0.18; bevel.segments = 3; bevel.limit_method = 'ANGLE'
    return finish(obj, color, kind)


tree_owner = body.evaluated_get(bpy.context.evaluated_depsgraph_get())
inverse, matrix = body.matrix_world.inverted(), body.matrix_world


def nearest(p):
    ok, at, normal, face = tree_owner.closest_point_on_mesh(inverse @ Vector(p))
    return ok, matrix @ at, (matrix.to_3x3() @ normal).normalized(), face


# How far the back reaches at the height of the shoulder blades
back = max((matrix @ v.co).y for v in body.data.vertices if abs((matrix @ v.co).x) < 0.12 and 1.15 < (matrix @ v.co).z < 1.42)
front = min((matrix @ v.co).y for v in body.data.vertices if abs((matrix @ v.co).x) < 0.12 and 1.15 < (matrix @ v.co).z < 1.42)
shoulder = max((matrix @ v.co).z for v in body.data.vertices if 0.13 < abs((matrix @ v.co).x) < 0.17)
crown = max((matrix @ v.co).z for v in body.data.vertices)
print('BODY back', round(back, 3), 'front', round(front, 3), 'shoulder', round(shoulder, 3), 'crown', round(crown, 3))
Y, TOP = back, shoulder

# The backpack
cushion('pack', (0.33, 0.17, 0.46), (0, Y + 0.095, TOP - 0.27), CANVAS, bulge=0.13, wrinkle=0.009, cuts=3)
cushion('flap', (0.345, 0.205, 0.10), (0, Y + 0.10, TOP - 0.045), FLAP, turn=(-0.08, 0, 0), bulge=0.10, wrinkle=0.006, cuts=3, round_=0.45)
cushion('apron', (0.30, 0.022, 0.17), (0, Y + 0.212, TOP - 0.12), FLAP, turn=(0.06, 0, 0), bulge=0.10, wrinkle=0.004, cuts=3)
cushion('pocket', (0.235, 0.075, 0.17), (0, Y + 0.215, TOP - 0.355), CANVAS, bulge=0.16, wrinkle=0.006, cuts=3)
cushion('pocket lid', (0.245, 0.085, 0.055), (0, Y + 0.222, TOP - 0.285), FLAP, turn=(-0.1, 0, 0), bulge=0.12, wrinkle=0.004)
for side in (-1, 1):
    cushion(f'side {side}', (0.075, 0.13, 0.19), (side * 0.195, Y + 0.095, TOP - 0.37), CANVAS, bulge=0.16, wrinkle=0.006)
    strap(f'closing {side}', [(side * 0.085, Y + 0.03, TOP + 0.022), (side * 0.085, Y + 0.12, TOP + 0.026), (side * 0.085, Y + 0.212, TOP - 0.02), (side * 0.085, Y + 0.236, TOP - 0.12), (side * 0.085, Y + 0.232, TOP - 0.235)], 0.026, 0.005, LEATHER, across=(0, 0.6, 0.8))
    buckle((side * 0.085, Y + 0.243, TOP - 0.17))
    strap(f'small {side}', [(side * 0.06, Y + 0.262, TOP - 0.27), (side * 0.06, Y + 0.275, TOP - 0.31), (side * 0.06, Y + 0.272, TOP - 0.36)], 0.02, 0.004, LEATHER, across=(0, 1, 0.05))
    buckle((side * 0.06, Y + 0.28, TOP - 0.325), w=0.028, h=0.024)
    # Over the shoulder, down the chest and back under the arm
    strap(f'shoulder {side}', [(side * 0.075, Y - 0.005, TOP - 0.10), (side * 0.10, Y - 0.05, TOP + 0.0), (side * 0.115, (Y + front) / 2, TOP + 0.03), (side * 0.125, front + 0.02, TOP - 0.07), (side * 0.135, front - 0.01, TOP - 0.17),
          (side * 0.155, front + 0.02, TOP - 0.27), (side * 0.185, (Y + front) / 2, TOP - 0.36), (side * 0.15, Y - 0.02, TOP - 0.42)], 0.046, 0.010, LEATHER, on_body=True)
    _, spot, normal, _ = nearest((side * 0.137, front - 0.01, TOP - 0.19))
    buckle(tuple(spot + normal * 0.016), w=0.044, h=0.03)
strap('chest', [(-0.135, front - 0.01, TOP - 0.13), (0, front - 0.03, TOP - 0.135), (0.135, front - 0.01, TOP - 0.13)], 0.02, 0.005, LEATHER, on_body=True)
tube('handle', [(-0.03, Y + 0.02, TOP + 0.0), (-0.03, Y + 0.02, TOP + 0.05), (0.03, Y + 0.02, TOP + 0.05), (0.03, Y + 0.02, TOP + 0.0)], 0.006, LEATHER, 'leather')

# A rolled mat on top: its spiral shows at both ends
turns, spiral = 4.2, []
for i in range(90):
    a = i / 89 * turns * 2 * math.pi
    spiral.append((math.cos(a) * (0.012 + 0.0125 * a / (2 * math.pi)), math.sin(a) * (0.012 + 0.0125 * a / (2 * math.pi))))
verts, faces = [], []
for x in (-0.225, 0.225):
    verts += [(x + 0.004 * noise.noise(Vector((i * 0.3, x, 0))), Y + 0.10 + c, TOP + 0.085 + s) for i, (c, s) in enumerate(spiral)]
faces = [(i, i + 1, i + 91, i + 90) for i in range(89)]
mesh = bpy.data.meshes.new('mat'); mesh.from_pydata(verts, [], faces); mesh.update()
mat = link(mesh, 'mat')
thick = mat.modifiers.new('t', 'SOLIDIFY'); thick.thickness = 0.0085; thick.offset = 0
finish(mat, MAT, 'cloth')
for side in (-1, 1):
    ring = [(side * 0.105, Y + 0.10 + math.cos(a) * 0.072, TOP + 0.085 + math.sin(a) * 0.072) for a in (k * math.pi / 5 for k in range(10))]
    tube(f'mat strap {side}', ring, 0.0065, LEATHER, 'leather', cyclic=True)

# Bottle on one side, maps on the other, a coil of rope below
barrel('bottle', 0.034, 0.19, (-0.205, Y + 0.095, TOP - 0.23), (0, 0, 0), STEEL, 'metal')
barrel('bottle neck', 0.033, 0.03, (-0.205, Y + 0.095, TOP - 0.122), (0, 0, 0), STEEL, 'metal', top=0.017)
barrel('bottle cap', 0.02, 0.028, (-0.205, Y + 0.095, TOP - 0.096), (0, 0, 0), (0.03, 0.035, 0.04), 'leather')
for i, (x, y, lean, lift) in enumerate([(0.195, 0.075, 0.10, 0.03), (0.21, 0.125, -0.06, -0.01), (0.182, 0.115, 0.03, 0.055)]):
    barrel(f'map {i}', 0.0175, 0.30, (x, Y + y, TOP - 0.22 + lift), (lean, 0.05, 0), PAPER, 'paper', sides=14)
for i in range(5):
    ring = [(-0.235 - 0.006 * (i % 2) + 0.012 * math.cos(a * 2), Y + 0.12 + math.cos(a) * 0.05 + i * 0.004, TOP - 0.52 + math.sin(a) * 0.085) for a in (k * math.pi / 6 for k in range(12))]
    tube(f'rope {i}', ring, 0.006, ROPE, cyclic=True, sides=6)

# The hat: sixteen hoops of bamboo with leaves over them, seen from outside and from inside
hat_parts = len(made)
R, H, BASE, SEG, RINGS = 0.225, 0.19, crown - 0.098, 96, 32
verts, faces = [], []
for j in range(RINGS + 1):
    t = j / RINGS
    for i in range(SEG):
        a = i / SEG * 2 * math.pi
        pleat = 0.0016 * math.sin(a * 24 + 2.0 * noise.noise(Vector((i * 0.21, t * 2, 0)))) * t
        hoop = 0.0014 * (1 - abs(((t * 16) % 1) * 2 - 1) ** 6)
        r = R * t + 0.001 + (0.004 * math.sin(t * math.pi)) + hoop
        verts.append((math.cos(a) * (r + pleat), math.sin(a) * (r + pleat), BASE + H * (1 - t) + pleat + 0.003 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, t * 3)))))
for j in range(RINGS):
    for i in range(SEG):
        a, b = j * SEG + i, j * SEG + (i + 1) % SEG
        faces.append((a, a + SEG, b + SEG, b))
mesh = bpy.data.meshes.new('hat'); mesh.from_pydata(verts, [], faces); mesh.update()
hat = link(mesh, 'hat')
thick = hat.modifiers.new('t', 'SOLIDIFY'); thick.thickness = 0.0022
finish(hat, (0.62, 0.47, 0.23), 'paper')
paint = hat.data.color_attributes['Color']
for v in hat.data.vertices:
    a, r = math.atan2(v.co.y, v.co.x), math.hypot(v.co.x, v.co.y) / R
    leaf = 0.80 + 0.16 * math.sin(a * 24 + 0.8) + 0.20 * noise.noise(Vector((round(a * 24 / math.pi) * 3.3, r * 0.7, 2))) + 0.10 * noise.noise(Vector((a * 40, r * 5, 1)))
    seam = 0.80 if abs((r * 16) % 1 - 0.5) > 0.40 else 1.0
    dark = 0.72 if r < 0.05 else 1.0
    paint.data[v.index].color = (0.63 * leaf * seam * dark, 0.475 * leaf * seam * dark, 0.235 * leaf * seam * dark, 1)
rim = [(math.cos(k * math.pi / 12) * (R + 0.001), math.sin(k * math.pi / 12) * (R + 0.001), BASE + 0.001) for k in range(24)]
tube('hat rim', rim, 0.0032, (0.36, 0.23, 0.09), 'paper', cyclic=True)
# A cloth band from ear to ear, under the chin
chin = [Vector((s * 0.083, 0, BASE + 0.03)) for s in (-1, 1)]
face = min((matrix @ v.co).y for v in body.data.vertices if abs((matrix @ v.co).x) < 0.03 and crown - 0.24 < (matrix @ v.co).z < crown - 0.17)
path = [(-0.10, 0.0, BASE + 0.035), (-0.088, -0.015, BASE - 0.03), (-0.072, -0.04, crown - 0.20), (0, face + 0.045, crown - 0.262), (0.072, -0.04, crown - 0.20), (0.088, -0.015, BASE - 0.03), (0.10, 0.0, BASE + 0.035)]
tube('hat band', path, 0.0045, (0.30, 0.055, 0.045), 'cloth')
print('HAT base', round(BASE, 3))


def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = obj.data.name = name
    return obj


pack, hat = join(made[:hat_parts], 'pack'), join(made[hat_parts:], 'hat')
for obj, ratio in ((pack, 0.4), (hat, 0.6)):
    shrink = obj.modifiers.new('d', 'DECIMATE'); shrink.ratio = ratio
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier='d')

# Soft shadows between the parts, painted into the colours
scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
scene.cycles.device = 'CPU'
world = scene.world or bpy.data.worlds.new('w'); scene.world = world; world.light_settings.distance = 0.12
for obj in (pack, hat):
    mesh, colours = obj.data, obj.data.color_attributes['Color']
    shade = mesh.color_attributes.new('Shade', 'FLOAT_COLOR', 'POINT')
    mesh.color_attributes.active_color = shade
    material = bpy.data.materials.new('m'); material.use_nodes = True
    mesh.materials.clear(); mesh.materials.append(material)
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True); bpy.context.view_layer.objects.active = obj
    body.hide_render = obj is hat
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    for i in range(len(mesh.vertices)):
        dark = 0.35 + 0.65 * shade.data[i].color[0]
        colours.data[i].color = (*(c * dark for c in list(colours.data[i].color)[:3]), 1)
    mesh.color_attributes.remove(shade)
    mesh.color_attributes.active_color = mesh.color_attributes['Color']
    mesh.color_attributes.render_color_index = 0
    print('GEAR', obj.name, len(mesh.polygons), 'polygons', len(mesh.vertices), 'vertices')

if rest:
    for obj in (pack, hat):
        nodes = obj.data.materials[0].node_tree
        attribute = nodes.nodes.new('ShaderNodeVertexColor'); attribute.layer_name = 'Color'
        shader = next(n for n in nodes.nodes if n.type == 'BSDF_PRINCIPLED'); shader.inputs['Roughness'].default_value = 0.8
        nodes.links.new(attribute.outputs['Color'], shader.inputs['Base Color'])
    body.hide_render = False
    background = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.82, 0.9, 1)
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (0.8, 0.3, 0.9); bpy.context.collection.objects.link(sun)
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera')); bpy.context.collection.objects.link(camera); scene.camera = camera
    camera.data.lens = 60
    scene.render.resolution_x, scene.render.resolution_y, scene.cycles.samples = 420, 560, 16
    for k, (x, y) in enumerate([(0.9, 2.3), (-2.0, 1.4), (0.7, -2.4)]):
        camera.location = (x, y, 1.65)
        camera.rotation_euler = (Vector((0, 0, 1.32)) - camera.location).to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = f'{rest[0]}-{k}.png'
        bpy.ops.render.render(write_still=True)

bpy.ops.object.select_all(action='DESELECT')
for obj in (pack, hat):
    obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{out}/gear.glb', export_format='GLB', use_selection=True, export_animations=False, export_materials='NONE', export_yup=True, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True)
