"""Sews the costumes of the traveller around bodies from Microsoft Rocketbox, after the costume sheets.

  blender -b --factory-startup --python scripts/assets/outfits.py -- <raw people> <folder with the sheets> [look]

All bodies of this family share one skeleton, so that one head fits on all of them. A jacket is the skin of the body
itself, moved outwards and cut open; its folds come from the photographed clothes, its colour from its points.
x to the side, -y to the front, z up, in metres."""
import math, re, sys
import bmesh, bpy
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

raw, folder, *look = sys.argv[sys.argv.index('--') + 1:]
HEAD = 'Male_Adult_10'
FACE = ('Eye', 'Jaw', 'Lip', 'Tongue', 'Mouth', 'Masseter', 'Caninus', 'Cheek', 'Nose', 'brow', 'Nub')
SHOULDER, ELBOW, WRIST = Vector((0.21, 0.025, 1.428)), Vector((0.416, 0.019, 1.23)), Vector((0.588, -0.081, 1.046))
UPPER, FORE = (ELBOW - SHOULDER).normalized(), (WRIST - ELBOW).normalized()
KNEE, ANKLE = Vector((0.109, -0.016, 0.497)), Vector((0.117, 0.015, 0.102))
PLAIN, CANVAS, GRAIN, CHECK, BLUE, BROCADE, KNIT, LOTUS, SILK, WOOL, WOODEN = range(11)
both = (-1, 1)
srgb = lambda text: tuple((int(text[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))
made = []


def is_face(name):
    return any(part in name for part in FACE)


def load(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=f'{raw}/{name}/{name}.fbx')
    new = [o for o in bpy.data.objects if o not in before]
    rig, mesh = next(o for o in new if o.type == 'ARMATURE'), max((o for o in new if o.type == 'MESH'), key=lambda o: len(o.data.polygons))
    for o in new:
        if o not in (rig, mesh):
            bpy.data.objects.remove(o)
    head, faces = mesh.vertex_groups['Bip01 Head'].index, {g.index for g in mesh.vertex_groups if is_face(g.name)}
    for v in mesh.data.vertices:
        extra = sum(g.weight for g in v.groups if g.group in faces)
        if extra:
            mesh.vertex_groups[head].add([v.index], extra, 'ADD')
    for g in [g for g in mesh.vertex_groups if is_face(g.name)]:
        mesh.vertex_groups.remove(g)
    return rig, mesh


def world(mesh, keep):
    """The faces that `keep` names, as an object of its own in metres, with weights."""
    copy = mesh.copy(); copy.data = mesh.data.copy(); copy.modifiers.clear(); copy.parent = None
    bpy.context.collection.objects.link(copy)
    copy.data.transform(mesh.matrix_world); copy.matrix_world = Matrix()
    bm = bmesh.new(); bm.from_mesh(copy.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f)], context='FACES')
    bm.to_mesh(copy.data); bm.free()
    return copy


def paint(obj, cell, color, tile=PLAIN):
    """Which picture the faces use, and their colour. Cells: photo, head, folds, hair. Without a cell, the tile of cloth: its uv runs from 0 to 1."""
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name='UVMap')
    uv = mesh.uv_layers[0].data
    layer = mesh.color_attributes.get('Tint') or mesh.color_attributes.new('Tint', 'FLOAT_COLOR', 'CORNER')
    for poly in mesh.polygons:
        c = cell(poly) if callable(cell) else cell
        for i in poly.loop_indices:
            u, v = uv[i].uv
            if c is not None:
                if not (-0.02 <= u <= 1.02 and -0.02 <= v <= 1.02):
                    u, v = u % 1, v % 1
                uv[i].uv = ((u + c) / 3.5, v) if c < 3 else ((u * 0.5 + 3) / 3.5, 0.5 + v * 0.5)
            else:
                u, v = 0.04 + 0.92 * min(max(u, 0), 1), 0.04 + 0.92 * min(max(v, 0), 1)
                uv[i].uv = ((3 + (tile % 4 + u) / 8) / 3.5, 0.5 - (tile // 4 + 1 - v) / 8)
            shade = color(mesh.vertices[mesh.loops[i].vertex_index].co, poly) if callable(color) else color
            layer.data[i].color = (*shade, 1)
    return obj


def weigh(obj, to=None):
    """Moves along with the nearest point of the body, or with one bone."""
    if to:
        obj.vertex_groups.new(name=to).add(range(len(obj.data.vertices)), 1, 'REPLACE'); return obj
    for v in obj.data.vertices:
        total = {}
        for _, i, away in tree.find_n(v.co, 4):
            for g in body.data.vertices[i].groups:
                name = body.vertex_groups[g.group].name
                total[name] = total.get(name, 0) + g.weight / (away + 0.004)
        whole = sum(total.values()) or 1
        for name, w in total.items():
            if w / whole > 0.02:
                (obj.vertex_groups.get(name) or obj.vertex_groups.new(name=name)).add([v.index], w / whole, 'REPLACE')
    return obj


def done(obj, angle=55):
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True); bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if not obj.data.has_custom_normals:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
        for mod in list(obj.modifiers):
            bpy.ops.object.modifier_apply(modifier=mod.name)
    made.append(obj)
    return obj


def grid(rows, color, tile=PLAIN, closed=False, long=1.0, wide=1.0, bone=None, thick=0.0, bow=None):
    """A piece of cloth over rows of points. `long` and `wide`: how often its pattern repeats along the rows and across them."""
    n = len(rows[0]); verts = [tuple(p) for row in rows for p in row]; faces, uvs = [], []
    for i in range(len(rows) - 1):
        for k in range(n if closed else n - 1):
            m = (k + 1) % n
            faces.append((i * n + k, i * n + m, (i + 1) * n + m, (i + 1) * n + k))
            a, b = k / (n if closed else n - 1) * long, (k + 1) / (n if closed else n - 1) * long
            c, d = i / (len(rows) - 1) * wide, (i + 1) / (len(rows) - 1) * wide
            a0, c0 = math.floor(a + 1e-6), math.floor(c + 1e-6)
            uvs.append([(a - a0, c - c0), (min(b - a0, 1), c - c0), (min(b - a0, 1), min(d - c0, 1)), (a - a0, min(d - c0, 1))])
    mesh = bpy.data.meshes.new('grid'); mesh.from_pydata(verts, [], faces); layer = mesh.uv_layers.new(name='UVMap'); mesh.update()
    for poly, four in zip(mesh.polygons, uvs):
        for i, one in zip(poly.loop_indices, four):
            layer.data[i].uv = one
    obj = bpy.data.objects.new('grid', mesh); bpy.context.collection.objects.link(obj)
    if thick:
        solid = obj.modifiers.new('t', 'SOLIDIFY'); solid.thickness = thick; solid.offset = 0
        bpy.context.view_layer.objects.active = obj; bpy.ops.object.modifier_apply(modifier='t')
    paint(obj, None, color, tile); weigh(obj, bone)
    return done(obj)


def spline(rows, steps):
    result = []
    for i in range(len(rows) - 1):
        p0, p1, p2, p3 = rows[max(i - 1, 0)], rows[i], rows[i + 1], rows[min(i + 2, len(rows) - 1)]
        for s in range(steps):
            t = s / steps
            result.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)))
    return result + [tuple(rows[-1])]


def cord(points, radius, color, sides=6, steps=4, bone=None, tile=PLAIN, flat=1.0, twist=1.0):
    path = [Vector(p) for p in (spline(points, steps) if len(points) > 2 else points)]
    rows, side = [], None
    for i, p in enumerate(path):
        ahead = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        side = ahead.orthogonal().normalized() if side is None else (side - ahead * side.dot(ahead)).normalized()
        up = ahead.cross(side); r = radius(i / (len(path) - 1)) if callable(radius) else radius
        rows.append([p + (side * math.cos(k / sides * math.tau) * flat + up * math.sin(k / sides * math.tau)) * r for k in range(sides)][::-1])
    return grid(rows, color, tile, True, 1, twist, bone)


def lump(size, at, color, tile=PLAIN, bone=None, turn=(0, 0, 0), round_=0.3, cuts=2, soft=0.0):
    """A soft box: bags, pockets, lids."""
    bpy.ops.mesh.primitive_cube_add(size=1); obj = bpy.context.object
    obj.data.transform(Matrix.Diagonal((*size, 1)))
    bevel = obj.modifiers.new('b', 'BEVEL'); bevel.width = min(size) * round_; bevel.segments = 2
    if soft:
        sub = obj.modifiers.new('s', 'SUBSURF'); sub.levels = cuts; sub.subdivision_type = 'SIMPLE'
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if soft:
        for v in obj.data.vertices:
            u = [min(abs(2 * v.co[k] / size[k]), 1) for k in range(3)]
            for k in range(3):
                a, b = [1 - u[j] ** 2 for j in range(3) if j != k]
                v.co[k] *= 1 + soft * a * b
            v.co += v.co.normalized() * noise.noise(v.co * 24) * 0.005
    obj.data.transform(Matrix.LocRotScale(Vector(at), __import__('mathutils').Euler(turn), None))
    uv = obj.data.uv_layers[0].data
    for poly in obj.data.polygons:                                       # cloth laid on from three sides, one tile for ten centimetres
        axis = max(range(3), key=lambda k: abs(poly.normal[k])); keep = [k for k in range(3) if k != axis]
        base = [min(obj.data.vertices[obj.data.loops[i].vertex_index].co[k] for i in poly.loop_indices) for k in keep]
        for i in poly.loop_indices:
            co = obj.data.vertices[obj.data.loops[i].vertex_index].co
            uv[i].uv = [min((co[k] * 10) - math.floor(base[n] * 10 + 1e-6), 1) for n, k in enumerate(keep)]
    paint(obj, None, color, tile); weigh(obj, bone)
    return done(obj)


def ball(at, size, color, bone=None, detail=8, tile=PLAIN):
    size = (size,) * 3 if isinstance(size, (int, float)) else size
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=detail, v_segments=max(detail // 2, 3), radius=1); mesh = bpy.data.meshes.new('ball'); bm.to_mesh(mesh); bm.free()
    mesh.transform(Matrix.LocRotScale(Vector(at), None, Vector(size))); obj = bpy.data.objects.new('ball', mesh); bpy.context.collection.objects.link(obj)
    paint(obj, None, color, tile); weigh(obj, bone)
    return done(obj)


# --- Cutting ------------------------------------------------------------------------------------------------------------

def cutter(bm, at, normal, where, drop=True):
    """New edges along a plane, only through the faces that `where` names; what lies on the side of the normal goes away."""
    normal = Vector(normal).normalized(); at = Vector(at)
    faces = [f for f in bm.faces if where(f.calc_center_median())]
    geom = list({e for f in faces for e in f.edges} | {v for f in faces for v in f.verts}) + faces
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=at, plane_no=normal, dist=0.0004)
    if drop:
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if where(f.calc_center_median()) and (f.calc_center_median() - at).dot(normal) > 0], context='FACES')


NECK_AT, NECK_UP = Vector((0, -0.005, 1.503)), Vector((0, -0.52, 1)).normalized()
near_neck = lambda co: abs(co.x) < 0.15 and co.z > 1.38
arm = lambda co: abs(co.x) > 0.2 and co.z > 0.85


def trim(bm, hem, sleeve, neck=0.0):
    """Leaves a shirt: down to the hem, out to the end of the sleeves, up to the neck."""
    cutter(bm, (0, 0, hem), (0, 0, -1), lambda co: not (arm(co) and abs(co.x) > 0.27))
    for s in both:
        flip = lambda v: Vector((v.x * s, v.y, v.z))
        at, way = (SHOULDER + UPPER * sleeve, UPPER) if sleeve < 0.286 else (ELBOW + FORE * (sleeve - 0.286), FORE)
        cutter(bm, flip(at), flip(way), lambda co: arm(co) and co.x * s > 0.2)
    cutter(bm, NECK_AT + NECK_UP * neck, NECK_UP, near_neck)


def jacket(hem, sleeve, wide, color, lift=0.012, flare=0.012, neck=0.0, lean=0.0, thick=0.005):
    """`wide`: half of the opening at the chest."""
    obj = world(body, lambda f: f.calc_center_median().z > 0.6)
    bm = bmesh.new(); bm.from_mesh(obj.data)
    trim(bm, hem, sleeve, neck)
    if wide:
        front = lambda co: co.y < 0.0 and abs(co.x) < 0.17 and co.z < 1.53
        for s in both:
            cutter(bm, (s * wide, 0, 1.2), (s, 0, -lean), front, False)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if front(f.calc_center_median()) and abs(f.calc_center_median().x) < wide + lean * (f.calc_center_median().z - 1.2)], context='FACES')
    # Small rests and folds of the old collar go
    seen, islands = set(), []
    for f in bm.faces:
        if f in seen:
            continue
        island, todo = [], [f]; seen.add(f)
        while todo:
            one = todo.pop(); island.append(one)
            for e in one.edges:
                for other in e.link_faces:
                    if other not in seen:
                        seen.add(other); todo.append(other)
        islands.append(island)
    # Points that only a seam in the picture keeps apart move together
    bmesh.ops.delete(bm, geom=[f for island in islands if sum(f.calc_area() for f in island) < 0.01 for f in island], context='FACES')
    bm.normal_update()
    together = {}
    for v in bm.verts:
        key = tuple(round(c * 2000) for c in v.co); together[key] = together.get(key, Vector()) + v.normal
    for v in bm.verts:
        out = together[tuple(round(c * 2000) for c in v.co)].normalized()
        low = max(0.0, (1.12 - v.co.z) / (1.12 - hem)) if not arm(v.co) else 0
        v.co += Vector((out.x, out.y, out.z * 0.6)) * (lift + flare * low ** 1.5)
        # Sleeves hang loosely: they do not show where the shirt below ends.
        if arm(v.co) and abs(v.co.x) > 0.25:
            s = 1 if v.co.x > 0 else -1; p = Vector((abs(v.co.x), v.co.y, v.co.z)); second = (p - ELBOW).dot(FORE) > 0; base, way = (ELBOW, FORE) if second else (SHOULDER, UPPER); t = (p - base).dot(way)
            axis = base + way * t; off = p - axis; along = t + (0.286 if second else 0); wish = 0.079 - 0.075 * min(along, 0.4); share = min(max((along - 0.05) / 0.09, 0), 1) * 0.97
            if sleeve < 0.45 and off.length > 0.01:
                p = axis + off * ((off.length * (1 - share) + wish * share) / off.length); v.co = Vector((p.x * s, p.y, p.z))
    bm.to_mesh(obj.data); bm.free()
    solid = obj.modifiers.new('t', 'SOLIDIFY'); solid.thickness = thick; solid.offset = 1
    bpy.context.view_layer.objects.active = obj; bpy.ops.object.modifier_apply(modifier='t')
    obj.data.normals_split_custom_set_from_vertices([v.normal for v in obj.data.vertices]) if False else None
    paint(obj, 2, color)
    return done(obj, 75)


def surface(objs):
    """To find places on top of what is already sewn."""
    verts, faces = [], []
    for o in objs:
        base = len(verts); verts += [v.co.copy() for v in o.data.vertices]; faces += [tuple(base + i for i in p.vertices) for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, faces)


def panel(source, x0, x1, z0, z1, lift, color, back=False, cell=2, tile=PLAIN, thick=0.004):
    """A pocket or a patch: a rectangle of the jacket, a little farther out."""
    copy = source.copy(); copy.data = source.data.copy(); bpy.context.collection.objects.link(copy)
    bm = bmesh.new(); bm.from_mesh(copy.data)
    mid = lambda f: f.calc_center_median()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if (f.normal.y < 0.15) if back] if back else [f for f in bm.faces if f.normal.y > -0.15], context='FACES')
    for at, normal in (((x0, 0, 0), (-1, 0, 0)), ((x1, 0, 0), (1, 0, 0)), ((0, 0, z0), (0, 0, -1)), ((0, 0, z1), (0, 0, 1))):
        cutter(bm, at, normal, lambda co: True)
    # Only the outside of the cloth
    top = surface([source]); way = Vector((0, 1 if back else -1, 0))
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if top.ray_cast(mid(f) + f.normal * 0.0015, f.normal, 0.03)[0]], context='FACES')
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * lift
    uv = bm.loops.layers.uv[0]
    if cell is None:
        for f in bm.faces:
            for l in f.loops:
                l[uv].uv = ((l.vert.co.x - x0) / (x1 - x0), (l.vert.co.z - z0) / (z1 - z0))
    bm.to_mesh(copy.data); bm.free()
    if not copy.data.polygons:
        print('EMPTY PANEL', x0, z0); bpy.data.objects.remove(copy); return None
    if thick:
        solid = copy.modifiers.new('t', 'SOLIDIFY'); solid.thickness = thick; solid.offset = -1
        bpy.context.view_layer.objects.active = copy; bpy.ops.object.modifier_apply(modifier='t')
    if cell is None:
        paint(copy, None, color, tile)
    else:
        layer = copy.data.color_attributes['Tint']
        for one in layer.data:
            one.color = (*color, 1)
    return done(copy, 75)


# --- Pieces that go around something ------------------------------------------------------------------------------------

def around(axis_from, axis_to, share, lift, count, top, squeeze=0.0):
    """Points of a ring around a limb, `lift` above whatever is there."""
    centre, way = axis_from.lerp(axis_to, share), (axis_to - axis_from).normalized(); side = way.orthogonal().normalized(); up = way.cross(side); ring = []
    for k in range(count):
        out = side * math.cos(k / count * math.tau) + up * math.sin(k / count * math.tau); radius, start = 0.03, centre
        for _ in range(4):                                               # the outermost skin
            hit = top.ray_cast(start, out, 0.16 - (start - centre).length)
            if not hit[0]:
                break
            radius = (hit[0] - centre).length; start = hit[0] + out * 0.0005
        ring.append((centre, out, radius))
    mean = sum(r for *_, r in ring) / count
    return [c + o * (r * (1 - squeeze) + mean * squeeze + lift) for c, o, r in ring]


def band(axis_from, axis_to, stops, color, top, tile=PLAIN, count=20, long=4, bone=None, cell=None):
    """A cuff, a shaft, a bracelet. Stops: how far along the limb, and how far out."""
    rows = [around(axis_from, axis_to, share, lift, count, top, 0.35) for share, lift in stops]
    return grid(rows[::-1], color, tile, True, long, 1, bone)


def neck_ring(high, lift, count, start=0.0, slope=0.62, wide=1.0):
    """Points around the neck. The angle 0 is in front; `start` leaves a gap there."""
    points = []
    for k in range(count):
        a = -math.pi + start + (math.tau - 2 * start) * k / (count - 1); a += math.pi
        x, y = math.sin(a), -math.cos(a)
        points.append(Vector((x * (0.071 + lift) * wide, 0.012 + y * (0.074 + lift), 1.502 + high + 0.062 * -math.cos(a) * -slope)))
    return points


def collar(color, stand=0.04, fold=0.0, gap=0.35, lift=0.008, tile=SILK, spread=0.0):
    rows = [neck_ring(-0.012, lift + 0.012, 29, gap), neck_ring(stand * 0.5, lift + 0.003, 29, gap), neck_ring(stand, lift, 29, gap)]
    if fold:
        rows += [neck_ring(stand + 0.004, lift + 0.007, 29, gap), neck_ring(stand - fold * 0.4, lift + 0.017 + spread * 0.4, 29, gap * 1.05), neck_ring(stand - fold, lift + 0.030 + spread, 29, gap * 1.25)]
    return grid(rows, color, tile, long=5, wide=1, thick=0.004)


def scarf(tile, ends, color=(1, 1, 1), size=0.033, fringe=(0.9, 0.85, 0.75), lift=0.026, long=11):
    """Laid around the neck in soft folds, with its ends hanging down on the chest. Ends: (side, how long, how wide)."""
    turns = []
    for turn, (high, out, thick) in enumerate(((0.022, lift, size), (-0.022, lift + 0.026, size * 1.05))):
        rows, count, sides = [], 34, 12
        for k in range(count):
            a = k / count * math.tau; x, y = math.sin(a), -math.cos(a); wave = 0.010 * math.sin(a * 3 + turn * 2) + 0.006 * math.sin(a * 7 + turn)
            centre = Vector((x * (0.071 + out), 0.012 + y * (0.074 + out + (0.012 if y < 0 else 0)), 1.512 + high + wave + 0.05 * -y * -1 + (-0.02 if y < -0.5 else 0)))
            outwards = Vector((x, y, 0)); ring = []
            for s in range(sides):
                b = s / sides * math.tau; fold = 1 + 0.16 * math.sin(b * 3 + a * 4) + 0.08 * math.sin(b * 5 - a * 6)
                ring.append(centre + outwards * math.cos(b) * thick * 0.72 * fold + Vector((0, 0, 1)) * math.sin(b) * thick * 1.12 * fold)
            rows.append(ring)
        grid(rows + [rows[0]], color, tile, True, 2, long)
    top = surface(made)
    for side, length, width in ends:
        rows, steps = [], 15
        for i in range(steps):
            t = i / (steps - 1); z = 1.475 - length * t; row = []
            for k in range(7):
                u = k / 6 * 2 - 1; x = side * (0.052 + 0.016 * t) + u * width * (0.62 + 0.38 * min(t * 3, 1)); fold = 0.006 * math.cos(u * 5 + t * 3)
                hit = top.ray_cast(Vector((x, -0.6, z)), Vector((0, 1, 0)), 0.75)
                y = hit[0].y if hit[0] else -0.12
                row.append(Vector((x, y - 0.010 - fold, z)))
            rows.append(row)
        # Cloth does not follow every hollow
        for _ in range(3):
            for i in range(1, steps - 1):
                for k in range(7):
                    rows[i][k].y = min(rows[i][k].y, (rows[i - 1][k].y + rows[i + 1][k].y) / 2)
        grid(rows, color, tile, long=max(round(width * 2 / 0.075), 1), wide=max(round(length / 0.075), 1), thick=0.006)
        for k in range(13):
            u = k / 12; a, b = rows[-1][min(int(u * 6), 5)], rows[-1][min(int(u * 6), 5) + 1]; p = a.lerp(b, u * 6 - min(int(u * 6), 5))
            cord([p, p + Vector((0.002 * math.sin(k * 3), -0.002, -0.034))], 0.0017, fringe, 4)


def on_front(top, x, z, lift=0.0):
    hit = top.ray_cast(Vector((x, -0.6, z)), Vector((0, 1, 0)), 0.8)
    return (hit[0] + Vector((0, -lift, 0))) if hit[0] else Vector((x, -0.15, z))


def ribbon(points, width, color, top, tile=CANVAS, lift=0.004, thick=0.004, steps=6):
    """A strap that lies on whatever is there."""
    path = [Vector(p) for p in spline(points, steps)]; rows = []
    for i, p in enumerate(path):
        ahead = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized(); spot, normal, *_ = top.find_nearest(p)
        side = ahead.cross(normal).normalized()
        row = []
        for s in (-1, 0, 1):
            q, n, *_ = top.find_nearest(spot + side * s * width / 2); row.append(q + (n if n.dot(normal) > 0 else normal) * lift)
        rows.append(row)
    for _ in range(2):
        for i in range(1, len(rows) - 1):
            for k in range(3):
                out = (rows[i - 1][k] + rows[i + 1][k]) / 2; mid = Vector((0, 0.01, rows[i][k].z))
                if (out - mid).length > (rows[i][k] - mid).length:
                    rows[i][k] = out
    return grid(rows, color, tile, long=1, wide=max(len(rows) // 4, 1), thick=thick)


def satchel(color, strap, metal, tile):
    """Across the body, from the right shoulder to the left hip."""
    top = surface(made)
    ribbon([(0.21, -0.10, 0.955), (0.10, -0.17, 1.12), (0.02, -0.15, 1.24), (-0.07, -0.13, 1.37), (-0.125, -0.05, 1.475), (-0.13, 0.03, 1.49), (-0.09, 0.11, 1.42), (0.0, 0.14, 1.27), (0.09, 0.15, 1.12), (0.21, 0.10, 0.955)], 0.040, strap, top, CANVAS if tile != GRAIN else GRAIN, 0.005)
    hip = Vector((0.245, -0.01, 0.86)); bone = 'Bip01 Pelvis'; turn = (0, 0.05, 0)
    lump((0.085, 0.235, 0.20), hip, color, tile, bone, turn, 0.3, 2, 0.16)
    lump((0.095, 0.245, 0.055), hip + Vector((0.0, 0, 0.10)), [c * 0.92 for c in color], tile, bone, turn, 0.42, 2, 0.12)
    lump((0.020, 0.235, 0.135), hip + Vector((0.052, 0, 0.045)), [c * 0.9 for c in color], tile, bone, (0, 0.10, 0), 0.4, 2, 0.1)
    lump((0.012, 0.034, 0.12), hip + Vector((0.066, 0, 0.005)), srgb('#6b4024'), GRAIN, bone, (0, 0.08, 0), 0.3); lump((0.016, 0.044, 0.026), hip + Vector((0.071, 0, -0.012)), metal, PLAIN, bone, (0, 0.08, 0), 0.3)
    for y in both:
        cord([(0.215, y * 0.112, 0.965), (0.20, y * 0.112, 0.985), (0.172, y * 0.10, 0.995)], 0.012, strap, 6, 3, None, PLAIN, 1.6)
        ball(hip + Vector((0.0, y * 0.122, 0.095)), 0.012, metal, bone)


def neck_skin(donor, color):
    """What an open collar shows below the chin."""
    obj = world(donor, lambda f: f.material_index == 1 and f.calc_center_median().z < 1.555 and not (f.calc_center_median().y > 0.03 and f.calc_center_median().z < 1.53))
    bm = bmesh.new(); bm.from_mesh(obj.data); bm.normal_update()
    for v in bm.verts:
        v.co -= v.normal * 0.0035
    bm.to_mesh(obj.data); bm.free()
    for one in obj.data.uv_layers[0].data:
        one.uv = (0.5, 0.5)
    paint(obj, None, color, PLAIN)
    return done(obj, 80)


def legs_cuff(color, share, high, top, tile=CANVAS, lift=0.010):
    for s in both:
        a, b = Vector((KNEE.x * s, KNEE.y, KNEE.z)), Vector((ANKLE.x * s, ANKLE.y, ANKLE.z)); d = high / (a - b).length
        band(a, b, [(share, 0.001), (share, lift), (share + d * 0.5, lift + 0.003), (share + d, lift), (share + d, 0.0)], color, top, tile, 22, 5)


def sleeve_cuff(color, at, high, top, tile=SILK, lift=0.009):
    for s in both:
        flip = lambda v: Vector((v.x * s, v.y, v.z)); a, b = (flip(SHOULDER), flip(ELBOW)) if at < 0.286 else (flip(ELBOW), flip(WRIST)); base = 0 if at < 0.286 else 0.286; long = (b - a).length
        band(a, b, [((at - base) / long, -0.004), ((at - base) / long, lift), ((at - base - high / 2) / long, lift + 0.003), ((at - base - high) / long, lift), ((at - base - high) / long, 0)], color, top, tile, 18, 3)


# --- The four costumes --------------------------------------------------------------------------------------------------

rig = body = tree = None
WHITE, BRASS = srgb('#f1ede4'), srgb('#c79a4a')


def hidden(hem, sleeve, wide, neck=0.0):
    """Faces of the body that nobody sees under a jacket. They would only push through it."""
    def under(co):
        if arm(co):
            s = Vector((abs(co.x), co.y, co.z)); along = (s - SHOULDER).dot(UPPER) if (s - ELBOW).dot(FORE) < 0 else 0.286 + (s - ELBOW).dot(FORE)
            return along < sleeve - 0.035
        return co.z > hem + 0.06 and not (co.y < 0 and abs(co.x) < wide + 0.045) and (co - NECK_AT).dot(NECK_UP) < neck - 0.035
    return under


def dressed(cell, color, gone=lambda co: False, neck=None):
    """The body itself, in new colours."""
    obj = world(body, lambda f: not gone(f.calc_center_median()))
    if neck is not None:
        bm = bmesh.new(); bm.from_mesh(obj.data); cutter(bm, NECK_AT + NECK_UP * neck, NECK_UP, near_neck); bm.to_mesh(obj.data); bm.free()
    paint(obj, cell, color)
    return done(obj, 80)


def beach():
    blue, sand = srgb('#7fa9c9'), srgb('#c3a57a')
    hem, sleeve = 0.86, 0.235
    dressed(lambda p: 2 if p.center.z < 0.105 or (p.center.z > 0.94 and not (arm(p.center) and abs(p.center.x) > 0.335)) else 0, lambda co, p: (1.0, 1.0, 1.0) if p.center.z >= 0.105 and not (p.center.z > 0.94 and not (arm(p.center) and abs(p.center.x) > 0.335)) else (srgb('#efe9db') if p.center.z < 0.03 else sand) if p.center.z < 0.5 else [c * 1.25 for c in WHITE], hidden(hem, sleeve, 0.055), -0.012)
    shirt = jacket(hem, sleeve, 0.055, [c * 1.3 for c in blue], 0.013, 0.02, 0.004, 0.10)
    collar([c * 1.05 for c in blue], 0.034, 0.045, 0.42, 0.012, SILK, 0.012)
    top = surface(made)
    panel(shirt, 0.085, 0.175, 1.20, 1.31, 0.003, [c * 1.22 for c in blue]); panel(shirt, 0.083, 0.177, 1.295, 1.315, 0.006, [c * 1.12 for c in blue])
    sleeve_cuff([c * 1.02 for c in blue], sleeve + 0.004, 0.028, top)
    for z in (0.92, 1.0, 1.08, 1.16, 1.24, 1.32):
        ball(on_front(top, -0.068 - 0.1 * (z - 1.2), z, 0.001), (0.0062, 0.0035, 0.0062), WHITE, None, 8)
    # Sunglasses at the neck of the shirt
    base = on_front(top, 0, 1.36, 0.012)
    for s in both:
        ball(base + Vector((s * 0.026, 0, -0.002)), (0.024, 0.005, 0.019), srgb('#1d1712'), None, 14); ring = [base + Vector((s * 0.026 + 0.0245 * math.cos(a), -0.002, -0.002 + 0.0195 * math.sin(a))) for a in [k / 14 * math.tau for k in range(15)]]
        cord(ring, 0.0028, srgb('#5a3218'), 5, 1); cord([base + Vector((s * 0.048, 0, 0.004)), base + Vector((s * 0.030, 0.012, 0.035)), base + Vector((s * 0.012, 0.016, 0.055))], 0.0024, srgb('#5a3218'), 5, 3)
    satchel(srgb('#c9b48c'), srgb('#cbb893'), BRASS, CANVAS)
    # The camera on its strap
    top = surface(made); at = on_front(top, -0.055, 1.135, 0.034); bone = 'Bip01 Spine1'; dark, silver, strap = srgb('#23211f'), srgb('#b9bcbd'), srgb('#4a2c1a')
    ribbon([at + Vector((0.062, 0.02, 0.03)), (0.055, -0.21, 1.28), (0.10, -0.13, 1.46), (0.10, 0.05, 1.57), (0.0, 0.14, 1.57), (-0.10, 0.05, 1.57), (-0.12, -0.13, 1.46), (-0.12, -0.21, 1.28), at + Vector((-0.062, 0.02, 0.03))], 0.014, strap, top, GRAIN, 0.006, 0.003, 5)
    lump((0.125, 0.036, 0.052), at, dark, GRAIN, bone, round_=0.2); lump((0.125, 0.037, 0.022), at + Vector((0, 0, 0.034)), silver, PLAIN, bone, round_=0.25); lump((0.04, 0.034, 0.014), at + Vector((0, 0, 0.051)), silver, PLAIN, bone, round_=0.3)
    for r, y0, y1, color in ((0.027, 0.0, -0.034, silver), (0.024, -0.034, -0.048, dark), (0.0195, -0.045, -0.046, srgb('#2b3f63'))):
        cord([at + Vector((0, y0, 0)), at + Vector((0, y1, 0))], r, color, 16, 1, bone); rows = [[at + Vector((math.cos(k / 16 * math.tau) * q, y1, math.sin(k / 16 * math.tau) * q)) for k in range(16)] for q in (r, 0.001)]; grid(rows, color, PLAIN, True, 1, 1, bone)
    for x in (0.045, -0.042):
        ball(at + Vector((x, 0, 0.049)), (0.008, 0.008, 0.005), silver, bone)
    watch()


def watch():
    top = surface(made); a, b = ELBOW, WRIST
    band(a, b, [(0.90, 0.0005), (0.90, 0.004), (0.98, 0.004), (0.98, 0.0005)], srgb('#4d2c18'), top, GRAIN, 18, 2, 'Bip01 L Forearm')
    centre = a.lerp(b, 0.94); hit = top.ray_cast(centre + Vector((0.3, 0.05, 0.22)), Vector((-0.3, -0.05, -0.22)), 0.5); out = Vector((0.3, 0.05, 0.22)).normalized()
    if hit[0]:
        for r, h0, h1, color in ((0.019, -0.002, 0.007, srgb('#b7b9ba')), (0.0155, 0.007, 0.0076, srgb('#efece2'))):
            side = out.orthogonal().normalized(); up = out.cross(side); ring = lambda q, h: [hit[0] + out * h + (side * math.cos(k / 16 * math.tau) + up * math.sin(k / 16 * math.tau)) * q for k in range(16)]
            grid([ring(r, h0), ring(r, h1), ring(0.0008, h1)], color, PLAIN, True, 1, 1, 'Bip01 L Forearm')


def highland():
    rust, olive, cream, trouser, boot = srgb('#8f4c2b'), srgb('#50563a'), srgb('#e4d8bd'), srgb('#595539'), srgb('#5a3a24')
    half = lambda z: 0.036 + 0.05 * max(z - 1.25, 0)
    def color(co, p):
        c = p.center
        if c.z < 0.085:
            return [v * (0.55 if c.z < 0.02 else 1.25) for v in boot]
        if c.z < 0.955 and not arm(c):
            return [v * 1.3 for v in trouser]
        if arm(c):
            return [v * 1.3 for v in (olive if abs(c.x) < 0.235 or abs((Vector((abs(c.x), c.y, c.z)) - ELBOW).length) < 0.075 and c.y > 0.02 else rust)]
        if c.y < 0 and abs(c.x) < half(c.z) + 0.004 and c.z > 0.95:
            return [v * 1.2 for v in cream]
        return [v * 1.3 for v in (olive if c.z > 1.345 else rust)]
    # Edges where the colours change
    global body
    bm = bmesh.new(); bm.from_mesh(body.data)
    m = body.matrix_world; inv = m.inverted(); put = lambda co, n: (inv @ Vector(co), (m.to_3x3().transposed() @ Vector(n)))
    for at, n, where in (((0, 0, 1.345), (0, 0, 1), lambda co: not arm(co)), ((0, 0, 0.955), (0, 0, 1), lambda co: not arm(co)), ((0.036, 0, 1.25), (1, 0, -0.05), lambda co: co.y < 0 and abs(co.x) < 0.1 and co.z > 0.9), ((-0.036, 0, 1.25), (1, 0, 0.05), lambda co: co.y < 0 and abs(co.x) < 0.1 and co.z > 0.9)):
        a, b = put(at, n); cutter(bm, a, b, lambda co, where=where: where(m @ co), False)
    bm.to_mesh(body.data); bm.free()
    dressed(lambda p: 2 if not (arm(p.center) and (Vector((abs(p.center.x), p.center.y, p.center.z)) - ELBOW).dot(FORE) > 0.225) else 0, lambda co, p: (1, 1, 1) if arm(p.center) and (Vector((abs(p.center.x), p.center.y, p.center.z)) - ELBOW).dot(FORE) > 0.225 else color(co, p))
    coat = made[-1]
    # Trousers are tucked into the boots
    for v in coat.data.vertices:
        if 0.085 < v.co.z < 0.30:
            s = 1 if v.co.x > 0 else -1; axis = Vector((ANKLE.x * s, ANKLE.y - 0.005, ANKLE.z)).lerp(Vector((KNEE.x * s, KNEE.y, KNEE.z)), (v.co.z - ANKLE.z) / (KNEE.z - ANKLE.z)); off = Vector((v.co.x - axis.x, v.co.y - axis.y, 0)); limit = 0.050 + 0.040 * max((v.co.z - 0.19) / 0.11, 0)
            if off.length > limit:
                off *= limit / off.length; v.co.x, v.co.y = axis.x + off.x, axis.y + off.y
            side = 'Bip01 L Calf' if s > 0 else 'Bip01 R Calf'
            for g in list(v.groups):
                coat.vertex_groups[g.group].remove([v.index])
            coat.vertex_groups[side].add([v.index], 1, 'REPLACE')
    coat.data.update(); top = surface(made)
    # The jacket is open: its edges stand out, and its skirt hangs below the waist
    for s in both:
        rows = [[on_front(top, s * (half(z) + d), z, l) for d, l in ((-0.004, 0.001), (0.0, 0.011), (0.022, 0.012), (0.034, 0.002))][::s] for z in [0.97 + k * 0.03 for k in range(18)]]
        grid(rows, rust, CANVAS, long=1, wide=6)
        for z in (1.0, 1.09, 1.18, 1.27, 1.36):
            ball(on_front(top, s * (half(z) + 0.012), z, 0.013), (0.0065, 0.004, 0.0065), BRASS, None, 8)
    rows = []
    for z, lift in ((1.0, 0.004), (0.985, 0.016), (0.93, 0.024), (0.87, 0.031), (0.835, 0.035)):
        row = []
        for k in range(41):
            a = 0.27 + (math.tau - 0.54) * k / 40; way = Vector((math.sin(a), -math.cos(a), 0)); start, r = Vector((0, -0.005, max(z, 0.93))), 0.12
            for _ in range(5):
                hit = top.ray_cast(start, way, 0.25)
                if not hit[0] or arm(hit[0]) and abs(hit[0].x) > 0.24:
                    break
                r = (hit[0] - Vector((0, -0.005, max(z, 0.93)))).length; start = hit[0] + way * 0.001
            row.append(Vector((0, -0.005, z)) + way * (r + lift))
        rows.append(row)
    skirt = grid(rows, [c * 1.02 for c in rust], CANVAS, long=14, wide=2, thick=0.006)
    top = surface(made)
    for s in both:
        for x, z, w, h, tint in ((0.115, 1.215, 0.085, 0.085, rust), (0.118, 0.90, 0.10, 0.115, olive)):
            rows = [[on_front(top, s * x + u * w / 2, z + v * h / 2, 0.012 * (1 - max(abs(u), abs(v)) ** 6)) for u in (-1, -0.9, 0, 0.9, 1)] for v in (-1, -0.88, 0, 0.88, 1)]
            grid(rows, tint, CANVAS, long=1, wide=1)
            rows = [[on_front(top, s * x + u * w * 0.53, z + h * 0.5 + v, 0.017) for u in (-1, 0, 1)] for v in (-0.026, 0.006)]
            grid(rows, [1, 1, 1] if tint is olive else [c * 0.86 for c in rust], BROCADE if tint is olive else CANVAS, long=1, wide=1, thick=0.004)
            ball(on_front(top, s * x, z + h * 0.5 - 0.014, 0.021), (0.006, 0.004, 0.006), BRASS, None, 8)
        # Side pockets of the trousers
        lump((0.026, 0.13, 0.15), (s * 0.178, 0.005, 0.60), [c * 0.95 for c in trouser], CANVAS, None, (0, s * 0.03, 0), 0.3, 1, 0.05); lump((0.032, 0.14, 0.04), (s * 0.182, 0.005, 0.675), [c * 0.85 for c in trouser], CANVAS, None, (0, s * 0.03, 0), 0.3)
        # Brocade on the sleeves
        flip = lambda v: Vector((v.x * s, v.y, v.z))
        band(flip(ELBOW), flip(WRIST), [(0.80, 0.0), (0.80, 0.007), (0.99, 0.006), (0.99, -0.004)], (1, 1, 1), top, BROCADE, 20, 3)
        # Boots
        a, b = Vector((KNEE.x * s, KNEE.y, KNEE.z)), Vector((ANKLE.x * s, ANKLE.y, ANKLE.z))
        band(a, b, [(0.76, -0.004), (0.76, 0.012), (0.80, 0.016), (0.84, 0.009), (0.94, 0.008), (1.03, 0.008), (1.08, 0.002)], boot, top, GRAIN, 22, 4, 'Bip01 L Calf' if s > 0 else 'Bip01 R Calf')
        for k in range(5):
            z = 0.075 + k * 0.022; hit = surface(made).ray_cast(Vector((s * 0.122, -0.5, z)), Vector((0, 1, 0)), 0.6)
            if hit[0]:
                cord([hit[0] + Vector((-0.022, -0.001, 0.004)), hit[0] + Vector((0, -0.006, 0)), hit[0] + Vector((0.022, -0.001, 0.004))], 0.0028, srgb('#c9a46a'), 5, 2, 'Bip01 L Calf' if s > 0 else 'Bip01 R Calf')
    scarf(WOOL, ((-0.4, 0.27, 0.05), (0.35, 0.19, 0.048)), fringe=srgb('#c79a68'), size=0.034)
    beanie()


def beanie():
    """A woollen cap, a piece of its own: under a helmet it is taken off."""
    keep, made[:] = list(made), []
    top = surface([head_only]); centre, tilt = Vector((0, 0.012, 1.722)), 0.20
    def ring(v, lift, count=40):
        points = []
        for k in range(count):
            a = k / count * math.tau; b = v * math.pi / 2; way = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b) + tilt * math.cos(a) * math.cos(b))).normalized(); start, r = centre, 0.09
            for _ in range(8):
                hit = top.ray_cast(start, way, 0.25)
                if not hit[0]:
                    break
                r = (hit[0] - centre).length; start = hit[0] + way * 0.0005
            points.append((way, r))
        smooth = [sum(points[(k + d) % count][1] for d in range(-3, 4)) / 7 for k in range(count)]
        return [centre + way * (max(min(r, 0.135), s) + lift) for (way, r), s in zip(points, smooth)]
    olive = srgb('#66703f')
    grid([ring(v, lift) for v, lift in ((0.10, 0.004), (0.24, 0.010), (0.36, 0.012), (0.48, 0.013))], (1, 1, 1), BROCADE, True, 8, 1, 'Bip01 Head')
    grid([ring(v, lift) for v, lift in ((0.47, 0.013), (0.62, 0.015), (0.78, 0.017), (0.9, 0.018), (0.99, 0.018))], [c * 1.1 for c in olive], KNIT, True, 8, 3, 'Bip01 Head')
    grid([[p + (p - centre).normalized() * 0.0035 * math.cos(k * math.pi) for k, p in enumerate(ring(v, lift, 80))] for v, lift in ((-0.05, 0.004), (-0.05, 0.015), (0.03, 0.020), (0.12, 0.019), (0.15, 0.010))], olive, KNIT, True, 10, 1, 'Bip01 Head')
    peak = ring(0.995, 0.02)[0]
    ball(peak + Vector((0, 0, 0.022)), 0.030, srgb('#77814b'), 'Bip01 Head', 16, KNIT)
    for v in made[-1].data.vertices:
        out = (v.co - peak - Vector((0, 0, 0.022))); v.co += out * 0.35 * noise.noise(out * 130)
    join('cap'); made[:] = keep


def hue():
    indigo, turned, linen = srgb('#2b4568'), srgb('#7391b3'), srgb('#efe9dc')
    hem, sleeve = 0.85, 0.532
    bare = hidden(hem, sleeve, 0.05)
    shirt_sleeve = lambda co: arm(co) and (Vector((abs(co.x), co.y, co.z)) - ELBOW).dot(FORE) < 0.246
    cloth = lambda p: p.center.z > 0.945 and not (arm(p.center) and (Vector((abs(p.center.x), p.center.y, p.center.z)) - ELBOW).dot(FORE) > 0.235)
    dressed(lambda p: 2 if cloth(p) else 0, lambda co, p: [c * 1.25 for c in linen] if cloth(p) and p.center.z > 0.985 else (1, 1, 1), lambda co: bare(co) or shirt_sleeve(co), -0.014)
    coat = jacket(hem, sleeve, 0.045, [c * 1.3 for c in indigo], 0.013, 0.018, 0.004, 0.06)
    collar(indigo, 0.042, 0, 0.36, 0.013, SILK)
    top = surface(made)
    sleeve_cuff(turned, sleeve + 0.004, 0.06, top)
    for s in both:
        panel(coat, *sorted((s * 0.085, s * 0.185)), 0.89, 1.02, 0.003, [c * 1.22 for c in indigo]); panel(coat, *sorted((s * 0.083, s * 0.187)), 1.005, 1.024, 0.006, [c * 1.45 for c in indigo])
    top = surface(made)
    # Knots of cord instead of buttons
    for z in (0.93, 1.03, 1.13, 1.23, 1.33, 1.41):
        for s in both:
            edge = 0.045 + 0.06 * (z - 1.2)
            cord([on_front(top, s * (edge + 0.002), z, 0.004), on_front(top, s * (edge + 0.024), z + 0.003, 0.004), on_front(top, s * (edge + 0.046), z, 0.004)], 0.0036, [c * 0.55 for c in indigo], 6, 3)
        ball(on_front(top, 0.048 + 0.06 * (z - 1.2), z, 0.008), 0.0068, [c * 0.5 for c in indigo], None, 8)
    flower = panel(coat, 0.075, 0.185, 1.20, 1.32, 0.0022, (1, 1, 1), False, None, LOTUS, 0)
    scarf(BLUE, ((-0.42, 0.24, 0.05), (0.4, 0.17, 0.045)), fringe=srgb('#dbe7f2'), size=0.031)
    satchel(srgb('#6e4427'), srgb('#5a361f'), BRASS, GRAIN)
    watch()


def mekong():
    brown, olive, shoe = srgb('#694230'), srgb('#5f5e44'), srgb('#5b4632')
    hem, sleeve = 0.85, 0.375
    skin = lambda c: arm(c) and abs(c.x) > 0.3
    def color(co, p):
        c = p.center
        if skin(c):
            return (1, 1, 1)
        if c.z < 0.10:
            return [v * (0.45 if c.z < 0.025 else 1.2) for v in shoe]
        return [v * 1.25 for v in (olive if c.z < 0.93 else srgb('#f1ece2'))]
    dressed(lambda p: 0 if skin(p.center) else 2, color, hidden(hem, sleeve, 0.055), -0.006)
    coat = jacket(hem, sleeve, 0.05, [c * 1.3 for c in brown], 0.013, 0.018, 0.004, 0.08)
    top = surface(made)
    sleeve_cuff([c * 0.92 for c in brown], sleeve + 0.004, 0.055, top, SILK, 0.012)
    for s in both:
        panel(coat, *sorted((s * 0.08, s * 0.185)), 0.885, 1.01, 0.003, [c * 1.2 for c in brown]); panel(coat, *sorted((s * 0.078, s * 0.187)), 0.995, 1.014, 0.006, [c * 1.08 for c in brown])
    top = surface(made)
    for z in (0.92, 1.01, 1.10, 1.19, 1.28, 1.36):
        ball(on_front(top, -0.062 - 0.08 * (z - 1.2), z, 0.002), (0.008, 0.005, 0.008), [c * 0.45 for c in brown], None, 10)
    legs_cuff([c * 1.1 for c in olive], 0.80, 0.05, top)
    # Belt
    rows = [[on_front(top, x, z, 0.004) for x in (-0.08, -0.04, 0, 0.04, 0.08)] for z in (0.955, 0.99)]
    grid(rows, srgb('#4d301c'), GRAIN, long=2, wide=1); lump((0.05, 0.008, 0.04), on_front(top, 0, 0.972, 0.008), BRASS, PLAIN, 'Bip01 Pelvis', round_=0.3)
    scarf(CHECK, ((-0.4, 0.21, 0.045), (0.42, 0.31, 0.055)), fringe=srgb('#e8e4da'), size=0.034)
    satchel(srgb('#cdb98f'), srgb('#cdbb95'), BRASS, CANVAS)


# --- Putting everything together ----------------------------------------------------------------------------------------

def join(name):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in made:
        obj.select_set(True)
        layers = obj.data.uv_layers
        layers[0].name = 'UVMap'
        for extra in list(layers)[1:]:
            layers.remove(extra)
        obj.data.color_attributes.active_color = obj.data.color_attributes['Tint']
    bpy.context.view_layer.objects.active = made[0]
    bpy.ops.object.join()
    obj = bpy.context.object; obj.name = obj.data.name = name
    made.clear()
    return obj


ONLY = [name for name in ('beach', 'highland', 'hue', 'mekong') if not look or len(look) < 2 or name in look[1:]]
for name, base, sew in (('beach', 'Male_Adult_01', beach), ('highland', HEAD, highland), ('hue', 'Male_Adult_14', hue), ('mekong', 'Male_Adult_09', mekong)):
    if name not in ONLY:
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True); made.clear()
    rig, whole = load(base)
    other = load(HEAD)[1] if base != HEAD else whole
    # Clothes come from the first material, the head from the others.
    body = world(whole, lambda f: f.material_index == 0)
    tree = KDTree(len(body.data.vertices))
    for v in body.data.vertices:
        tree.insert(v.co, v.index)
    tree.balance()
    head_only = world(other, lambda f: f.material_index > 0)
    # The colour of the neck, for the skin below it
    image = bpy.data.images.load(f'{folder}/{name}-colour.png'); w, h = image.size; pixels = image.pixels[:]; seen = []
    layer = head_only.data.uv_layers[0].data
    for poly in head_only.data.polygons:
        if poly.material_index == 1 and poly.center.z < 1.535 and poly.center.y < 0.03:
            for i in poly.loop_indices:
                u, v = layer[i].uv; k = (min(int(v % 1 * h), h - 1) * w + min(int((u % 1 + 1) / 3.5 * w), w - 1)) * 4; seen.append([pixels[k + c] ** 2.2 for c in range(3)])
    tone = [sum(s[c] for s in seen) / max(len(seen), 1) for c in range(3)]
    sew()
    cells = {i: 3 if 'opacity' in m.name.lower() else 1 for i, m in enumerate(other.data.materials)}
    top = head_only.copy(); top.data = head_only.data.copy(); bpy.context.collection.objects.link(top)
    paint(top, lambda p: cells[p.material_index], (1, 1, 1)); done(top, 80)
    if base != HEAD:
        neck_skin(whole, tone)
    near = join('near'); result = [near] + [o for o in bpy.data.objects if o.name == 'cap']
    material = bpy.data.materials.new('person')
    for obj in result:
        obj.data.materials.clear(); obj.data.materials.append(material)
        for poly in obj.data.polygons:
            poly.material_index = 0
        obj.data.color_attributes['Tint'].name = 'Color'
        for g in [g for g in obj.vertex_groups if g.name not in rig.data.bones]:
            print('NO BONE', g.name); obj.vertex_groups.remove(g)
        obj.parent = rig; obj.matrix_parent_inverse = rig.matrix_world.inverted(); skin = obj.modifiers.new('a', 'ARMATURE'); skin.object = rig
    print('OUTFIT', name, [(o.name, len(o.data.vertices), sum(len(p.vertices) - 2 for p in o.data.polygons)) for o in result], 'neck', [round(c, 3) for c in tone])

    if look:
        scene = bpy.context.scene; material.use_nodes = True; nodes, wires = material.node_tree.nodes, material.node_tree.links
        shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED'); shader.inputs['Roughness'].default_value = 0.8
        photo = nodes.new('ShaderNodeTexImage'); photo.image = image; tint = nodes.new('ShaderNodeVertexColor'); tint.layer_name = 'Color'; times = nodes.new('ShaderNodeMix'); times.data_type = 'RGBA'; times.blend_type = 'MULTIPLY'; times.inputs[0].default_value = 1
        a, b = [s for s in times.inputs if s.type == 'RGBA'][:2]; wires.new(photo.outputs[0], a); wires.new(tint.outputs[0], b); wires.new([s for s in times.outputs if s.type == 'RGBA'][0], shader.inputs['Base Color']); wires.new(photo.outputs[1], shader.inputs['Alpha'])
        sky = bpy.data.worlds.new('w'); scene.world = sky; sky.use_nodes = True; sky.node_tree.nodes['Background'].inputs[0].default_value = (0.8, 0.85, 0.9, 1)
        sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 2.2; sun.rotation_euler = (0.8, 0.25, 0.4); scene.collection.objects.link(sun)
        camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera')); scene.collection.objects.link(camera); scene.camera = camera
        for obj in bpy.data.objects:
            if obj.type == 'MESH':
                obj.hide_render = obj not in result
        scene.render.engine = 'CYCLES'; scene.cycles.samples = 8; scene.cycles.use_denoising = True; scene.render.resolution_x, scene.render.resolution_y = 560, 760
        for shot, eye, at, lens in (('front', (0.7, -3.6, 1.15), (0, 0, 0.93), 58), ('back', (1.4, 3.3, 1.35), (0, 0, 0.93), 58), ('chest', (0.35, -1.5, 1.45), (0.02, 0, 1.30), 58)):
            camera.location = eye; camera.data.lens = lens; camera.rotation_euler = (Vector(at) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler(); scene.render.filepath = f'{look[0]}/look-{name}-{shot}.png'; bpy.ops.render.render(write_still=True)

    for bone_owner in [rig]:
        bpy.context.view_layer.objects.active = bone_owner; bpy.ops.object.mode_set(mode='EDIT')
        for bone in [b for b in bone_owner.data.edit_bones if is_face(b.name)]:
            bone_owner.data.edit_bones.remove(bone)
        bpy.ops.object.mode_set(mode='OBJECT')
    for obj in [o for o in bpy.data.objects if o not in (rig, *result)]:
        bpy.data.objects.remove(obj)
    bpy.ops.export_scene.gltf(filepath=f'{folder}/{name}.glb', export_format='GLB', export_animations=False, export_materials='EXPORT', export_yup=True, export_skins=True, export_all_influences=False, export_morph=False, export_apply=False,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
