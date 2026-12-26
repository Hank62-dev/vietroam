"""Sews what people wear at home in the different parts of the country, around bodies from Microsoft Rocketbox.

  blender -b --factory-startup --python scripts/assets/locals.py -- <raw people> <folder with the sheets> [look [names…]]

Two colours are left open, so that one costume serves many people: figure.ts fills them in from the look of each.
MAIN stands for the shirt, SECOND for the trousers, or for the scarf on the head where the trousers are part of the costume."""
import os
import bpy

exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sewing.py'), encoding='utf8').read(), 'sewing.py', 'exec'))
MAIN, SECOND = (1, 0, 1), (0, 1, 1)
BLACK, INDIGO, SILVER, RED = srgb('#1d1c21'), srgb('#1f2740'), srgb('#c3c7c9'), srgb('#9c2a24')
dim = lambda color, by: tuple(c * by for c in color)


def as_woman():
    """Where the joints of the women are."""
    global SHOULDER, ELBOW, WRIST, UPPER, FORE, LONG, KNEE, ANKLE, NY, NZ, NECK_R, NECK_AT, NECK_UP
    SHOULDER, ELBOW, WRIST = Vector((0.172, 0.061, 1.38)), Vector((0.359, 0.063, 1.21)), Vector((0.524, -0.031, 1.063))
    UPPER, FORE, LONG = (ELBOW - SHOULDER).normalized(), (WRIST - ELBOW).normalized(), (ELBOW - SHOULDER).length
    KNEE, ANKLE, NY, NZ, NECK_R = Vector((0.104, 0.032, 0.499)), Vector((0.118, 0.063, 0.1)), 0.058, -0.066, 0.062
    NECK_AT, NECK_UP = Vector((0, 0.05, 1.437)), Vector((0, -0.42, 1)).normalized()


def as_man():
    global SHOULDER, ELBOW, WRIST, UPPER, FORE, LONG, KNEE, ANKLE, NY, NZ, NECK_R, NECK_AT, NECK_UP
    SHOULDER, ELBOW, WRIST = Vector((0.21, 0.025, 1.428)), Vector((0.416, 0.019, 1.23)), Vector((0.588, -0.081, 1.046))
    UPPER, FORE, LONG = (ELBOW - SHOULDER).normalized(), (WRIST - ELBOW).normalized(), (ELBOW - SHOULDER).length
    KNEE, ANKLE, NY, NZ, NECK_R = Vector((0.109, -0.016, 0.497)), Vector((0.117, 0.015, 0.102)), 0.0, 0.0, 0.070
    NECK_AT, NECK_UP = Vector((0, -0.005, 1.503)), Vector((0, -0.52, 1)).normalized()


def down_arm(co):
    s = Vector((abs(co.x), co.y, co.z))
    return (s - SHOULDER).dot(UPPER) if (s - ELBOW).dot(FORE) < 0 else LONG + (s - ELBOW).dot(FORE)


def neck_line(high, out, gap=0.0, count=40):
    """Points close around the neck, `high` metres above where it comes out of the shirt. The angle 0 is in front."""
    throat = world(whole, lambda f: f.material_index == 1 and f.calc_center_median().z < 1.60 + NZ); top = surface([throat]); bpy.data.objects.remove(throat); row = []
    middle = NECK_AT + NECK_UP * high + Vector((0, 0.008, 0)); right = Vector((1, 0, 0)); front = NECK_UP.cross(right).normalized(); front = front if front.y < 0 else -front
    for k in range(count):
        a = gap + (math.tau - 2 * gap) * k / (count - 1 if gap else count); way = right * math.sin(a) + front * math.cos(a); hit = top.ray_cast(middle + way * 0.14, -way, 0.13)
        row.append((way, min(max((hit[0] - middle).length if hit[0] else 0.068, 0.056), 0.080)))
    n = len(row); return [middle + way * (sum(row[(k + d) % n if not gap else min(max(k + d, 0), n - 1)][1] for d in range(-4, 5)) / 9 + out) for k, (way, _) in enumerate(row)]


def blouse(hem, sleeve, lift, flare, slack, color, neck=0.028, thick=0.004, trace=0.0):
    """A shirt in one piece: the whole figure cast in soft cloth, ironed, let out, and cut at the hem, the wrists and the neck.
    `slack`: radius of the sleeves; `trace`: how much folds show."""
    # Of the women only the throat goes along, for their hair would show through; the bodies of the men only close with the head on.
    axis = lambda co: (co - NECK_AT) - NECK_UP * (co - NECK_AT).dot(NECK_UP)
    solid_ = [i for i, m in enumerate(whole.data.materials) if 'opacity' not in m.name.lower()]
    obj = world(whole, lambda f: f.material_index in solid_ if not NY else f.material_index == 0 or (f.material_index == 1 and f.calc_center_median().z < 1.58 + NZ and axis(f.calc_center_median() - Vector((0, 0.008, 0))).length < NECK_R + 0.012))
    bm = bmesh.new(); bm.from_mesh(obj.data); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0006); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.to_mesh(obj.data); bm.free()
    cast = obj.modifiers.new('cast', 'REMESH'); cast.mode = 'VOXEL'; cast.voxel_size = 0.011
    iron = obj.modifiers.new('iron', 'SMOOTH'); iron.factor = 0.5; iron.iterations = 14
    bpy.context.view_layer.objects.active = obj
    for name in ('cast', 'iron'):
        bpy.ops.object.modifier_apply(modifier=name)
    bm = bmesh.new(); bm.from_mesh(obj.data); bm.normal_update()
    for v in bm.verts:                                                  # a tail of hair
        if v.co.z > 1.34 + NZ and abs(v.co.x) < 0.14:
            v.co.y = min(v.co.y, NY + 0.128 - 0.33 * (v.co.z - 1.34 - NZ))
    # An open collar melts away
    for _ in range(45):
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if -0.075 < (v.co - NECK_AT).dot(NECK_UP) < 0.10 and axis(v.co).length < 0.165], factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update(); far = LONG + (WRIST - ELBOW).length
    for v in bm.verts:
        n = v.normal.copy(); low = min(max((1.06 - v.co.z) / (1.06 - hem), 0), 1.2) if not arm(v.co) else 0
        fold = trace * (math.sin(v.co.z * 46 + v.co.x * 17) * 0.5 + math.sin(v.co.z * 71 - v.co.x * 38 + v.co.y * 20) * 0.5) * (0.4 + low)
        v.co += Vector((n.x, n.y, n.z * 0.7)) * (lift + fold)
        if low > 0:                                                     # falls from the waist instead of following the legs
            flat = Vector((v.co.x, v.co.y - 0.01, 0)); r = flat.length
            if r > 0.01:
                v.co += flat / r * (flare * low ** 1.2)
        if abs(v.co.x) > 0.2 and v.co.z > 0.85:
            s_ = 1 if v.co.x > 0 else -1; p = Vector((abs(v.co.x), v.co.y, v.co.z)); second = (p - ELBOW).dot(FORE) > 0; base, way = (ELBOW, FORE) if second else (SHOULDER, UPPER); t = (p - base).dot(way)
            middle = base + way * t; off = p - middle; along = t + (LONG if second else 0); share = min(max((along - 0.07) / 0.12, 0), 1); share = share * share * (3 - 2 * share)
            if 0.005 < off.length < 0.12 and along < far + 0.03:
                wish = slack * (1 - 0.22 * min(max((along - 0.36) / 0.14, 0), 1)) + 0.018 * max(1 - along / 0.3, 0) + trace * 1.6 * math.sin(along * 62 + math.atan2(off.y, off.z) * 2); p = middle + off * (1 - share + share * wish / off.length); v.co = Vector((p.x * s_, p.y, p.z))
    trim(bm, hem, sleeve, 0.09)
    round_neck = lambda co: abs(co.x) < 0.15 and (co - NECK_AT).dot(NECK_UP) > -0.045
    for k in range(24):                                                 # a round opening: many short cuts, each only within its slice
        a = (k + 0.5) / 24 * math.tau; right = Vector((1, 0, 0)); front = NECK_UP.cross(right).normalized(); front = front if front.y < 0 else -front; way = right * math.sin(a) + front * math.cos(a)
        cutter(bm, NECK_AT + Vector((0, 0.008, 0)) + way * (NECK_R + neck), way, lambda co: round_neck(co) and axis(co - Vector((0, 0.008, 0))).normalized().dot(way) > math.cos(math.pi / 24), False)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if round_neck(f.calc_center_median()) and axis(f.calc_center_median() - Vector((0, 0.008, 0))).length < NECK_R + neck], context='FACES')
    # Whatever lies inside, as the soles of a throat, goes
    bm.faces.ensure_lookup_table(); seen, islands = set(), []
    for f in bm.faces:
        if f in seen:
            continue
        island, todo = [], [f]; seen.add(f)
        while todo:
            one = todo.pop(); island.append(one)
            for e in one.edges:
                for other_ in e.link_faces:
                    if other_ not in seen:
                        seen.add(other_); todo.append(other_)
        islands.append(island)
    print('ISLANDS', [round(sum(f.calc_area() for f in one), 3) for one in islands][:8], [round(min(v.co.z for f in one for v in f.verts), 2) for one in islands][:8])
    largest = max(islands, key=lambda one: sum(f.calc_area() for f in one)); bmesh.ops.delete(bm, geom=[f for one in islands if one is not largest for f in one], context='FACES')
    bm.to_mesh(obj.data); bm.free()
    shrink = obj.modifiers.new('shrink', 'DECIMATE'); shrink.ratio = 0.28; solid = obj.modifiers.new('t', 'SOLIDIFY'); solid.thickness = thick; solid.offset = 1
    for name in ('shrink', 't'):
        bpy.ops.object.modifier_apply(modifier=name)
    for layer in list(obj.data.uv_layers):
        obj.data.uv_layers.remove(layer)
    for one in obj.data.uv_layers.new(name='UVMap').data:
        one.uv = (0.5, 0.5)
    paint(obj, None, color, PLAIN); weigh(obj)
    return done(obj, 70)


def opening(neck, count=48, gap=0.0):
    """Points on a shirt right around its opening."""
    top = surface(made); right = Vector((1, 0, 0)); front = NECK_UP.cross(right).normalized(); front = front if front.y < 0 else -front; line = []
    for k in range(count):
        a = gap + (math.tau - 2 * gap) * k / (count - 1 if gap else count); way = right * math.sin(a) + front * math.cos(a); at = NECK_AT + Vector((0, 0.008, 0)) + way * (NECK_R + neck + 0.004); hit = top.ray_cast(at + NECK_UP * 0.12, -NECK_UP, 0.32); line.append((way, (hit[0] - at).dot(NECK_UP) if hit[0] else None))
    known = [h for _, h in line if h is not None]; highs = [h if h is not None else sum(known) / len(known) for _, h in line]
    near_ = lambda k, j: highs[min(max(k + j, 0), count - 1) if gap else (k + j) % count]
    return [(NECK_AT + Vector((0, 0.008, 0)) + line[k][0] * (NECK_R + neck) + NECK_UP * (sum(near_(k, j) for j in range(-3, 4)) / 7), line[k][0]) for k in range(count)]


def rim(color, neck=0.028, tile=PLAIN, wide=0.007):
    """The narrow hem of a shirt without a collar, on the edge of its opening, and the skin that shows in it."""
    line = opening(neck)
    grid([[p + way * d + NECK_UP * h for p, way in line] for d, h in ((wide, 0.0), (wide * 0.6, 0.005), (-0.001, 0.005), (-0.004, -0.005))], color, tile, True, 3, 1)
    inside = neck_line(0.03, -0.003, 0.0, 48)
    grid([[q.lerp(p + way * 0.006 - NECK_UP * 0.007, t) - NECK_UP * 0.010 * math.sin(t * math.pi) for (p, way), q in zip(line, inside)] for t in (0, 0.25, 0.5, 0.75, 1)], tone, PLAIN, True)


def standing(color, high=0.036, tile=PLAIN, gap=0.05, out=0.006, neck=0.028):
    """A collar that stands up close to the neck and meets in front, and the cloth between it and the shoulders."""
    line = opening(neck, 41, 0.0001); low = neck_line(0.004, out + 0.004, 0.0001, 41)
    grid([[(p + way * 0.005 + NECK_UP * 0.002).lerp(q, t) + (way + NECK_UP) * 0.005 * math.sin(t * math.pi) for (p, way), q in zip(line, low)] for t in (0, 0.2, 0.45, 0.7, 0.9, 1)], MAIN, PLAIN, thick=0.003)
    return grid([neck_line(h, d, gap) for h, d in ((-0.002, out + 0.006), (high * 0.5, out + 0.001), (high, out - 0.002))], color, tile, long=5, wide=1, thick=0.004)


def short_hair(base):
    """No tail at the back of the head for the men."""
    if base == MAN:
        for v in head_only.data.vertices:
            if v.co.z < 1.66:
                v.co.y = min(v.co.y, 0.070 + 0.26 * max(v.co.z - 1.52, 0)); v.co.z = max(v.co.z, 1.50) if v.co.y > 0.055 else v.co.z


def feet(sole=None, strap=None):
    """Bare feet in sandals instead of town shoes."""
    for s in both:
        x, y = ANKLE.x * s, ANKLE.y; rows = []
        #  how far ahead of the ankle, half the width, height of the instep
        for ahead, half, high in ((-0.056, 0.001, 0.022), (-0.052, 0.012, 0.030), (-0.044, 0.026, 0.050), (-0.020, 0.033, 0.075), (0.012, 0.034, 0.088), (0.045, 0.036, 0.074), (0.085, 0.041, 0.054), (0.120, 0.045, 0.038), (0.150, 0.044, 0.028), (0.172, 0.036, 0.022), (0.184, 0.020, 0.018), (0.190, 0.001, 0.010)):
            middle = x + s * ahead * 0.16; row = []
            for k in range(14):
                a = k / 14 * math.tau; up = math.sin(a); row.append(Vector((middle + math.cos(a) * half, y - ahead, 0.018 + (high - 0.004) * (0.5 + 0.5 * up) if up > -0.4 else 0.018)))
            rows.append(row)
        skin = grid(rows, tone, PLAIN, True, bone=f'Bip01 {"L" if s > 0 else "R"} Foot')
        leg = [[Vector((x + math.cos(k / 14 * math.tau) * r, y - 0.004 + math.sin(k / 14 * math.tau) * r * 1.15, z)) for k in range(14)] for z, r in ((0.075, 0.034), (0.10, 0.033), (0.14, 0.036), (0.20, 0.043), (0.27, 0.050))]
        grid(leg, tone, PLAIN, True)
        plate = [[Vector((x + s * ahead * 0.16 + side * half, y - ahead, h)) for side, h in ((-1, 0.002), (-1, 0.018), (1, 0.018), (1, 0.002))] for ahead, half in ((-0.066, 0.016), (-0.052, 0.033), (0.0, 0.037), (0.06, 0.042), (0.12, 0.049), (0.165, 0.044), (0.196, 0.020))]
        grid(plate, sole or srgb('#3a2c22'), WOODEN if False else PLAIN, True, bone=f'Bip01 {"L" if s > 0 else "R"} Foot')
        for ahead, half, high in ((0.098, 0.046, 0.054),):
            band_ = [[Vector((x + s * (ahead + d) * 0.16 + math.cos(k / 10 * math.pi) * (half + 0.002), y - ahead - d, 0.016 + math.sin(k / 10 * math.pi) * high * (1 - d * 5))) for k in range(11)] for d in (-0.016, 0.0, 0.016)]
            grid(band_, strap or srgb('#2a211b'), PLAIN, thick=0.004, bone=f'Bip01 {"L" if s > 0 else "R"} Foot')


def skin_only(sleeve, legs):
    """Hands, and the legs below this height. Everything else is under cloth."""
    dressed(0, (1, 1, 1), lambda co: (down_arm(co) < (max(sleeve - 0.03, 0.518) if NY else sleeve - 0.05)) if arm(co) else True)
    feet()


def swing(obj, stiff=0.0):
    """Cloth that hangs around both legs: it follows the nearer one, and in the middle a little of each."""
    for group in list(obj.vertex_groups):
        obj.vertex_groups.remove(group)
    for v in obj.data.vertices:
        t = min(max((v.co.x + 0.10) / 0.20, 0), 1); left = t * t * (3 - 2 * t); hips = min(max((v.co.z - 0.70) / 0.24, 0), 1); hips = max(hips * hips * (3 - 2 * hips), stiff); calf = min(max((0.52 - v.co.z) / 0.3, 0), 1) * 0.55
        for bone, w in (('Bip01 Pelvis', hips), ('Bip01 L Thigh', (1 - hips) * left * (1 - calf)), ('Bip01 R Thigh', (1 - hips) * (1 - left) * (1 - calf)), ('Bip01 L Calf', (1 - hips) * left * calf), ('Bip01 R Calf', (1 - hips) * (1 - left) * calf)):
            if w > 0.01:
                (obj.vertex_groups.get(bone) or obj.vertex_groups.new(name=bone)).add([v.index], w, 'REPLACE')
    return obj


def hips_at(z, top, count, from_=0.0, to=math.tau, lift=0.0, middle=None):
    """Points around the hips on whatever is there. The angle 0 is in front, a quarter turn is on the left."""
    centre, row = Vector((0, 0.01 if middle is None else middle, z)), []
    for k in range(count):
        a = from_ + (to - from_) * k / (count - 1 if to - from_ < math.tau - 0.01 else count); way = Vector((math.sin(a), -math.cos(a), 0)); start, r = centre, 0.10
        for _ in range(5):
            hit = top.ray_cast(start, way, 0.24 - (start - centre).length)
            if not hit[0]:
                break
            r = (hit[0] - centre).length; start = hit[0] + way * 0.0008
        row.append((way, r))
    smooth = [sum(row[min(max(k + d, 0), count - 1) if to - from_ < math.tau - 0.01 else (k + d) % count][1] for d in (-2, -1, 0, 1, 2)) / 5 for k in range(count)]
    return [centre + way * (max(r, s) + lift) for (way, r), s in zip(row, smooth)]


def skirt(stops, color, top, tile=SILK, count=44, long=12, wide=6, folds=0.0, pleats=11, stiff=0.0):
    """Stops: height, and how far out from the hips. The hips themselves are measured once, at the first height."""
    base = hips_at(stops[0][0], top, count); centre = Vector((0, 0.01, 0)); rows = []
    for i, (z, out) in enumerate(stops):
        share = i / max(len(stops) - 1, 1); row = []
        for k, p in enumerate(base):
            way = Vector((p.x, p.y - centre.y, 0)); r = way.length; way.normalize(); wave = folds * share * math.cos(k / count * math.tau * pleats)
            row.append(centre + way * (r + out + wave) + Vector((0, 0, z)))
        rows.append(row)
    return swing(grid(rows, color, tile, True, long, wide, thick=0.004), stiff)


def ring_band(z0, z1, color, top, tile, lift=0.004, count=44, long=14, stiff=0.0, swings=True):
    """A woven border around a skirt or a tunic."""
    obj = grid([hips_at(z, top, count, lift=lift) for z in (z1, z0)], color, tile, True, long, 1, thick=0.003)
    return swing(obj, stiff) if swings else obj


def trousers(color, hip, knee, ankle, end, tile=SILK, up=0.90):
    """Two wide tubes of cloth. The radius at the hip, at the knee and at the end."""
    for s in both:
        a, b, c = Vector((0.092 * s, 0.012, up)), Vector((KNEE.x * s, KNEE.y - 0.004, KNEE.z)), Vector((ANKLE.x * s, ANKLE.y - 0.012, ANKLE.z)); rows = []
        for i in range(15):
            t = i / 14; z = up + (end - up) * t
            p = a.lerp(b, (up - z) / (up - b.z)) if z > b.z else b.lerp(c, (b.z - z) / (b.z - c.z)); r = hip - 0.016 * max(1 - t / 0.16, 0) + (knee - hip) * min(t / 0.5, 1) + (ankle - knee) * max(t - 0.5, 0) / 0.5; row = []
            for k in range(20):
                q = k / 20 * math.tau; fold = 0.004 * math.sin(q * 3 + z * 9 + s) * min(t * 3, 1) + 0.003 * math.sin(q * 5 - z * 21)
                # The insides of the thighs do not run into each other.
                x = p.x + math.cos(q) * (r + fold); row.append(Vector((max(x * s, 0.004) * s, p.y + math.sin(q) * (r * 1.06 + fold), z)))
            rows.append(row[::-1] if s > 0 else row[::-1])
        obj = grid(rows, color, tile, True, 5, 7, thick=0.003); side = 'L' if s > 0 else 'R'
        for group in list(obj.vertex_groups):
            obj.vertex_groups.remove(group)
        for v in obj.data.vertices:
            hips = min(max((v.co.z - 0.80) / 0.12, 0), 1); calf = min(max((0.56 - v.co.z) / 0.12, 0), 1)
            for bone, w in (('Bip01 Pelvis', hips), (f'Bip01 {side} Thigh', (1 - hips) * (1 - calf)), (f'Bip01 {side} Calf', (1 - hips) * calf)):
                if w > 0.01:
                    (obj.vertex_groups.get(bone) or obj.vertex_groups.new(name=bone)).add([v.index], w, 'REPLACE')


def placket(color, buttons, top, z0, z1, x=0.0):
    rows = [[on_front(top, x + d, z, l) for d, l in ((-0.011, 0.001), (-0.007, 0.004), (0.007, 0.004), (0.011, 0.001))] for z in [z0 + (z1 - z0) * k / 16 for k in range(17)]]
    grid(rows, color, SILK, long=1, wide=6)
    for k in range(buttons):
        z = z0 + (z1 - z0) * (k + 0.4) / buttons
        ball(on_front(top, x, z, 0.005), (0.0055, 0.003, 0.0055), srgb('#e9e4d8'), None, 8)


def cuff(at, high, color, top, tile, lift=0.006, long=3):
    """A band around both sleeves, ending `at` metres down the arm."""
    for s in both:
        flip = lambda v: Vector((v.x * s, v.y, v.z)); a, b, base = (flip(SHOULDER), flip(ELBOW), 0) if at <= LONG else (flip(ELBOW), flip(WRIST), LONG); far = (b - a).length
        band(a, b, [((at - base) / far, -0.002), ((at - base) / far, lift), ((at - base - high) / far, lift), ((at - base - high) / far, -0.002)], color, top, tile, 20, long)


def turban(color, tile=SILK, high=0.055, rolls=3, thick=0.012):
    """A long cloth wound around the head."""
    top, centre = surface([head_only]), Vector((0, NY * 0.8 + 0.012, NZ + 1.722))
    for i in range(rolls):
        rows, count, lift = [], 36, thick + 0.0015 * i
        for k in range(count):
            a = k / count * math.tau; way = Vector((math.sin(a), -math.cos(a), 0)); at = centre + Vector((0, 0, 0.018 + i * high * 0.62 + 0.020 * math.cos(a) + 0.006 * math.sin(a * 2 + i * 2)))
            start, r = at, 0.075
            for _ in range(8):
                hit = top.ray_cast(start, way, 0.15 - (start - at).length)
                if not hit[0]:
                    break
                r = (hit[0] - at).length; start = hit[0] + way * 0.0005
            r = min(max(r, 0.078), 0.118); ring = []
            for q in range(8):
                b = q / 8 * math.tau; ring.append(at + way * (r + lift * 0.5 + math.cos(b) * lift) + Vector((0, 0, math.sin(b) * high * 0.5)))
            rows.append(ring)
        grid(rows + [rows[0]], color, tile, True, 1, 12, 'Bip01 Head')
    # Its crown
    grid([[centre + Vector((math.sin(k / 20 * math.tau) * r, -math.cos(k / 20 * math.tau) * r * 1.12, 0.030 + rolls * high * 0.55 + rise)) for k in range(20)] for r, rise in ((0.094, -0.022), (0.070, 0.012), (0.035, 0.024), (0.002, 0.027))], dim(color, 0.85), tile, True, 6, 2, 'Bip01 Head')


def necklace(top, drop=0.055, thick=0.0042, rings=2):
    for i in range(rings):
        points = []
        for k in range(25):
            a = k / 24 * math.tau; x, y = math.sin(a) * (0.082 + i * 0.013), -math.cos(a) * (0.082 + i * 0.012); z = NZ + 1.478 - (drop + i * 0.017) * max(math.cos(a), 0) ** 1.5 + 0.018 * max(-math.cos(a), 0)
            p = Vector((x, NY + 0.004 + y, z))
            if y < -0.03:
                hit = top.ray_cast(Vector((x, -0.6, z)), Vector((0, 1, 0)), 0.8)
                if hit[0]:
                    p.y = min(p.y, hit[0].y - thick)
            points.append(p)
        cord(points, thick, SILVER, 6, 1, 'Bip01 Spine2')


# --- The South ----------------------------------------------------------------------------------------------------------

def ba_ba():
    """Áo bà ba: no collar, buttons in front, two pockets at the hem, over wide black trousers."""
    hem, sleeve = 0.815, 0.535
    skin_only(sleeve, 0.17)
    shirt = blouse(hem, sleeve, 0.012, 0.022, 0.054, MAIN, trace=0.0016); rim(dim(MAIN, 0.86))
    top = surface(made); placket(dim(MAIN, 0.86), 5, top, 0.83, 1.395)
    for s in both:
        panel(shirt, *sorted((s * 0.045, s * 0.150)), 0.835, 0.945, 0.004, dim(MAIN, 0.9)); panel(shirt, *sorted((s * 0.043, s * 0.152)), 0.932, 0.952, 0.007, dim(MAIN, 0.78))
    trousers(SECOND, 0.104, 0.092, 0.098, 0.085)


def ba_ba_man():
    hem, sleeve = 0.82, 0.45
    skin_only(sleeve, 0.15)
    shirt = blouse(hem, sleeve, 0.014, 0.022, 0.058, MAIN, trace=0.0016); rim(dim(MAIN, 0.86))
    top = surface(made); placket(dim(MAIN, 0.86), 5, top, 0.84, 1.44)
    for s in both:
        panel(shirt, *sorted((s * 0.055, s * 0.170)), 0.845, 0.965, 0.004, dim(MAIN, 0.9)); panel(shirt, *sorted((s * 0.053, s * 0.172)), 0.952, 0.972, 0.007, dim(MAIN, 0.78))
    trousers(SECOND, 0.112, 0.098, 0.098, 0.075)
    scarf(CHECK, ((-0.45, 0.30, 0.045), (0.45, 0.26, 0.045)), fringe=srgb('#e8e4da'), size=0.027)


# --- The long dress -----------------------------------------------------------------------------------------------------

def long_panels(color, top, low, gap, out):
    """Front and back of the long dress. They are open at the sides from the hips down."""
    for from_, to, lift in ((-math.pi / 2 + gap, math.pi / 2 - gap, out), (math.pi / 2 + gap, math.pi * 1.5 - gap, out)):
        base = hips_at(0.93, top, 21, from_, to, 0.001); rows = []
        for i in range(13):
            t = i / 12; z = 0.945 + (low - 0.945) * t; rows.append([Vector((p.x * (1 + 0.10 * t), 0.01 + (p.y - 0.01) * (1 + 0.05 * t) + math.copysign(lift * t, p.y - 0.01) + 0.006 * t * math.sin(k * 0.9 + t * 2), z)) for k, p in enumerate(base)])
        swing(grid(rows, color, PLAIN, long=6, wide=9, thick=0.0016), 0.12)


def ao_dai():
    """Áo dài: close at the body, a standing collar, two long panels over wide trousers."""
    hem, sleeve = 0.90, 0.535
    skin_only(sleeve, 0.12)
    blouse(hem, sleeve, 0.006, 0.004, 0.041, MAIN, trace=0.0008)
    top = surface(made); long_panels(MAIN, top, 0.27, 0.05, 0.066)
    trousers(SECOND, 0.088, 0.088, 0.122, 0.045, PLAIN)
    standing(MAIN, 0.036)
    top = surface(made)
    for x, z in ((0.012, 1.392), (0.045, 1.383), (0.078, 1.372), (0.108, 1.352)):
        ball(on_front(top, -x, z, 0.002), (0.0048, 0.003, 0.0048), dim(MAIN, 0.7), None, 8)


def ao_dai_man():
    """The men's: loose, five buttons on the right, down to the knees, with a wound cloth around the head."""
    hem, sleeve = 0.88, 0.50
    skin_only(sleeve, 0.12)
    blouse(hem, sleeve, 0.013, 0.012, 0.060, MAIN, trace=0.0014)
    top = surface(made); long_panels(MAIN, top, 0.42, 0.04, 0.062)
    trousers(SECOND, 0.104, 0.104, 0.112, 0.05, PLAIN)
    standing(MAIN, 0.036)
    top = surface(made)
    for x, z in ((0.012, 1.455), (0.055, 1.440), (0.098, 1.405), (0.128, 1.30), (0.132, 1.18)):
        ball(on_front(top, -x, z, 0.002), (0.006, 0.004, 0.006), BRASS, None, 8)
    turban(BLACK, SILK, 0.026, 4, 0.010)


# --- The mountains of the north -------------------------------------------------------------------------------------------

def crossed(top, color, tile, x, z0, z1, wide=0.034, lift=0.005):
    """Two borders that come down from the neck and meet over the chest."""
    for s in both:
        rows = [[on_front(top, s * (x * t ** 0.8) + d, z0 + (z1 - z0) * t, l) for d, l in ((-wide / 2, 0.001), (-wide / 2 + 0.003, lift), (wide / 2 - 0.003, lift), (wide / 2, 0.001))] for t in [k / 12 for k in range(13)]]
        grid(rows, color, tile, long=1, wide=5)


def hmong():
    """Hemp dyed with indigo: a tunic with stitched collar and cuffs, a belt, a skirt to the knees, wrapped legs, a wound headcloth, silver."""
    hem, sleeve = 0.86, 0.535
    skin_only(sleeve, 0.13)
    blouse(hem, sleeve, 0.011, 0.014, 0.052, MAIN, trace=0.0016); rim(dim(MAIN, 0.8))
    top = surface(made)
    crossed(top, (1, 1, 1), STITCH, 0.062, 1.17, 1.405)
    cuff(sleeve + 0.002, 0.055, (1, 1, 1), top, STITCH); cuff(LONG - 0.02, 0.05, (1, 1, 1), top, STITCH, 0.006)
    ring_band(1.02, 1.085, (1, 1, 1), top, STITCH, 0.006, long=9, swings=False)
    base = surface([body])
    skirt([(0.90, 0.014), (0.80, 0.030), (0.68, 0.045), (0.56, 0.058), (0.50, 0.064)], INDIGO, base, WAX, 66, 14, 3, 0.010, 22)
    ring_band(0.505, 0.585, (1, 1, 1), surface(made), STITCH, 0.003, 66, 14)
    for s in both:                                                        # cloth wound around the calves
        a, b = Vector((KNEE.x * s, KNEE.y, KNEE.z)), Vector((ANKLE.x * s, ANKLE.y, ANKLE.z)); stops = []
        for k in range(9):
            stops += [(0.10 + k * 0.095, 0.010), (0.10 + k * 0.095 + 0.09, 0.005)]
        band(a, b, stops, INDIGO, base, CANVAS, 18, 4)
    necklace(surface(made), 0.075, 0.0045, 3)
    turban(SECOND, SILK, 0.046, 3, 0.014)
    for s in both:
        cord([Vector((s * (0.078 + 0.014 * math.sin(k / 12 * math.tau)), NY + 0.022, NZ + 1.632 + 0.017 * math.cos(k / 12 * math.tau))) for k in range(13)], 0.0022, SILVER, 5, 1, 'Bip01 Head')


def hmong_man():
    """A short indigo jacket with a stitched collar over loose trousers, and a round cap."""
    hem, sleeve = 0.89, 0.50
    skin_only(sleeve, 0.12)
    blouse(hem, sleeve, 0.015, 0.018, 0.060, MAIN, trace=0.0018)
    top = surface(made); placket(dim(MAIN, 0.8), 6, top, 0.91, 1.45)
    standing((1, 1, 1), 0.032, STITCH, 0.12); cuff(sleeve + 0.002, 0.035, (1, 1, 1), top, STITCH)
    trousers(SECOND, 0.120, 0.112, 0.105, 0.075, CANVAS)
    turban(BLACK, SILK, 0.040, 2, 0.009)


# --- The highlands of the south -------------------------------------------------------------------------------------------

def ede():
    """A black pullover and a long wrapped skirt, both with woven borders of red, yellow and white."""
    hem, sleeve = 0.90, 0.535
    skin_only(sleeve, 0.12)
    blouse(hem, sleeve, 0.008, 0.006, 0.045, MAIN, trace=0.0012); rim(srgb('#9c2a24'))
    top = surface(made)
    ring_band(0.905, 0.965, (1, 1, 1), top, KTEH, 0.005, long=9, swings=False)
    cuff(sleeve + 0.002, 0.05, (1, 1, 1), top, KTEH)
    base = surface([body])
    skirt([(0.94, 0.008), (0.80, 0.014), (0.62, 0.020), (0.42, 0.028), (0.24, 0.034), (0.115, 0.038)], SECOND, base, SILK, 44, 10, 7, 0.006, 5)
    whole_ = surface(made)
    ring_band(0.125, 0.215, (1, 1, 1), whole_, KTEH, 0.003, 44, 10); ring_band(0.36, 0.40, (1, 1, 1), whole_, KTEH, 0.003, 44, 12); ring_band(0.60, 0.63, (1, 1, 1), whole_, KTEH, 0.003, 44, 12)
    necklace(surface(made), 0.055, 0.0038, 2)


SAMPLES = {'ba-ba': ('#7a4a6a', '#1d1c21'), 'ba-ba-man': ('#4a4038', '#1d1c21'), 'ao-dai': ('#7a4f9a', '#f1ede4'), 'ao-dai-man': ('#22262b', '#e8e4da'), 'hmong': ('#1f2740', '#1b1d29'), 'hmong-man': ('#1f2740', '#1b1d29'), 'ede': ('#17161a', '#17161a')}


def sample(main, second):
    a, b = srgb(main), srgb(second)
    def dye(color):
        r, g, blue = color
        return dim(a, r * 1.3) if g < 0.004 and r > 0.05 and abs(r - blue) < 0.02 else dim(b, g * 1.3) if r < 0.004 and g > 0.05 and abs(g - blue) < 0.02 else color
    return dye


WOMAN, MAN = 'Female_Adult_02', 'Male_Adult_09'
for name, base, head, sew in (('ba-ba', WOMAN, 'Female_Adult_03', ba_ba), ('ba-ba-man', MAN, 'Male_Adult_09', ba_ba_man), ('ao-dai', WOMAN, 'Female_Adult_03', ao_dai), ('ao-dai-man', MAN, 'Male_Adult_09', ao_dai_man),
                              ('hmong', WOMAN, 'Female_Adult_03', hmong), ('hmong-man', MAN, 'Male_Adult_09', hmong_man), ('ede', WOMAN, 'Female_Adult_03', ede)):
    if not look or len(look) < 2 or name in look[1:]:
        (as_woman if base == WOMAN else as_man)()
        undress(name, base, head); short_hair(base); sew(); hand_over(name, base, head, (('middle', 0.42), ('far', 0.12)), sample(*SAMPLES[name]))
