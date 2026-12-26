"""Sews the costumes of the traveller around bodies from Microsoft Rocketbox, after the costume sheets.

  blender -b --factory-startup --python scripts/assets/outfits.py -- <raw people> <folder with the sheets> [look]"""
import os
import bpy

exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sewing.py'), encoding='utf8').read(), 'sewing.py', 'exec'))
HEAD = 'Male_Adult_10'


# --- The four costumes --------------------------------------------------------------------------------------------------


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


for name, base, sew in (('beach', 'Male_Adult_01', beach), ('highland', HEAD, highland), ('hue', 'Male_Adult_14', hue), ('mekong', 'Male_Adult_09', mekong)):
    if not look or len(look) < 2 or name in look[1:]:
        undress(name, base, HEAD); sew(); hand_over(name, base, HEAD)
