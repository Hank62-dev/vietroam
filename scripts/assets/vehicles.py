"""Models what drives along the sea front: a scooter, a city bus, a car, and the helmet of whoever rides. No brands.

  blender -b --factory-startup --python scripts/assets/vehicles.py -- <out> [picture]

y is ahead, x to the right, z up, in metres; wheels stand on z = 0 and are models of their own, so that they can turn."""
import math, sys
import bmesh, bpy
from mathutils import Matrix, Vector, noise

out, *rest = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Roughness and metal of a piece
LACQUER, PLASTIC, RUBBER, VINYL, ALLOY, CHROME, GLASS, LAMP = (0.28, 0), (0.6, 0), (0.92, 0), (0.55, 0), (0.38, 0.9), (0.15, 1), (0.05, 0), (0.12, 0)
# What the shader does with it: a coat in the colour of this very vehicle, a head lamp, a tail lamp, a window, a sign
FIXED, PAINT, HEAD, TAIL, WINDOW, SIGN = 0, 1, 2, 3, 4, 5
BLACK, GREY, SILVER, WHITE, RED, ORANGE = (0.018, 0.019, 0.021), (0.09, 0.095, 0.1), (0.5, 0.51, 0.52), (0.72, 0.72, 0.70), (0.42, 0.012, 0.01), (0.75, 0.24, 0.02)
made = []


def finish(obj, color, kind, role=FIXED, smooth=True, angle=38):
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh = obj.data
    mesh.transform(obj.matrix_world); obj.matrix_world = Matrix()
    for layer in list(mesh.uv_layers):
        mesh.uv_layers.remove(layer)
    info, use = mesh.uv_layers.new(name='kind'), mesh.uv_layers.new(name='role')
    for i in range(len(mesh.loops)):
        mesh.uv_layers['kind'].data[i].uv = kind
        mesh.uv_layers['role'].data[i].uv = (role / 8, 0)
    paint = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i in range(len(mesh.vertices)):
        paint.data[i].color = (*(WHITE if role == PAINT else color), 1)
    if role == PAINT:
        for i in range(len(mesh.vertices)):
            paint.data[i].color = (1, 1, 1, 1)
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True)
    if smooth:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
        for mod in list(obj.modifiers):
            bpy.ops.object.modifier_apply(modifier=mod.name)
    made.append(obj)
    return obj


def link(mesh, name):
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def spline(rows, steps):
    """More rows in between, on a smooth line through the given ones."""
    result = []
    for i in range(len(rows) - 1):
        p0, p1, p2, p3 = rows[max(i - 1, 0)], rows[i], rows[i + 1], rows[min(i + 2, len(rows) - 1)]
        for s in range(steps):
            t = s / steps
            result.append([0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)])
    result.append(list(rows[-1]))
    return result


def loft(name, rows, around=20, steps=3, power=2.6, axis='y', sweep=0, x=0):
    """A skin over soft rectangles. A row: place along the axis, middle across, half the width, half the height (or thickness)."""
    rows = spline(rows, steps) if steps > 1 else rows
    verts, faces = [], []
    for along, middle, a, b in rows:
        for k in range(around):
            angle = (k + 0.5) / around * math.tau
            c, s = math.cos(angle), math.sin(angle)
            u, v = abs(c) ** (2 / power) * math.copysign(a, c), abs(s) ** (2 / power) * math.copysign(b, s)
            verts.append((x + u, along, middle + v) if axis == 'y' else (x + u, middle + v - sweep * u * u, along))
    for i in range(len(rows) - 1):
        for k in range(around):
            n = (k + 1) % around
            quad = (i * around + k, i * around + n, (i + 1) * around + n, (i + 1) * around + k)
            faces.append(quad if axis == 'z' else quad[::-1])
    first, last = tuple(range(around)), tuple((len(rows) - 1) * around + k for k in range(around))
    faces += [first[::-1], last] if axis == 'z' else [first, last[::-1]]
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update()
    return link(mesh, name)


def block(name, size, at, turn=(0, 0, 0), round_=0.01, segments=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    obj = bpy.context.object; obj.name = name
    obj.data.transform(Matrix.Diagonal((*size, 1)))
    obj.matrix_world = Matrix.LocRotScale(Vector(at), Matrix.Identity(3).to_euler() if turn == (0, 0, 0) else __import__('mathutils').Euler(turn), None)
    if round_:
        bevel = obj.modifiers.new('b', 'BEVEL'); bevel.width = round_; bevel.segments = segments
    return obj


def ball(name, size, at, turn=(0, 0, 0), detail=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=detail, ring_count=detail // 2, radius=1)
    obj = bpy.context.object; obj.name = name
    obj.data.transform(Matrix.Diagonal((*size, 1)))
    obj.matrix_world = Matrix.LocRotScale(Vector(at), __import__('mathutils').Euler(turn), None)
    return obj


def disc(name, radius, width, at, sides=24, axis='x', round_=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=width)
    obj = bpy.context.object; obj.name = name
    obj.matrix_world = Matrix.Translation(at) @ (Matrix.Rotation(math.pi / 2, 4, 'Y') if axis == 'x' else Matrix.Rotation(math.pi / 2, 4, 'X') if axis == 'y' else Matrix())
    if round_:
        bevel = obj.modifiers.new('b', 'BEVEL'); bevel.width = round_; bevel.segments = 2; bevel.limit_method = 'ANGLE'
    return obj


def tube(name, points, radius, sides=8, steps=4):
    rows = spline([list(p) for p in points], steps) if len(points) > 2 else [list(p) for p in points]
    verts, faces = [], []
    for i, p in enumerate(rows):
        ahead = (Vector(rows[min(i + 1, len(rows) - 1)]) - Vector(rows[max(i - 1, 0)])).normalized()
        side = ahead.orthogonal().normalized() if i == 0 else (side - ahead * side.dot(ahead)).normalized()
        up = ahead.cross(side)
        size = radius[min(int(i / max(len(rows) - 1, 1) * len(radius)), len(radius) - 1)] if isinstance(radius, tuple) else radius
        verts += [tuple(Vector(p) + (side * math.cos(k / sides * math.tau) + up * math.sin(k / sides * math.tau)) * size) for k in range(sides)]
    for i in range(len(rows) - 1):
        faces += [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for k in range(sides)]
    faces += [tuple(range(sides))[::-1], tuple((len(rows) - 1) * sides + k for k in range(sides))]
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update()
    return link(mesh, name)


def ring(name, major, minor, at=(0, 0, 0), around=36, sides=10, squash=1.0):
    """A tyre: stands upright and turns around x."""
    bpy.ops.mesh.primitive_torus_add(major_segments=around, minor_segments=sides, major_radius=major, minor_radius=minor)
    obj = bpy.context.object; obj.name = name
    obj.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Diagonal((1, 1, squash, 1))
    return obj


def cut(obj, hole):
    """Takes `hole` out of `obj`."""
    mod = obj.modifiers.new('cut', 'BOOLEAN'); mod.object = hole; mod.operation = 'DIFFERENCE'; mod.solver = 'EXACT'
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier='cut')
    bpy.data.objects.remove(hole)


def well(radius, width, y, z, floor):
    """The dark inside of a mudguard, open at the bottom."""
    obj = disc('dark', radius, width, (0, y, z), 24)
    bm = bmesh.new(); obj.data.transform(obj.matrix_world); obj.matrix_world = Matrix(); bm.from_mesh(obj.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, floor), plane_no=(0, 0, -1), clear_outer=True)
    bm.to_mesh(obj.data); bm.free()
    finish(obj, (0.006, 0.006, 0.006), RUBBER)


def split(obj, *planes):
    """New edges where a plane goes through, so that two colours can meet there."""
    bm = bmesh.new(); bm.from_mesh(obj.data)
    for at, normal in planes:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=at, plane_no=normal)
    bm.to_mesh(obj.data); bm.free()


def repaint(obj, choose):
    """Another colour, kind and role for the faces that `choose` names. Their corners are cut loose from the others."""
    mesh, bm = obj.data, bmesh.new()
    bm.from_mesh(mesh); bm.faces.ensure_lookup_table()
    chosen = {}
    for face in bm.faces:
        style = choose(face.calc_center_median(), face.normal)
        if style:
            chosen.setdefault(style, []).append(face)
    kind, role, colour = bm.loops.layers.uv['kind'], bm.loops.layers.uv['role'], bm.verts.layers.float_color['Color']
    for style, faces in chosen.items():
        faces = [f for f in faces if f.is_valid]
        parted = [f for f in bmesh.ops.split(bm, geom=faces)['geom'] if isinstance(f, bmesh.types.BMFace)]
        for face in parted:
            for loop in face.loops:
                loop[kind].uv = style[1]; loop[role].uv = (style[2] / 8, 0)
                loop.vert[colour] = (*((1, 1, 1) if style[2] == PAINT else style[0]), 1)
    bm.to_mesh(mesh); bm.free()


def text(words, size, at, turn, color, role=SIGN):
    curve = bpy.data.curves.new(words, 'FONT'); curve.body = words; curve.size = size; curve.align_x = 'CENTER'; curve.align_y = 'CENTER'; curve.resolution_u = 2
    obj = link(curve, words); obj.matrix_world = Matrix.LocRotScale(Vector(at), __import__('mathutils').Euler(turn), None)
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True); bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')
    return finish(bpy.context.object, color, PLASTIC, role, smooth=False)


def join(name):
    global made
    bpy.ops.object.select_all(action='DESELECT')
    for obj in made:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = made[0]
    if len(made) > 1:
        bpy.ops.object.join()
    whole = bpy.context.object; whole.name = whole.data.name = name
    made = []
    return whole


both = (-1, 1)

# ---------------------------------------------------------------- scooter
turning = []


def steered(obj):
    """What turns with the bar becomes a model of its own."""
    made.remove(obj); turning.append(obj)


AXLE, WHEEL = 0.63, 0.285
finish(loft('body', [(0.03, 0.47, 0.085, 0.15), (-0.06, 0.50, 0.125, 0.19), (-0.25, 0.555, 0.148, 0.17), (-0.45, 0.62, 0.145, 0.125), (-0.65, 0.685, 0.118, 0.085), (-0.80, 0.735, 0.07, 0.05), (-0.86, 0.75, 0.03, 0.025)], 24, 4), None, LACQUER, PAINT)
finish(loft('seat', [(0.075, 0.70, 0.05, 0.02), (0.05, 0.725, 0.09, 0.04), (-0.08, 0.742, 0.122, 0.045), (-0.27, 0.752, 0.145, 0.048), (-0.40, 0.775, 0.142, 0.052), (-0.50, 0.80, 0.135, 0.05), (-0.68, 0.815, 0.115, 0.04), (-0.77, 0.812, 0.075, 0.025), (-0.79, 0.81, 0.04, 0.012)], 20, 3, 2.8), BLACK, VINYL)
finish(loft('floor', [(-0.04, 0.285, 0.165, 0.028), (0.1, 0.28, 0.175, 0.028), (0.28, 0.29, 0.172, 0.03), (0.37, 0.33, 0.165, 0.035)], 16, 3, 5), GREY, PLASTIC)
for k in range(5):
    finish(block('grip', (0.27, 0.018, 0.008), (0, 0.0 + k * 0.055, 0.312), round_=0.003, segments=1), BLACK, RUBBER)
finish(loft('belly', [(0.34, 0.27, 0.06, 0.04), (0.2, 0.225, 0.13, 0.045), (-0.05, 0.22, 0.135, 0.05), (-0.2, 0.25, 0.10, 0.04)], 16, 3), None, LACQUER, PAINT)
finish(loft('shield', [(0.31, 0.375, 0.165, 0.022), (0.42, 0.425, 0.198, 0.026), (0.56, 0.44, 0.208, 0.03), (0.70, 0.425, 0.182, 0.034), (0.82, 0.395, 0.125, 0.036), (0.90, 0.365, 0.08, 0.034)], 24, 4, 2.6, 'z', 2.6), None, LACQUER, PAINT)
finish(loft('inner', [(0.33, 0.345, 0.15, 0.02), (0.45, 0.382, 0.178, 0.022), (0.60, 0.392, 0.182, 0.026), (0.74, 0.375, 0.15, 0.03), (0.85, 0.345, 0.095, 0.03), (0.93, 0.33, 0.06, 0.028)], 20, 3, 2.6, 'z', 2.6), GREY, PLASTIC)
finish(loft('nose', [(0.40, 0.455, 0.045, 0.02), (0.50, 0.478, 0.082, 0.03), (0.64, 0.475, 0.098, 0.036), (0.78, 0.445, 0.084, 0.036), (0.88, 0.41, 0.05, 0.026)], 18, 3, 2.4, 'z', 3), GREY, PLASTIC)
steered(finish(loft('cowl', [(0.25, 0.99, 0.055, 0.03), (0.31, 0.995, 0.125, 0.05), (0.39, 0.99, 0.142, 0.062), (0.45, 0.975, 0.118, 0.058), (0.485, 0.965, 0.07, 0.035)], 20, 4), None, LACQUER, PAINT))
steered(finish(ball('lamp', (0.092, 0.05, 0.043), (0, 0.447, 0.965), (-0.25, 0, 0)), WHITE, LAMP, HEAD))
steered(finish(block('dial', (0.15, 0.075, 0.02), (0, 0.29, 1.036), (0.5, 0, 0), 0.008), BLACK, GLASS))
for s in both:
    finish(ball('blink', (0.034, 0.018, 0.022), (s * 0.135, 0.425, 0.745), (0, 0, -s * 0.6), 10), ORANGE, LAMP)
    steered(finish(tube('bar', [(s * 0.06, 0.34, 0.995), (s * 0.17, 0.33, 1.0), (s * 0.26, 0.285, 1.005), (s * 0.35, 0.25, 1.0)], 0.011, 8), SILVER, ALLOY))
    steered(finish(tube('grip', [(s * 0.235, 0.296, 1.005), (s * 0.30, 0.268, 1.004), (s * 0.352, 0.249, 1.0)], 0.0175, 10, 2), BLACK, RUBBER))
    steered(finish(tube('lever', [(s * 0.18, 0.34, 0.995), (s * 0.25, 0.345, 0.992), (s * 0.33, 0.31, 0.988)], 0.0055, 5, 2), SILVER, ALLOY))
    steered(finish(tube('stalk', [(s * 0.17, 0.33, 1.01), (s * 0.20, 0.345, 1.10), (s * 0.25, 0.33, 1.17)], 0.0055, 6, 3), BLACK, PLASTIC))
    steered(finish(ball('mirror', (0.062, 0.018, 0.043), (s * 0.285, 0.325, 1.20), (0, s * 0.2, -s * 0.15), 14), BLACK, PLASTIC))
    steered(finish(ball('mirror glass', (0.054, 0.004, 0.036), (s * 0.284, 0.309, 1.20), (0, s * 0.2, -s * 0.15), 12), (0.35, 0.4, 0.44), (0.04, 0.95)))
    steered(finish(tube('fork', [(s * 0.062, 0.44, 0.50), (s * 0.068, AXLE, WHEEL)], 0.0175, 8), SILVER, ALLOY))
    finish(tube('rail', [(s * 0.115, -0.52, 0.76), (s * 0.135, -0.68, 0.80), (s * 0.10, -0.85, 0.845), (0, -0.89, 0.855)], 0.0095, 6, 4), GREY, PLASTIC)
    finish(tube('peg', [(s * 0.10, -0.30, 0.31), (s * 0.23, -0.31, 0.30)], 0.013, 6), BLACK, RUBBER)
    finish(ball('tail blink', (0.032, 0.02, 0.02), (s * 0.085, -0.80, 0.70), (0, 0, s * 0.5), 10), ORANGE, LAMP)
# Mudguards follow the wheels
for y0, start, end, name in ((AXLE, 12, 148, 'front'), (-AXLE, 55, 185, 'rear')):
    verts, faces, n = [], [], 16
    for i in range(n + 1):
        angle = math.radians(start + (end - start) * i / n); taper = 0.055 * (0.72 + 0.28 * math.sin(math.pi * i / n)); r = WHEEL + 0.035
        for side, drop in ((-1, 0.028), (-0.75, 0.006), (0, 0), (0.75, 0.006), (1, 0.028)):
            verts.append((side * taper, y0 + math.cos(angle) * (r - drop), WHEEL + math.sin(angle) * (r - drop)))
    for i in range(n):
        faces += [(i * 5 + k, i * 5 + k + 1, (i + 1) * 5 + k + 1, (i + 1) * 5 + k) for k in range(4)]
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update(); guard = link(mesh, name)
    solid = guard.modifiers.new('t', 'SOLIDIFY'); solid.thickness = 0.005
    guard = finish(guard, BLACK, LACQUER if name == 'front' else PLASTIC, PAINT if name == 'front' else FIXED)
    if name == 'front':
        steered(guard)
finish(loft('case', [(-0.10, 0.29, 0.03, 0.05), (-0.18, 0.29, 0.045, 0.085), (-0.40, 0.29, 0.042, 0.075), (-0.62, 0.285, 0.045, 0.085), (-0.72, 0.285, 0.03, 0.05)], 16, 3, 3, x=-0.115), GREY, ALLOY)
finish(block('engine', (0.17, 0.24, 0.15), (0.01, -0.22, 0.30), round_=0.03), (0.16, 0.165, 0.17), ALLOY)
for k in range(4):
    finish(block('fin', (0.18, 0.012, 0.13), (0.01, -0.10 + k * 0.022, 0.30), round_=0), (0.12, 0.125, 0.13), ALLOY)
finish(tube('pipe', [(0.05, -0.12, 0.22), (0.11, -0.22, 0.17), (0.13, -0.38, 0.21)], 0.016, 8, 3), SILVER, ALLOY)
finish(loft('silencer', [(-0.36, 0.215, 0.025, 0.025), (-0.42, 0.225, 0.046, 0.05), (-0.70, 0.275, 0.05, 0.056), (-0.80, 0.295, 0.044, 0.05), (-0.82, 0.30, 0.025, 0.028)], 16, 2, 2.2, x=0.145), BLACK, (0.45, 0.6))
finish(block('heat', (0.012, 0.27, 0.075), (0.196, -0.57, 0.262), (0.18, 0, 0), 0.005), SILVER, ALLOY)
finish(tube('shock', [(-0.11, -0.56, 0.33), (-0.11, -0.46, 0.56)], 0.024, 10), SILVER, CHROME)
finish(tube('stand', [(-0.09, -0.12, 0.22), (-0.13, -0.32, 0.14)], 0.009, 6), GREY, ALLOY)
finish(loft('tail', [(-0.79, 0.70, 0.075, 0.028), (-0.84, 0.708, 0.07, 0.03), (-0.875, 0.715, 0.045, 0.02)], 14, 2), RED, LAMP, TAIL)
finish(block('flap', (0.11, 0.012, 0.22), (0, -0.875, 0.53), (-0.32, 0, 0), 0.004), BLACK, PLASTIC)
finish(block('plate', (0.19, 0.006, 0.14), (0, -0.90, 0.575), (-0.32, 0, 0), 0.004, 1), WHITE, PLASTIC)
for z, w in ((0.60, 0.11), (0.55, 0.15)):
    finish(block('number', (w, 0.004, 0.034), (0, -0.9045 + (z - 0.575) * 0.33, z), (-0.32, 0, 0), 0), BLACK, PLASTIC, smooth=False)
bike = join('bike')
made = turning
bike_front = join('bike-front')

finish(ring('tyre', WHEEL - 0.043, 0.043, sides=10), BLACK, RUBBER)
rim = disc('rim', WHEEL - 0.072, 0.062, (0, 0, 0), 32); finish(rim, SILVER, ALLOY)
finish(disc('hollow', WHEEL - 0.088, 0.064, (0, 0, 0), 28), (0.01, 0.01, 0.01), (0.9, 0))
for k in range(5):
    spoke = block('spoke', (0.07, 0.03, 0.19), (0, 0, 0), round_=0.008); spoke.matrix_world = Matrix.Rotation(k / 5 * math.tau, 4, 'X') @ Matrix.Translation((0, 0, 0.105)); finish(spoke, SILVER, ALLOY)
finish(disc('hub', 0.04, 0.11, (0, 0, 0), 14, round_=0.008), SILVER, ALLOY); finish(disc('brake', 0.105, 0.004, (0.046, 0, 0), 26), SILVER, CHROME)
bike_wheel = join('bike-wheel')

# ---------------------------------------------------------------- wheels of cars and buses
def road_wheel(name, radius, width, bolts):
    finish(ring('tyre', radius - width * 0.42, width * 0.42, squash=1.18, sides=12), BLACK, RUBBER)
    finish(disc('wall', radius * 0.72, width * 0.86, (0, 0, 0), 30, round_=0.012), BLACK, RUBBER)
    finish(disc('rim', radius * 0.62, width * 0.95, (0, 0, 0), 30, round_=0.01), SILVER, ALLOY)
    finish(disc('hollow', radius * 0.52, width * 0.97, (0, 0, 0), 26), (0.03, 0.03, 0.032), (0.7, 0.3))
    for k in range(bolts):
        spoke = block('spoke', (width * 1.0, radius * 0.17, radius * 0.5), (0, 0, 0), round_=0.012); spoke.matrix_world = Matrix.Rotation(k / bolts * math.tau, 4, 'X') @ Matrix.Translation((0, 0, radius * 0.31)); finish(spoke, SILVER, ALLOY)
    finish(disc('hub', radius * 0.17, width * 1.06, (0, 0, 0), 16, round_=0.01), SILVER, ALLOY)
    return join(name)

car_wheel, bus_wheel = road_wheel('car-wheel', 0.32, 0.2, 5), road_wheel('bus-wheel', 0.48, 0.27, 8)

# ---------------------------------------------------------------- bus, 10 m
END, SIDE, MID, HALF = 5.0, 1.22, 1.70, 1.34
shell = loft('shell', [(-END, MID + 0.02, SIDE - 0.10, HALF - 0.09), (-END + 0.05, MID + 0.01, SIDE - 0.035, HALF - 0.035), (-END + 0.2, MID, SIDE, HALF), (-2.6, MID, SIDE, HALF), (0, MID, SIDE, HALF), (2.6, MID, SIDE, HALF), (END - 0.25, MID, SIDE, HALF), (END - 0.07, MID, SIDE - 0.03, HALF - 0.03), (END, MID, SIDE - 0.11, HALF - 0.1)], 48, 1, 9)
BUS_AXLES = (2.75, -2.55)
for y in BUS_AXLES:
    cut(shell, disc('arch', 0.58, 3, (0, y, 0.48), 28))
split(shell, *[((0, 0, z), (0, 0, 1)) for z in (0.60, 1.18, 1.27, 2.62)])
finish(shell, None, LACQUER, PAINT, angle=30)
repaint(shell, lambda at, n: ((0.05, 0.052, 0.055), PLASTIC, FIXED) if at.z < 0.60 else (WHITE, LACQUER, FIXED) if 1.18 < at.z < 1.27 or at.z > 2.62 else None)
for y in BUS_AXLES:
    well(0.575, 2.2, y, 0.48, 0.4)
WINDOWS = dict(z=1.90, h=1.02)
def pane(x, y, wide, high=WINDOWS['h'], z=WINDOWS['z']):
    finish(block('frame', (0.02, wide + 0.05, high + 0.05), (x, y, z), round_=0.008), BLACK, PLASTIC); finish(block('glass', (0.03, wide, high), (x, y, z), round_=0.006), (0.02, 0.026, 0.03), GLASS, WINDOW)
for y in (-4.05, -2.75, -1.45, -0.15, 1.15, 2.45):
    pane(-SIDE, y, 1.2)
pane(-SIDE, 3.9, 1.35, 1.2, 1.85)
for y in (-4.05, -2.75, -1.45, 1.55, 2.65):
    pane(SIDE, y, 1.2 if y < 0 else 0.98)
for y, wide in ((0.1, 1.3), (4.05, 1.15)):                          # doors, in two leaves
    for s in both:
        finish(block('leaf', (0.03, wide / 2 - 0.02, 2.1), (SIDE + 0.004, y + s * wide / 4, 1.48), round_=0.01), BLACK, PLASTIC); finish(block('leaf glass', (0.036, wide / 2 - 0.14, 1.75), (SIDE + 0.004, y + s * wide / 4, 1.5), round_=0.02), (0.02, 0.026, 0.03), GLASS, WINDOW)
        finish(tube('handle', [(SIDE + 0.035, y + s * 0.045, 1.1), (SIDE + 0.035, y + s * 0.045, 1.6)], 0.012, 6), (0.7, 0.5, 0.05), PLASTIC)
finish(block('windscreen', (2.02, 0.05, 1.32), (0, END - 0.005, 1.78), (-0.03, 0, 0), 0.06, 3), (0.02, 0.026, 0.03), GLASS, WINDOW)
finish(block('board', (1.75, 0.05, 0.27), (0, END - 0.01, 2.62), round_=0.03), BLACK, GLASS); text('04  BIỂN TRẦN PHÚ', 0.17, (0, END + 0.018, 2.615), (math.pi / 2, 0, math.pi), ORANGE)
finish(block('rear window', (1.75, 0.05, 0.85), (0, -END + 0.005, 2.05), round_=0.05, segments=3), (0.02, 0.026, 0.03), GLASS, WINDOW); finish(block('grille', (1.5, 0.05, 0.5), (0, -END + 0.005, 1.05), round_=0.02), BLACK, PLASTIC)
for k in range(5):
    finish(block('slat', (1.45, 0.06, 0.02), (0, -END, 0.88 + k * 0.085), round_=0), GREY, PLASTIC)
finish(block('bumper', (2.2, 0.12, 0.3), (0, END - 0.02, 0.55), round_=0.05, segments=3), GREY, PLASTIC); finish(block('bumper', (2.2, 0.12, 0.3), (0, -END + 0.02, 0.55), round_=0.05, segments=3), GREY, PLASTIC)
finish(block('plate', (0.47, 0.02, 0.12), (0, END + 0.05, 0.55), round_=0), WHITE, PLASTIC); finish(block('plate', (0.47, 0.02, 0.12), (0, -END - 0.05, 0.6), round_=0), WHITE, PLASTIC)
for s in both:
    finish(block('lamp bed', (0.42, 0.06, 0.24), (s * 0.80, END - 0.005, 0.88), round_=0.05, segments=3), BLACK, GLASS); finish(ball('lamp', (0.085, 0.05, 0.085), (s * 0.88, END + 0.005, 0.88)), WHITE, LAMP, HEAD); finish(ball('lamp', (0.065, 0.045, 0.065), (s * 0.69, END + 0.005, 0.88)), WHITE, LAMP, HEAD)
    finish(block('tail', (0.12, 0.05, 0.42), (s * 0.98, -END + 0.005, 1.05), round_=0.03), RED, LAMP, TAIL); finish(block('blink', (0.12, 0.05, 0.13), (s * 0.98, -END + 0.005, 1.36), round_=0.03), ORANGE, LAMP)
    finish(tube('wiper', [(s * 0.25, END + 0.04, 1.13), (s * 0.55, END + 0.045, 1.5)], 0.012, 5), BLACK, PLASTIC)
    finish(tube('arm', [(s * 1.05, END - 0.05, 2.62), (s * 1.32, END + 0.14, 2.6), (s * 1.38, END + 0.18, 2.4)], 0.018, 6), BLACK, PLASTIC); finish(block('mirror', (0.2, 0.07, 0.4), (s * 1.38, END + 0.17, 2.18), round_=0.03), BLACK, PLASTIC)
finish(block('cooler', (1.75, 2.6, 0.26), (0, -0.6, 3.10), round_=0.09, segments=3), WHITE, LACQUER)
for k in range(8):
    finish(block('slit', (1.2, 0.05, 0.02), (0, -1.5 + k * 0.25, 3.232), round_=0), GREY, PLASTIC)
bus = join('bus')

# ---------------------------------------------------------------- car, 4.2 m
CAR_AXLES = (1.30, -1.28)
low = loft('low', [(-2.08, 0.66, 0.62, 0.16), (-2.02, 0.66, 0.76, 0.27), (-1.80, 0.67, 0.835, 0.34), (-1.28, 0.665, 0.87, 0.355), (-0.4, 0.655, 0.875, 0.35), (0.5, 0.645, 0.875, 0.345), (1.0, 0.63, 0.868, 0.335), (1.45, 0.605, 0.85, 0.31), (1.80, 0.575, 0.80, 0.275), (2.0, 0.55, 0.70, 0.22), (2.09, 0.53, 0.56, 0.15)], 40, 3, 4.6)
for y in CAR_AXLES:
    cut(low, disc('arch', 0.385, 3, (0, y, 0.33), 28))
split(low, ((0, 0, 0.42), (0, 0, 1)))
finish(low, None, LACQUER, PAINT, angle=32)
repaint(low, lambda at, n: ((0.03, 0.031, 0.033), PLASTIC, FIXED) if at.z < 0.42 else None)
for y in CAR_AXLES:
    well(0.38, 1.5, y, 0.33, 0.33)
top = loft('top', [(-2.0, 0.98, 0.60, 0.03), (-1.88, 1.06, 0.68, 0.13), (-1.60, 1.16, 0.71, 0.265), (-1.0, 1.20, 0.725, 0.31), (-0.2, 1.205, 0.728, 0.32), (0.35, 1.18, 0.72, 0.295), (0.80, 1.09, 0.70, 0.19), (1.18, 0.985, 0.67, 0.045)], 36, 4, 3.6)
for v in top.data.vertices:                                         # leans in towards the roof
    v.co.x *= 1 - max(v.co.z - 0.95, 0) * 0.32
# The front pillars run along the windscreen, a hand's breadth behind it.
SLANT = Vector((0, 0.56, 0.83)); behind = lambda at: (at - Vector((0, 1.02, 1.02))).dot(SLANT)
split(top, *[((0, y, 0), (0, 1, 0)) for y in (-1.30, -1.22, -0.36, -0.27)], ((0, 0, 1.42), (0, 0, 1)), (Vector((0, 1.02, 1.02)) - SLANT * 0.10, SLANT))
finish(top, (0.02, 0.026, 0.03), GLASS, WINDOW, angle=50)
def roof(at, n):
    if at.z > 1.42: return ((1, 1, 1), LACQUER, PAINT)
    if abs(n.x) > 0.6 and (-1.30 < at.y < -1.22 or -0.36 < at.y < -0.27): return (BLACK, PLASTIC, FIXED)
    if at.y > 0.2 and abs(n.x) > 0.5 and behind(at) > -0.10: return ((1, 1, 1), LACQUER, PAINT)
repaint(top, roof)
finish(block('grille', (0.86, 0.06, 0.13), (0, 2.075, 0.62), round_=0.03), BLACK, PLASTIC); finish(block('mouth', (1.1, 0.08, 0.13), (0, 2.055, 0.44), round_=0.03), BLACK, PLASTIC); finish(block('chrome', (0.82, 0.07, 0.015), (0, 2.09, 0.625), round_=0), SILVER, CHROME)
finish(block('plate', (0.47, 0.02, 0.11), (0, 2.105, 0.50), round_=0), WHITE, PLASTIC); finish(block('plate', (0.47, 0.02, 0.11), (0, -2.095, 0.70), round_=0), WHITE, PLASTIC)
for s in both:
    finish(ball('lamp', (0.18, 0.11, 0.075), (s * 0.60, 1.975, 0.67), (0, 0, -s * 0.5)), WHITE, LAMP, HEAD); finish(ball('tail', (0.13, 0.08, 0.11), (s * 0.68, -1.985, 0.80), (0, 0, s * 0.5)), RED, LAMP, TAIL)
    finish(ball('mirror', (0.09, 0.055, 0.065), (s * 0.93, 0.62, 1.02), (0, 0, s * 0.2), 14), None, LACQUER, PAINT)
    for y in (0.72, -0.31, -1.2):
        finish(block('gap', (0.006, 0.008, 0.46), (s * 0.874, y, 0.70), round_=0), BLACK, PLASTIC)
    for y in (0.02, -0.98):
        finish(block('handle', (0.025, 0.15, 0.022), (s * 0.876, y, 0.82), round_=0.008), SILVER, CHROME)
car = join('car')

# ---------------------------------------------------------------- helmet, around the head of the men at rest (they look towards -y)
cap = ball('cap', (0.118, 0.142, 0.135), (0, 0.006, 1.715), detail=28)
bm = bmesh.new(); bm.from_mesh(cap.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0.012), plane_no=(0, 0.16, -1), clear_outer=True)
bm.to_mesh(cap.data); bm.free()
solid = cap.modifiers.new('t', 'SOLIDIFY'); solid.thickness = 0.012
finish(cap, None, LACQUER, PAINT)
finish(loft('visor', [(-0.105, 1.752, 0.095, 0.005), (-0.15, 1.747, 0.088, 0.005), (-0.185, 1.738, 0.05, 0.004)], 14, 3), BLACK, PLASTIC)
finish(tube('strap', [(-0.108, 0.0, 1.73), (-0.082, -0.03, 1.63), (0, -0.055, 1.575), (0.082, -0.03, 1.63), (0.108, 0.0, 1.73)], 0.0055, 5, 4), BLACK, PLASTIC)
helmet = join('helmet')

# ---------------------------------------------------------------- shade in the corners, lighter versions, export
scene.render.engine = 'CYCLES'; scene.cycles.samples = 24; scene.cycles.device = 'CPU'
world = bpy.data.worlds.new('w'); scene.world = world; world.light_settings.distance = 0.35
models = [bike, bike_front, bike_wheel, bus, bus_wheel, car, car_wheel, helmet]
for obj in models:
    mesh = obj.data
    for other in models:
        other.hide_render = other is not obj
    shade = mesh.color_attributes.new('Shade', 'FLOAT_COLOR', 'POINT'); mesh.color_attributes.active_color = shade
    material = bpy.data.materials.new(obj.name); material.use_nodes = True
    mesh.materials.clear(); mesh.materials.append(material)
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True); bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    shades = [shade.data[i].color[0] for i in range(len(mesh.vertices))]
    colours = mesh.color_attributes['Color']
    for i, dark in enumerate(shades):
        colours.data[i].color = (*(c * (0.3 + 0.7 * dark) for c in list(colours.data[i].color)[:3]), 1)
    mesh.color_attributes.remove(mesh.color_attributes['Shade']); mesh.color_attributes.active_color = mesh.color_attributes['Color']; mesh.color_attributes.render_color_index = 0
    print('MADE', obj.name, sum(len(p.vertices) - 2 for p in mesh.polygons), 'triangles')

if rest:
    for obj in models:
        obj.hide_render = obj is helmet
        nodes = obj.data.materials[0].node_tree; shader = next(n for n in nodes.nodes if n.type == 'BSDF_PRINCIPLED')
        colour = nodes.nodes.new('ShaderNodeVertexColor'); colour.layer_name = 'Color'; kind = nodes.nodes.new('ShaderNodeUVMap'); kind.uv_map = 'kind'; parts = nodes.nodes.new('ShaderNodeSeparateXYZ')
        nodes.links.new(colour.outputs[0], shader.inputs['Base Color']); nodes.links.new(kind.outputs[0], parts.inputs[0]); nodes.links.new(parts.outputs[0], shader.inputs['Roughness']); nodes.links.new(parts.outputs[1], shader.inputs['Metallic'])
    copies = []
    def put(obj, at):
        copy = obj.copy(); copy.location = at; bpy.context.collection.objects.link(copy); copy.hide_render = False; copies.append(copy)
    bike_wheel.location, bus_wheel.location, car_wheel.location = (0, AXLE, WHEEL), (-1.02, BUS_AXLES[0], 0.48), (-0.77, CAR_AXLES[0], 0.32)
    put(bike_wheel, (0, -AXLE, WHEEL)); offset = {bike: 0, bus: -6, car: 4}
    for wheel, x, axles, z in ((bus_wheel, 1.02, BUS_AXLES, 0.48), (car_wheel, 0.77, CAR_AXLES, 0.32)):
        for y in axles:
            for s in both:
                put(wheel, (s * x, y, z))
    groups = ([bike, bike_front, bike_wheel, copies[0]], [bus, bus_wheel, *copies[1:5]], [car, car_wheel, *copies[5:9]])
    world.use_nodes = True; world.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.74, 0.88, 1)
    bpy.ops.mesh.primitive_plane_add(size=60); floor = bpy.context.object
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.5; sun.rotation_euler = (0.7, 0.35, 0.6); bpy.context.collection.objects.link(sun)
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera')); bpy.context.collection.objects.link(camera); scene.camera = camera; camera.data.lens = 50
    scene.render.resolution_x, scene.render.resolution_y, scene.cycles.samples = 640, 440, 12
    for g, (group, far, high) in enumerate(zip(groups, (3.0, 15, 6.8), (0.6, 1.5, 0.7))):
        for obj in [*models, *copies]:
            obj.hide_render = obj not in group
        for k, angle in enumerate((0.65, 2.5)):
            camera.location = (math.sin(angle) * far, math.cos(angle) * far, high + far * 0.22)
            camera.rotation_euler = (Vector((0, 0, high)) - camera.location).to_track_quat('-Z', 'Y').to_euler()
            scene.render.filepath = f'{rest[0]}-{g}{k}.png'; bpy.ops.render.render(write_still=True)
    for obj in [*copies, floor]:
        bpy.data.objects.remove(obj)
    for wheel in (bike_wheel, bus_wheel, car_wheel):
        wheel.location = (0, 0, 0)

# From afar: one light piece, wheels included. The wheels also get lighter, because there are so many of them.
def lighter(obj, ratio, name):
    copy = obj.copy(); copy.data = obj.data.copy(); copy.name = copy.data.name = name; bpy.context.collection.objects.link(copy)
    less = copy.modifiers.new('d', 'DECIMATE'); less.ratio = ratio
    bpy.context.view_layer.objects.active = copy; bpy.ops.object.modifier_apply(modifier='d')
    return copy

for obj, ratio, wheel, places in ((bike, 0.10, bike_wheel, [(0, y, WHEEL) for y in (AXLE, -AXLE)]), (bus, 0.12, bus_wheel, [(s * 1.05, y, 0.48) for s in both for y in BUS_AXLES]), (car, 0.13, car_wheel, [(s * 0.77, y, 0.32) for s in both for y in CAR_AXLES])):
    made = [lighter(obj, ratio, 'far')] + ([lighter(bike_front, 0.10, 'far')] if obj is bike else [])
    for at in places:
        one = lighter(wheel, 0.09, 'one'); one.data.transform(Matrix.Translation(at)); made.append(one)
    models.append(join(f'{obj.name}-far'))
    print('FAR', obj.name, sum(len(p.vertices) - 2 for p in models[-1].data.polygons))
for obj, ratio in ((bike, 0.6), (bike_front, 0.6), (bike_wheel, 0.6), (bus_wheel, 0.4), (car_wheel, 0.4)):
    bpy.context.view_layer.objects.active = obj
    less = obj.modifiers.new('d', 'DECIMATE'); less.ratio = ratio; bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.select_all(action='DESELECT')
for obj in models:
    obj.hide_render = False; obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{out}/vehicles.glb', export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_materials='NONE', export_yup=True, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True)
