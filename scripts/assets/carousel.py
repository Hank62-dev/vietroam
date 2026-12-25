"""Models a merry-go-round of the old kind: carved horses on brass poles, and one twelfth of the turning house around them.

  blender -b --factory-startup --python scripts/assets/carousel.py -- <out> [picture]

y is ahead, x to the right, z up, in metres. A horse has its middle at the origin; the house stands on z = 0 and its slice is centred on +y."""
import math, sys
import bmesh, bpy
from mathutils import Euler, Matrix, Vector, noise

out, *rest = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Roughness and metal of a piece
LACQUER, SATIN, GILT, BRASS, GLASS, LAMP = (0.24, 0), (0.55, 0), (0.3, 1), (0.2, 1), (0.04, 1), (0.12, 0)
# What the shader does with it: a coat in the colour of this very horse, a bulb
FIXED, PAINT, BULB = 0, 1, 6
GOLD, BRONZE, CREAM, RED, WINE, BLUE, TEAL, BLACK, SILVER, WOOD, ROSE = (0.86, 0.5, 0.13), (0.5, 0.26, 0.07), (0.82, 0.68, 0.44), (0.5, 0.018, 0.014), (0.24, 0.008, 0.02), (0.02, 0.07, 0.3), (0.01, 0.24, 0.24), (0.015, 0.013, 0.012), (0.75, 0.8, 0.84), (0.34, 0.17, 0.07), (0.62, 0.22, 0.26)
made, both = [], (-1, 1)


def link(mesh, name='piece'):
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def apply(obj):
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.transform(obj.matrix_world); obj.matrix_world = Matrix()


def finish(obj, color, kind, role=FIXED, angle=42):
    apply(obj)
    mesh = obj.data
    for layer in list(mesh.uv_layers):
        mesh.uv_layers.remove(layer)
    mesh.uv_layers.new(name='kind'); mesh.uv_layers.new(name='role')
    for i in range(len(mesh.loops)):
        mesh.uv_layers['kind'].data[i].uv = kind
        mesh.uv_layers['role'].data[i].uv = (role / 8, 0)
    paint = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, vertex in enumerate(mesh.vertices):
        shade = color(vertex.co, vertex.normal) if callable(color) else color
        paint.data[i].color = (*shade, 1)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    apply(obj)
    made.append(obj)
    return obj


def join(name):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in made:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = made[0]
    bpy.ops.object.join()
    obj = bpy.context.object; obj.name = obj.data.name = name
    made.clear()
    return obj


def spline(rows, steps):
    result = []
    for i in range(len(rows) - 1):
        p0, p1, p2, p3 = rows[max(i - 1, 0)], rows[i], rows[i + 1], rows[min(i + 2, len(rows) - 1)]
        for s in range(steps):
            t = s / steps
            result.append([0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)])
    result.append(list(rows[-1]))
    return result


def limb(rows, sides=8, steps=4, flat=1.0, cap=True):
    """A round skin along a soft line. A row: x, y, z, radius."""
    rows = spline([list(row) for row in rows], steps) if steps > 1 else rows
    verts, faces, side = [], [], None
    for i, (*p, radius) in enumerate(rows):
        ahead = (Vector(rows[min(i + 1, len(rows) - 1)][:3]) - Vector(rows[max(i - 1, 0)][:3])).normalized()
        side = ahead.orthogonal().normalized() if side is None else (side - ahead * side.dot(ahead)).normalized()
        up = ahead.cross(side)
        verts += [tuple(Vector(p) + (side * math.cos(k / sides * math.tau) * flat + up * math.sin(k / sides * math.tau)) * max(radius, 0.0008)) for k in range(sides)]
    for i in range(len(rows) - 1):
        faces += [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for k in range(sides)]
    if cap:
        faces += [tuple(range(sides))[::-1], tuple((len(rows) - 1) * sides + k for k in range(sides))]
    mesh = bpy.data.meshes.new('limb'); mesh.from_pydata(verts, [], faces); mesh.update()
    return link(mesh)


def ball(at, size, detail=12, turn=(0, 0, 0)):
    size = (size,) * 3 if isinstance(size, (int, float)) else size
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=detail, v_segments=max(detail // 2, 3), radius=1)
    mesh = bpy.data.meshes.new('ball'); bm.to_mesh(mesh); bm.free()
    mesh.transform(Matrix.LocRotScale(Vector(at), Euler(turn), Vector(size)))
    return link(mesh)


def melt(parts, voxel, rounds, name):
    """One smooth body out of many overlapping pieces, like clay."""
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    body = bpy.context.object; body.name = name
    remesh = body.modifiers.new('r', 'REMESH'); remesh.mode = 'VOXEL'; remesh.voxel_size = voxel
    smooth = body.modifiers.new('s', 'SMOOTH'); smooth.factor = 0.5; smooth.iterations = rounds
    apply(body)
    return body


def cloth(body, inside, out_, color, kind, thin=0.8, role=FIXED):
    """A piece of the body's own skin, laid on top of it, so that it always fits."""
    mesh = body.data.copy(); obj = link(mesh, 'cloth')
    bm = bmesh.new(); bm.from_mesh(mesh)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not inside(f.calc_center_median(), f.normal)], context='FACES')
    if not bm.faces:
        raise SystemExit('nothing is inside')
    # Straighter borders
    for _ in range(3):
        for v in [v for v in bm.verts if v.is_boundary]:
            near = [e.other_vert(v).co for e in v.link_edges if e.is_boundary]
            if len(near) == 2:
                v.co = v.co * 0.5 + (near[0] + near[1]) * 0.25
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * out_
    bm.to_mesh(mesh); bm.free()
    skin = obj.modifiers.new('t', 'SOLIDIFY'); skin.thickness = out_ * 0.95; skin.offset = -1
    less = obj.modifiers.new('d', 'DECIMATE'); less.ratio = thin
    return finish(obj, color, kind, role)


def lighter(obj, ratio, name):
    copy = obj.copy(); copy.data = obj.data.copy(); copy.name = copy.data.name = name; bpy.context.collection.objects.link(copy)
    less = copy.modifiers.new('d', 'DECIMATE'); less.ratio = ratio
    apply(copy)
    return copy


# --- The horse -------------------------------------------------------------------------------------------------------

def horse(name, pose, main, second, blanket):
    """A jumper with its legs in the air, its head thrown up or bent down, a carved mane, and a saddle on a blanket."""
    head_up = pose
    lift = lambda y, z: (y, z) if head_up else (y + 0.05, z - 0.13)
    parts = [limb([(0, 0.52, 0.03, 0.15), (0, 0.42, 0.01, 0.225), (0, 0.18, -0.02, 0.245), (0, -0.12, -0.015, 0.24), (0, -0.36, 0.035, 0.245), (0, -0.52, 0.03, 0.2), (0, -0.63, 0.02, 0.1)], 18, 3)]
    for s in both:
        parts += [ball((s * 0.1, 0.42, -0.03), (0.13, 0.17, 0.2)), ball((s * 0.105, -0.4, 0.0), (0.145, 0.21, 0.235)), ball((s * 0.06, 0.54, -0.02), (0.1, 0.1, 0.12))]
    # Neck and head
    poll, brow, nose = lift(0.80, 0.70), lift(0.90, 0.67), lift(1.14, 0.44)
    parts += [limb([(0, 0.36, 0.08, 0.2), (0, 0.55, 0.24, 0.185), (0, 0.69, 0.42, 0.14), (0, (0.69 + poll[0]) / 2 + 0.02, (0.42 + poll[1]) / 2 + 0.03, 0.118), (0, *poll, 0.1)], 16, 3, 0.74)]
    parts += [limb([(0, *poll, 0.088), (0, *brow, 0.097), (0, (brow[0] * 2 + nose[0]) / 3, (brow[1] * 2 + nose[1]) / 3 - 0.012, 0.086), (0, (brow[0] + nose[0] * 2) / 3, (brow[1] + nose[1] * 2) / 3, 0.062), (0, *nose, 0.056), (0, nose[0] + 0.028, nose[1] - 0.03, 0.04)], 14, 3, 0.8)]
    jaw = lift(0.89, 0.575)
    parts += [limb([(0, *jaw, 0.07), (0, jaw[0] + 0.1, jaw[1] - 0.09, 0.045), (0, jaw[0] + 0.185, jaw[1] - 0.17, 0.032), (0, jaw[0] + 0.205, jaw[1] - 0.18, 0.026)], 10, 3, 0.8)]
    for s in both:
        parts += [ball((s * 0.05, jaw[0] - 0.005, jaw[1] + 0.02), (0.035, 0.066, 0.066)), ball((s * 0.03, nose[0] + 0.012, nose[1] + 0.012), (0.026, 0.034, 0.03)), limb([(s * 0.045, poll[0] + 0.0, poll[1] + 0.06, 0.032), (s * 0.058, poll[0] + 0.005, poll[1] + 0.13, 0.026), (s * 0.05, poll[0] + 0.025, poll[1] + 0.195, 0.006)], 8, 2, 0.62)]
    # Legs, no two alike
    front = [[(0.52, -0.2), (0.80, -0.22), (0.84, -0.285), (0.70, -0.50), (0.655, -0.565)], [(0.50, -0.22), (0.74, -0.36), (0.75, -0.43), (0.55, -0.60), (0.50, -0.65)]]
    back = [[(-0.42, -0.27), (-0.64, -0.42), (-0.67, -0.475), (-0.80, -0.71), (-0.85, -0.77)], [(-0.33, -0.28), (-0.50, -0.50), (-0.525, -0.56), (-0.64, -0.80), (-0.69, -0.865)]]
    hoofs = []
    for s, legs in ((-1, (front[0], back[1])), (1, (front[1], back[0]))):
        for row, start, thick in ((legs[0], (0.44, -0.06), (0.115, 0.084, 0.05, 0.054, 0.034, 0.04)), (legs[1], (-0.42, -0.05), (0.165, 0.112, 0.056, 0.058, 0.035, 0.041))):
            x = s * 0.125
            line = [(x * 0.9, *start, thick[0])] + [(x * (1.05 + 0.03 * i), *p, thick[i + 1]) for i, p in enumerate(row)]
            parts.append(limb(line, 12, 3))
            a, b = Vector((x, *row[-2])), Vector((x, *row[-1]))
            hoofs.append((b, (b - a).normalized(), x))
    body = melt(parts, 0.0135, 7, name)

    coat_far = lambda co: 0.8 + 0.2 * min(max((co.z + 0.62) / 0.7, 0), 1)
    def coat(co, normal):
        spots = 1 - 0.09 * max(noise.noise(co * 9), 0) - 0.05 * max(noise.noise(co * 23), 0)
        muzzle = min(max((co.y - nose[0] + 0.07) / 0.09, 0), 1) if co.z > 0.2 else 0
        tone = coat_far(co) * spots * (1 - 0.35 * muzzle)
        return (tone, tone * (1 - 0.05 * muzzle), tone * (1 - 0.06 * muzzle))
    skin = link(body.data.copy(), 'skin')
    less = skin.modifiers.new('d', 'DECIMATE'); less.ratio = min(3600 / len(skin.data.polygons) / 2, 1)
    finish(skin, coat, LACQUER, PAINT, 60)
    for at, way, x in hoofs:
        turn = way.to_track_quat('-Z', 'Y').to_euler()
        hoof = limb([(0, 0, 0.012, 0.037), (0, 0, -0.03, 0.045), (0, 0.004, -0.068, 0.054), (0, 0.004, -0.072, 0.03)], 12, 1)
        hoof.matrix_world = Matrix.LocRotScale(at, turn, None); finish(hoof, GOLD, GILT)
    # Eyes, nostrils, the open mouth
    for s in both:
        eye = (s * 0.0735, brow[0] + 0.035, brow[1] - 0.005)
        finish(ball(eye, (0.012, 0.024, 0.021), 10), (0.75, 0.72, 0.66), LACQUER); finish(ball((eye[0] + s * 0.006, eye[1] + 0.002, eye[2]), (0.0095, 0.016, 0.017), 10), BLACK, (0.05, 0))
        finish(ball((s * 0.048, nose[0] + 0.022, nose[1] + 0.012), (0.009, 0.014, 0.012), 8), (0.1, 0.02, 0.02), SATIN)
    finish(limb([(0, jaw[0] + 0.115, jaw[1] - 0.06, 0.03), (0, jaw[0] + 0.215, jaw[1] - 0.15, 0.03)], 8, 1, 0.9), (0.32, 0.02, 0.03), SATIN)
    # Mane: carved locks that fall to both sides, and a forelock
    crest = spline([[poll[0] - 0.03, poll[1] + 0.095], [0.69, (poll[1] + 0.42) / 2 + 0.145], [0.57, 0.475], [0.44, 0.345], [0.32, 0.24]], 4)
    hair = lambda tone: (lambda co, normal: tuple(c * (0.72 + 0.4 * abs(math.sin(co.z * 60 + co.y * 38))) for c in tone))
    for i, (y, z) in enumerate(crest):
        for s in both:
            swing, long = 0.03 * math.sin(i * 1.9 + s), 0.24 + 0.07 * math.sin(i * 1.3 + s * 2)
            finish(limb([(0, y + 0.01, z - 0.02, 0.026), (s * 0.05, y - 0.012, z + 0.022, 0.033), (s * 0.108, y - 0.06 + swing, z - 0.07, 0.032), (s * 0.137, y - 0.075 - swing, z - long * 0.66, 0.026), (s * 0.128, y - 0.125 + swing, z - long, 0.004)], 6, 3, 0.62), hair(second), SATIN, FIXED, 70)
    for s in (-0.6, 0.1, 0.8):
        finish(limb([(s * 0.03, poll[0] - 0.01, poll[1] + 0.09, 0.02), (s * 0.05, poll[0] + 0.06, poll[1] + 0.1, 0.026), (s * 0.075, poll[0] + 0.12, poll[1] + 0.03, 0.02), (s * 0.06, poll[0] + 0.15, poll[1] - 0.045, 0.003)], 6, 3, 0.6), hair(second), SATIN, FIXED, 70)
    # Tail
    for i in range(9):
        a = i / 9 * math.tau; dx, dz = 0.035 * math.cos(a), 0.035 * math.sin(a); long = 0.62 + 0.07 * math.sin(i * 2.3)
        finish(limb([(dx * 0.3, -0.60, 0.13 + dz * 0.3, 0.022), (dx, -0.73, 0.17 + dz, 0.034), (dx * 2, -0.86 + dz * 0.5, 0.05 + dz, 0.042), (dx * 2.4, -0.90 + dz, -0.18, 0.036), (dx * 1.5, -0.86 + dz * 1.4, -0.18 - long * 0.42, 0.028), (dx * 2.2, -0.95 + dz, -0.2 - long * 0.62, 0.003)], 6, 3, 0.8), hair(second), SATIN, FIXED, 70)
    # Blanket with a golden border, girth, breast collar and bridle
    trunk = lambda co: abs(co.x) < 0.33 and co.z > -0.5
    edge = lambda y: -0.11 - 0.07 * math.cos(y * 26)
    back_cloth = lambda co, grow=0.0: -0.29 - grow < co.y < 0.235 + grow and co.z > edge(co.y) - grow and trunk(co)
    cloth(body, lambda co, n: back_cloth(co, 0.022), 0.007, GOLD, GILT, 0.35)
    cloth(body, lambda co, n: back_cloth(co), 0.013, main, SATIN, 0.35)
    spot = lambda co, size: (co.y + 0.03) ** 2 / 0.026 + (co.z + 0.02) ** 2 / 0.015 < size and abs(co.x) > 0.1
    cloth(body, lambda co, n: spot(co, 1.0), 0.017, GOLD, GILT, 0.35)
    cloth(body, lambda co, n: spot(co, 0.62), 0.021, blanket, SATIN, 0.35)
    cloth(body, lambda co, n: abs(co.y - 0.10) < 0.026 and co.z < 0.0 and trunk(co), 0.008, second if sum(second) < 1 else WINE, SATIN, 0.5)
    collar = lambda co: abs(co.z + 0.045 - (0.62 - co.y) * 0.55) < 0.034 and 0.2 < co.y < 0.75 and abs(co.x) < 0.3 and co.z < 0.24
    cloth(body, lambda co, n: collar(co), 0.012, main, SATIN, 0.45)
    breech = lambda co: abs(co.z - 0.075 - (co.y + 0.29) * 0.12) < 0.026 and -0.75 < co.y < -0.27
    cloth(body, lambda co, n: breech(co), 0.011, main, SATIN, 0.45)
    along = lambda co: ((co.y - brow[0]) * (nose[0] - brow[0]) + (co.z - brow[1]) * (nose[1] - brow[1])) / ((nose[0] - brow[0]) ** 2 + (nose[1] - brow[1]) ** 2)
    on_head = lambda co: co.y > poll[0] - 0.09 and co.z > jaw[1] - 0.22 and co.z > 0.3
    for at in (0.0, 0.62):
        cloth(body, lambda co, n, at=at: on_head(co) and abs(along(co) - at) < 0.05 and co.z < poll[1] + 0.07, 0.007, main if at else GOLD, SATIN if at else GILT, 0.6)
    for s in both:
        # Jewels: on collar, blanket and bridle
        for y, z in ((0.60, 0.0), (0.49, 0.04), (0.38, 0.1)):
            hit, at, normal, _ = body.ray_cast(Vector((s * 0.6, y, z)), Vector((-s, 0, 0)))
            if hit:
                finish(ball(at + normal * 0.012, 0.017, 8), GOLD, GILT)
        for y in (-0.22, -0.1, 0.02, 0.14):
            hit, at, normal, _ = body.ray_cast(Vector((s * 0.6, y, edge(y) + 0.035)), Vector((-s, 0, 0)))
            if hit:
                finish(ball(at + normal * 0.015, 0.014, 8), blanket, (0.08, 0.2))
        ring_at = Vector((s * 0.068, brow[0] + (nose[0] - brow[0]) * 0.62, brow[1] + (nose[1] - brow[1]) * 0.62 - 0.03))
        finish(ball(ring_at, 0.018, 8), GOLD, GILT)
        # Reins
        finish(limb([(ring_at.x, ring_at.y, ring_at.z, 0.007), (s * 0.13, 0.74, 0.38, 0.007), (s * 0.12, 0.42, 0.32, 0.007), (s * 0.03, 0.2, 0.315, 0.007)], 5, 4), GOLD, SATIN)
        # Stirrup: strap and iron
        finish(limb([(s * 0.19, 0.06, 0.2, 0.012), (s * 0.262, 0.07, 0.0, 0.012), (s * 0.27, 0.075, -0.19, 0.012)], 6, 3, 2.0), WOOD, SATIN)
        iron = [(s * 0.27, 0.075 + 0.05 * math.sin(a), -0.245 + 0.055 * math.cos(a), 0.0075) for a in [k / 10 * math.tau for k in range(11)]]
        finish(limb(iron, 5, 1), BRASS and GOLD, BRASS)
    seat = melt([ball((0, 0.02, 0.255), (0.145, 0.2, 0.05), 16), ball((0, 0.165, 0.31), (0.075, 0.045, 0.06), 14), ball((0, -0.165, 0.31), (0.135, 0.045, 0.07), 14), *[ball((s * 0.15, 0.03, 0.15), (0.05, 0.115, 0.13), 14) for s in both]], 0.013, 6, 'seat')
    less = seat.modifiers.new('d', 'DECIMATE'); less.ratio = 0.22
    bpy.data.objects.remove(body)
    finish(seat, lambda co, n: GOLD if co.z > 0.335 else (0.3, 0.12, 0.045), (0.35, 0), FIXED, 60)
    return join(name)


def brass_pole():
    """Twisted brass from below the platform to above the ceiling, with knobs above and below the horse."""
    verts, faces, sides, rows = [], [], 8, 74
    for i in range(rows + 1):
        z = -1.5 + 5.1 * i / rows; twist = z * 9
        for k in range(sides):
            a = k / sides * math.tau + twist; r = 0.0245 if k % 2 else 0.0185
            verts.append((r * math.cos(a), 0.0 + r * math.sin(a), z))
    for i in range(rows):
        faces += [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for k in range(sides)]
    mesh = bpy.data.meshes.new('pole'); mesh.from_pydata(verts, [], faces); mesh.update()
    finish(link(mesh), GOLD, BRASS, FIXED, 70)
    for z in (0.33, -0.27):
        finish(ball((0, 0, z), (0.042, 0.042, 0.03), 12), GOLD, GILT)
    pole = join('pole'); pole.location = (0, 0.225, 0); apply(pole)
    return pole


# --- The house, one twelfth of it --------------------------------------------------------------------------------------

SLICES, OUTER, INNER, DECK, CEILING = 12, 7.9, 1.75, 0.42, 4.55
HALF = math.pi / SLICES


def on(angle, radius, z):
    return Vector((math.sin(angle) * radius, math.cos(angle) * radius, z))


def sheet(rows, color, kind, role=FIXED, thick=0.0, angle=42):
    """A skin over rows of points."""
    across = len(rows[0]); mesh = bpy.data.meshes.new('sheet')
    mesh.from_pydata([tuple(p) for row in rows for p in row], [], [(i * across + k, i * across + k + 1, (i + 1) * across + k + 1, (i + 1) * across + k) for i in range(len(rows) - 1) for k in range(across - 1)]); mesh.update()
    obj = link(mesh)
    if thick:
        solid = obj.modifiers.new('t', 'SOLIDIFY'); solid.thickness = thick; solid.offset = 0
    return finish(obj, color, kind, role, angle)


def bulbs(points, size=0.045):
    for p in points:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=size); mesh = bpy.data.meshes.new('bulb'); bm.to_mesh(mesh); bm.free()
        mesh.transform(Matrix.Translation(p)); finish(link(mesh), (1, 0.86, 0.6), LAMP, BULB, 80)


def board(u, v, lift_=0.0):
    """A point on the rounding board: u from -1 to 1 across the slice, v from 0 at the bottom to 1 at the top. It leans outwards, and bulges."""
    crown = 0.62 * max(math.cos(((u + 1) % 2 - 1) * math.pi / 2), 0) ** 0.8 if v > 0 else 0
    z = 4.32 + v * (1.18 + crown) + 0.12 * (1 - v) * abs(math.cos(u * math.pi * 1.5))
    radius = OUTER + 0.42 * v + 0.12 * math.sin(v * math.pi) + lift_
    return on(u * HALF, radius, z)


def scroll(centre, size, turns, way, start, lift_=0.05, thick=0.034):
    """A carved spiral on the board, that gets thinner towards its eye."""
    line = []
    for i in range(20):
        t = i / 19; a = start + way * turns * math.tau * t; r = size * (1 - t) ** 0.9 + 0.02
        line.append((*board(centre[0] + math.cos(a) * r / 2.05, centre[1] + math.sin(a) * r / 1.55, lift_), thick * (1 - 0.55 * t)))
    finish(limb(line, 6, 1), GOLD, GILT)
    finish(ball(board(*centre, lift_), 0.05, 8), GOLD, GILT)


def leaf(at, way, size, lift_=0.05):
    """An acanthus leaf: three lobes."""
    for bend_, long in ((-0.55, 0.7), (0, 1), (0.55, 0.7)):
        a = way + bend_; tip = (at[0] + math.cos(a) * size * long / 2.05, at[1] + math.sin(a) * size * long / 1.55); mid = ((at[0] + tip[0]) / 2, (at[1] + tip[1]) / 2)
        finish(limb([(*board(*at, lift_), 0.03), (*board(*mid, lift_ + 0.03), 0.055), (*board(*tip, lift_), 0.004)], 6, 3, 0.55), GOLD, GILT)


def crown_slice():
    us = [-1 + i / 12 for i in range(25)]
    # The painted board: cream in the middle, red towards the borders, and its back
    fine = [-1 + i / 20 for i in range(41)]
    sheet([[board(u, v / 9) for u in fine] for v in range(10)], RED, LACQUER, FIXED, 0.05)
    field = lambda a, r, lift_: board(max(min(0.7 * r * math.copysign(abs(math.cos(a)) ** 0.62, math.cos(a)), 0.86), -0.86), 0.52 + 0.40 * r * math.copysign(abs(math.sin(a)) ** 0.62, math.sin(a)), lift_)
    around = [k / 56 * math.tau for k in range(57)]
    sheet([[field(a, r, 0.035) for a in around] for r in (1.0, 0.8, 0.62)], CREAM, LACQUER); finish(limb([(*field(a, 1.0, 0.035), 0.022) for a in around], 5, 1), GOLD, GILT)
    # Mouldings along the edges, pearls below, scallops with bulbs
    finish(limb([(*board(u, 1, 0.02), 0.062) for u in us], 8, 1), GOLD, GILT); finish(limb([(*board(u, 0.05, 0.05), 0.05) for u in us], 8, 1), GOLD, GILT)
    finish(limb([(*board(u, 0.93, 0.045), 0.02) for u in us], 5, 1), RED, LACQUER)
    drop = lambda u: 0.17 + 0.13 * abs(math.sin(u * math.pi * 2))
    lace = [-1 + i / 32 for i in range(65)]
    sheet([[board(u, 0.03, 0.02) for u in lace], [board(u, 0, 0.03) - Vector((0, 0, drop(u))) for u in lace]], CREAM, SATIN, FIXED, 0.025)
    finish(limb([(*(board(u, 0, 0.035) - Vector((0, 0, drop(u)))), 0.02) for u in lace], 4, 1), GOLD, GILT)
    bulbs([board(u, 0, 0.075) - Vector((0, 0, drop(u) - 0.04)) for u in [-0.96 + i * 0.128 for i in range(16)]], 0.04)
    bulbs([board(u, 1, 0.1) for u in [-0.72 + i * 0.16 for i in range(10)]], 0.038)
    # The oval mirror
    oval = lambda a, r, lift_: board(0.36 * r * math.cos(a), 0.52 + 0.27 * r * math.sin(a), lift_)
    round_ = [k / 28 * math.tau for k in range(29)]
    sheet([[oval(a, r, 0.05) for a in round_] for r in (0.9, 0.02)], SILVER, GLASS)
    for r, thick, color, kind in ((1.0, 0.055, GOLD, GILT), (1.27, 0.04, GOLD, GILT)):
        finish(limb([(*oval(a, r, 0.07), thick) for a in round_], 7, 1), color, kind)
    sheet([[oval(a, r, 0.055) for a in round_] for r in (1.27, 0.98)], RED, LACQUER)
    bulbs([oval(k / 18 * math.tau, 1.135, 0.1) for k in range(18)], 0.042)
    # Carving around it
    for s in both:
        for c, size, turns, way, start in (((s * 0.66, 0.30), 0.30, 1.35, -s, math.pi / 2), ((s * 0.62, 0.74), 0.26, 1.3, s, -math.pi / 2), ((s * 0.24, 1.0), 0.22, 1.25, s, 0 if s < 0 else math.pi)):
            scroll(c, size, turns, way, start)
        leaf((s * 0.5, 0.18), 0.4 if s > 0 else math.pi - 0.4, 0.42); leaf((s * 0.5, 0.86), -0.2 if s > 0 else math.pi + 0.2, 0.36)
    leaf((0, 0.17), -math.pi / 2, 0.3, 0.08); leaf((0, 0.98), math.pi / 2, 0.4, 0.06)
    finish(ball(board(0, 1.16, 0.03), (0.13, 0.08, 0.17), 12), GOLD, GILT); finish(ball(board(0, 1.31, 0.03), 0.075, 10), GOLD, GILT)
    # The shield over the joint between two boards
    shield = lambda a, r: (1 + 0.155 * r * math.cos(a) * (1 - 0.32 * math.sin(a)), 0.62 + 0.62 * r * math.sin(a))
    ring_ = [k / 30 * math.tau for k in range(31)]
    sheet([[board(*shield(a, r), 0.17 - 0.03 * r) for a in ring_] for r in (1, 0.75, 0.5, 0.02)], lambda co, n: BLUE, LACQUER, FIXED, 0)
    for r, thick in ((1.02, 0.065), (0.7, 0.03)):
        finish(limb([(*board(*shield(a, r), 0.17), thick) for a in ring_], 7, 1), GOLD, GILT)
    bulbs([board(*shield(k / 18 * math.tau, 0.86), 0.19) for k in range(18)], 0.04)
    # A face in a wreath of leaves, as on the old ones
    face = board(1, 0.66, 0.2); face_turn = (0, 0, -HALF)
    finish(ball(face, (0.13, 0.1, 0.17), 16, face_turn), GOLD, GILT); finish(ball(board(1, 0.655, 0.31), (0.022, 0.035, 0.04), 8, face_turn), GOLD, GILT); finish(ball(board(1, 0.585, 0.29), (0.045, 0.02, 0.012), 8, face_turn), BRONZE, GILT)
    for s in both:
        finish(ball(board(1 + s * 0.02, 0.69, 0.295), (0.022, 0.012, 0.012), 8, face_turn), BRONZE, GILT)
    for k in range(13):
        a = k / 13 * math.tau; tip = (1 + 0.125 * math.cos(a), 0.66 + 0.24 * math.sin(a)); root = (1 + 0.05 * math.cos(a), 0.66 + 0.09 * math.sin(a))
        finish(limb([(*board(*root, 0.2), 0.02), (*board((root[0] + tip[0]) / 2, (root[1] + tip[1]) / 2, 0.24), 0.045), (*board(*tip, 0.19), 0.004)], 6, 2, 0.6), GOLD, GILT)
    top = board(1, 1.34, 0.12)
    finish(ball(top, (0.12, 0.09, 0.12), 12, face_turn), GOLD, GILT); finish(ball(top + Vector((0, 0, 0.17)), 0.06, 10), GOLD, GILT)
    for s in both:
        finish(limb([(*board(1 + s * 0.02, 1.2, 0.13), 0.045), (*board(1 + s * 0.1, 1.33, 0.13), 0.05), (*board(1 + s * 0.15, 1.24, 0.13), 0.04), (*board(1 + s * 0.11, 1.17, 0.13), 0.02)], 7, 4), GOLD, GILT)
    leaf((1, 0.03), -math.pi / 2, 0.34, 0.15)


def inner_slice():
    deep = lambda a, r, z: on(a, r, z)
    angles = [-HALF + k * HALF / 4 for k in range(9)]
    # Ceiling: painted cloth between the beams, the beams with bulbs, cranks and bearings of brass
    sheet([[deep(a, r, CEILING + 0.05 + 0.1 * math.cos(a / HALF * math.pi / 2)) for a in angles[::-1]] for r in (INNER, 3.4, 5.4, OUTER + 0.1)], lambda co, n: ROSE if (co.xy.length % 1.9) > 0.22 else CREAM, SATIN)
    beam = [[Vector((s * w, r, CEILING - h)) for s, w, h in ((-1, 0.085, 0), (-1, 0.085, 0.16), (-1, 0.05, 0.21), (1, 0.05, 0.21), (1, 0.085, 0.16), (1, 0.085, 0))] for r in (INNER - 0.05, OUTER)]
    turn = Matrix.Rotation(-HALF, 4, 'Z')
    sheet([[turn @ p for p in row] for row in beam][::-1], CREAM, LACQUER)
    bulbs([turn @ Vector((0, 2.3 + i * 0.55, CEILING - 0.235)) for i in range(10)], 0.042)
    bulbs([Vector((0, 2.5 + i * 0.9, CEILING + 0.1)) for i in range(6)], 0.04)
    for r in (5.95, 4.05):
        finish(limb([(0, r, CEILING + 0.16, 0.16), (0, r, CEILING + 0.04, 0.17), (0, r, CEILING - 0.02, 0.1), (0, r, CEILING - 0.07, 0.06)], 14, 1), GOLD, GILT)
    # The drum in the middle: a mirror in a pointed frame on each side, and two cornices
    wide = math.tan(HALF) * INNER
    flat = lambda x, z, lift_=0.0: Vector((x, INNER * math.cos(HALF) + 0.0 + lift_, z))
    wide = math.sin(HALF) * INNER
    sheet([[flat(wide, z), flat(-wide, z)] for z in (DECK, 1.1, 1.12, 4.1, CEILING + 0.1)], lambda co, n: WINE if co.z < 1.11 else RED, LACQUER)
    arch = lambda r, lift_: [flat(x * r, 1.35 + (z - 1.35) * (0.5 + r / 2) + (1 - r) * 0.5, lift_) for x, z in [(wide * 0.72, 1.35), (wide * 0.72, 2.9)] + [(wide * 0.72 * math.cos(k / 10 * math.pi), 2.9 + 0.62 * math.sin(k / 10 * math.pi)) for k in range(1, 10)] + [(-wide * 0.72, 2.9), (-wide * 0.72, 1.35), (wide * 0.72, 1.35)]]
    sheet([arch(1, 0.02), [flat(0, 2.3, 0.02)] * len(arch(1, 0))], SILVER, GLASS)
    finish(limb([(*p, 0.032) for p in arch(1, 0.03)], 6, 1), GOLD, GILT)
    bulbs([p + Vector((0, 0.04, 0)) for p in arch(1.2, 0.02)[1:-2]], 0.034)
    finish(ball(flat(0, 0.8, 0.02), (0.2, 0.05, 0.16), 12), GOLD, GILT)
    for z, thick in ((1.12, 0.05), (4.1, 0.07), (DECK + 0.06, 0.06), (4.42, 0.05)):
        finish(limb([(*flat(-wide, z, 0.03), thick), (*flat(wide, z, 0.03), thick)], 7, 1), GOLD, GILT)
    finish(limb([(*(turn @ Vector((0, INNER + 0.02, z))), 0.05) for z in (DECK, 4.5)], 8, 1), GOLD, GILT)
    # Deck of boards with a brass rim, and the step below it
    sheet([[deep(a, r, DECK) for a in angles[::-1]] for r in (INNER, 2.6, 3.4, 4.2, 5, 5.8, 6.6, 7.4)], lambda co, n: tuple(c * (0.82 + 0.3 * noise.noise(Vector((co.xy.length * 0.4, math.atan2(co.x, co.y) * 40, 0)))) for c in WOOD), (0.4, 0))
    sheet([[deep(a, 7.4, z) for a in angles[::-1]] for z in (DECK, 0.06)], RED, LACQUER)
    for z, r in ((DECK - 0.01, 7.42), (0.1, 7.42)):
        finish(limb([(*deep(a, r, z), 0.04) for a in angles], 6, 1), GOLD, GILT)
    # The roof: striped canvas in a soft curve up to the lantern
    roof = [(OUTER + 0.42, 5.5), (6.4, 5.98), (4.4, 6.75), (2.4, 7.7), (1.0, 8.5), (0.32, 8.95)]
    sheet([[deep(a, r, z + 0.05 * math.cos(a / HALF * math.pi / 2)) for a in angles] for r, z in spline([list(p) for p in roof], 2)], lambda co, n: RED if abs(math.atan2(co.x, co.y)) < HALF * 0.52 else CREAM, SATIN)
    finish(limb([(*deep(HALF, r, z + 0.03), 0.035) for r, z in roof], 5, 2), GOLD, GILT)


def slice_():
    crown_slice(); inner_slice()
    return join('slice')


def finial():
    finish(limb([(0, 0, 8.7, 0.5), (0, 0, 8.95, 0.46), (0, 0, 9.05, 0.3), (0, 0, 9.4, 0.24), (0, 0, 9.6, 0.34), (0, 0, 9.72, 0.12), (0, 0, 10.1, 0.05), (0, 0, 11.6, 0.022)], 16, 2), GOLD, GILT)
    finish(ball((0, 0, 10.0), 0.17, 14), GOLD, GILT)
    rows = [[Vector((0.02 + 1.3 * t, 0.12 * math.sin(t * 5), 11.5 - 0.1 * t - d * (0.62 - 0.4 * t))) for t in [i / 10 for i in range(11)]] for d in (0, 1)]
    sheet(rows, RED, SATIN, FIXED, 0.012)
    return join('finial')


def fence():
    """Two metres of iron railing with scrolls, along x."""
    iron, kind = (0.02, 0.022, 0.024), (0.42, 0.7)
    for z, thick in ((0.12, 0.02), (0.95, 0.026), (0.78, 0.014)):
        finish(limb([(-1, 0, z, thick), (1, 0, z, thick)], 6, 1), iron, kind)
    finish(limb([(-1, 0, 0, 0.034), (-1, 0, 1.08, 0.034)], 8, 1), iron, kind); finish(ball((-1, 0, 1.13), 0.055, 10), GOLD, GILT)
    for k in range(4):
        x = -0.75 + k * 0.5
        for s in both:
            for up in both:
                line = []
                for i in range(16):
                    t = i / 15; a = up * (math.pi / 2 - t * 2.9 * math.pi * 0.62); r = 0.115 * (1 - 0.72 * t)
                    line.append((x + s * (0.115 - r * math.sin(abs(a)) * 0.5 + r * math.cos(a) * 0.45), 0, 0.45 + up * (0.17 + r * math.cos(a) * 1.15 * (1 if t < 0.5 else 0.9)), 0.0105))
                finish(limb(line, 4, 1), iron, kind)
        finish(limb([(x + 0.25, 0, 0.12, 0.011), (x + 0.25, 0, 0.78, 0.011)], 5, 1), iron, kind)
        finish(ball((x, 0, 0.45), (0.035, 0.02, 0.05), 8), GOLD, GILT)
        finish(ball((x, 0, 0.865), (0.05, 0.012, 0.05), 8), iron, kind)
    return join('fence')


def chariot():
    """A swan-necked carriage for two, looking along +y."""
    for s in both:
        out_line = [(-0.72, 0.2), (-0.86, 0.75), (-0.74, 1.22), (-0.45, 1.12), (-0.2, 0.78), (0.2, 0.68), (0.62, 0.85), (0.86, 1.3), (0.98, 0.95), (0.86, 0.42), (0.55, 0.2)]
        ring_ = spline([list(p) for p in out_line], 3); middle = Vector((s * 0.52, 0, 0.5))
        sheet([[Vector((s * 0.52, y, z)) for y, z in ring_], [middle.lerp(Vector((s * 0.52, y, z)), 0.02) for y, z in ring_]], lambda co, n: RED if abs(co.y) < 0.6 else BLUE, LACQUER, FIXED, 0.05)
        finish(limb([(s * 0.53, y, z, 0.04) for y, z in out_line], 7, 3), GOLD, GILT)
        for cy, cz, r in ((-0.45, 0.62, 0.22), (0.52, 0.55, 0.2), (0.05, 0.44, 0.15)):
            finish(limb([(s * 0.565, cy + r * (1 - t) * math.cos(t * 8), cz + r * (1 - t) * math.sin(t * 8), 0.026 * (1 - t * 0.5)) for t in [i / 16 for i in range(17)]], 6, 1), GOLD, GILT)
            finish(ball((s * 0.57, cy, cz), 0.045, 8), GOLD, GILT)
    def slab(size, at, color, kind):
        bpy.ops.mesh.primitive_cube_add(size=1); obj = bpy.context.object; obj.data.transform(Matrix.LocRotScale(Vector(at), None, Vector(size)))
        bevel = obj.modifiers.new('b', 'BEVEL'); bevel.width = 0.03; bevel.segments = 2; finish(obj, color, kind)
    slab((1.0, 1.5, 0.1), (0, 0, 0.18), CREAM, LACQUER); slab((0.98, 0.5, 0.16), (0, -0.36, 0.5), WINE, SATIN); slab((0.98, 0.14, 0.62), (0, -0.64, 0.82), WINE, SATIN); slab((0.98, 0.5, 0.25), (0, -0.36, 0.32), CREAM, LACQUER)
    return join('chariot')


models = [horse('horse-a', True, RED, (0.82, 0.74, 0.58), GOLD), horse('horse-b', False, BLUE, (0.028, 0.018, 0.014), (0.6, 0.03, 0.03)), horse('horse-c', True, TEAL, (0.42, 0.2, 0.06), CREAM)]
models.append(brass_pole())
house = slice_(); models += [house, finial(), fence(), chariot()]
for obj in models:
    print('MODEL', obj.name, sum(len(p.vertices) - 2 for p in obj.data.polygons))

if rest:
    # A look at the horse, the slice, and the whole
    material = bpy.data.materials.new('look'); material.use_nodes = True
    nodes, wires = material.node_tree.nodes, material.node_tree.links
    shader = nodes['Principled BSDF']; colour = nodes.new('ShaderNodeVertexColor'); colour.layer_name = 'Color'; wires.new(colour.outputs[0], shader.inputs['Base Color'])
    kind = nodes.new('ShaderNodeUVMap'); kind.uv_map = 'kind'; parts_ = nodes.new('ShaderNodeSeparateXYZ'); wires.new(kind.outputs[0], parts_.inputs[0]); wires.new(parts_.outputs[0], shader.inputs['Roughness']); wires.new(parts_.outputs[1], shader.inputs['Metallic'])
    for obj in models:
        obj.data.materials.clear(); obj.data.materials.append(material)
    world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; world.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.74, 0.88, 1)
    scene.render.engine = 'CYCLES'; scene.cycles.samples = 10; scene.cycles.use_denoising = True; scene.render.resolution_x, scene.render.resolution_y = 760, 560
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.5; sun.rotation_euler = (0.75, 0.3, 0.5); bpy.context.collection.objects.link(sun)
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera')); bpy.context.collection.objects.link(camera); scene.camera = camera
    def picture(name, eye, look, lens, shown):
        for obj in bpy.data.objects:
            if obj.type == 'MESH':
                obj.hide_render = obj not in shown
        camera.location = eye; camera.data.lens = lens; camera.rotation_euler = (Vector(look) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = f'{rest[0]}-{name}.png'; bpy.ops.render.render(write_still=True)
    def copy(obj, matrix):
        twin = obj.copy(); twin.matrix_world = matrix; bpy.context.collection.objects.link(twin); return twin
    trio = [copy(models[i], Matrix.Translation(((i - 1) * 0.0, (1 - i) * 2.3, 0))) for i in range(3)]
    picture('horses', (6.2, 1.2, 0.8), (0, 0, 0.05), 40, trio); picture('head', (1.9, 2.1, 0.7), (0, 0.45, 0.2), 45, [models[0]]); picture('back', (-2.2, -1.6, 0.9), (0, 0, 0.1), 40, [models[1]])
    whole = [copy(house, Matrix.Rotation(i * math.tau / 12, 4, 'Z')) for i in range(12)] + [models[5]]
    whole += [copy(models[i % 3], Matrix.Rotation(-(i + (j % 2) / 2) * math.tau / n, 4, 'Z') @ Matrix.Translation((0, r, 1.42 + 0.2 * math.sin(i * 2 + j))) @ Matrix.Rotation(math.pi / 2, 4, 'Z')) for j, (n, r) in enumerate(((14, 5.95), (10, 4.05))) for i in range(n)]
    whole += [copy(models[3], one.matrix_world) for one in whole[13:]]
    picture('whole', (0, 19, 2.4), (0, 0, 3.7), 30, whole); picture('near', (3, 11.5, 2), (0.6, 5, 4.0), 30, whole)

# Three of each: close by, across the square, and from afar. There are two dozen horses.
LEVELS = {'horse-a': (0.32, 0.085, 0.02), 'horse-b': (0.32, 0.085, 0.02), 'horse-c': (0.32, 0.085, 0.02), 'pole': (1, 0.4, 0.08), 'slice': (1, 0.36, 0.07), 'chariot': (1, 0.5, 0.15), 'fence': (0.7, 0.3, 0.06)}
for obj in list(models):
    near, *others = LEVELS.get(obj.name, (1,))
    models += [lighter(obj, ratio, f'{obj.name}-{level}') for level, ratio in zip(('mid', 'far'), others)]
    if near < 1:
        less = obj.modifiers.new('d', 'DECIMATE'); less.ratio = near; apply(obj)
bpy.ops.object.select_all(action='DESELECT')
for obj in models:
    obj.hide_render = False; obj.data.materials.clear(); obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{out}/carousel.glb', export_format='GLB', use_selection=True, export_apply=True, export_animations=False, export_materials='NONE', export_yup=True, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True)
