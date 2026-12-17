"""ALBEDO product photography. Original procedural packaging, ray traced with Cycles.
usage: blender -b --factory-startup -P scripts/render.py -- OUT_DIR job [job ...] [--scale 100] [--spp 160]
jobs: hero | still:<slug> | detail:<slug> | dark:<slug> | ing:<id>
"""
import bpy, sys, math, random, os
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]
def opt(n, d):
    return int(argv[argv.index(n) + 1]) if n in argv else d
SCALE, SPP = opt('--scale', 100), opt('--spp', 160)
JOBS = [a for a in argv[1:] if ':' in a or a == 'hero']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = ROOT + '/node_modules/@fontsource'
SERIF = F + '-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2'
MONO = F + '/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2'

def lin(h):
    h = h.lstrip('#')
    return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)

# ---------- scene ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type = 'OPTIX'; p.get_devices()
        for d in p.devices: d.use = d.type == 'OPTIX'
        s.cycles.device = 'GPU'
    except Exception as e:
        print('CPU fallback', e)
    s.cycles.samples = SPP
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 14
    s.cycles.transmission_bounces = 12
    s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_refractive = False
    s.cycles.caustics_reflective = False
    s.cycles.sample_clamp_indirect = 6
    s.render.image_settings.file_format = 'PNG'
    s.render.resolution_percentage = SCALE
    s.view_settings.view_transform = 'AgX'
    w = bpy.data.worlds.new('w'); s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    return s

def world(col, strength):
    b = bpy.context.scene.world.node_tree.nodes['Background']
    b.inputs[0].default_value = lin(col); b.inputs[1].default_value = strength

def mat(name, col, rough=.5, metal=0, trans=0, ior=1.5, coat=0, sss=0, bump=0, bscale=60, alpha_shadow=False, emis=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .06
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (.12, .07, .04)
    if emis:
        b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = emis
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], n.inputs['Vector']); n.inputs['Scale'].default_value = bscale; n.inputs['Detail'].default_value = 8
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05
        nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    if trans and alpha_shadow:   # glass lets light through instead of casting a solid shadow
        lp = nt.nodes.new('ShaderNodeLightPath'); tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        c = lin(col); tr.inputs[0].default_value = tuple(.55 + .42 * x for x in c[:3]) + (1,)
        mx = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes['Material Output']
        nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1])
        nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
    return m

def mesh(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o

def rounded(pts, n=8):
    """pts: (r, z, corner_radius) -> polyline with filleted corners"""
    out = []
    for i, (x, y, c) in enumerate(pts):
        if not c or i in (0, len(pts) - 1): out.append((x, y)); continue
        p, a, b = Vector((x, y)), Vector(pts[i-1][:2]), Vector(pts[i+1][:2])
        da, db = (a - p), (b - p)
        c = min(c, da.length * .49, db.length * .49)
        s, e = p + da.normalized() * c, p + db.normalized() * c
        for k in range(n + 1):
            t = k / n; q = s * (1-t)**2 + p * 2*t*(1-t) + e * t*t
            out.append((q.x, q.y))
    # tight support loops keep smooth shading clean next to hard edges
    sup = [out[0]]
    for a, b in zip(out, out[1:]):
        d = math.dist(a, b)
        if d > .05:
            for t in (.004/d, .02/d, 1 - .02/d, 1 - .004/d): sup.append((a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t))
        sup.append(b)
    return sup

def lathe(name, pts, m, seg=128, sx=1, sy=1):
    pr = rounded(pts); v = []; f = []
    for (r, z) in pr:
        r = max(r, 1e-4)
        for k in range(seg):
            a = 2 * math.pi * k / seg
            v.append((r * math.cos(a) * sx, r * math.sin(a) * sy, z))
    for i in range(len(pr) - 1):
        for k in range(seg):
            k2 = (k + 1) % seg
            f.append((i*seg+k, i*seg+k2, (i+1)*seg+k2, (i+1)*seg+k))
    return mesh(name, v, f, m)

def ribbed(name, r, z0, z1, m, n=72, d=.02, top_r=None):
    seg = n * 6; v = []; f = []; prof = [(r-.04, z0), (r, z0+.04), (r, z1-.05), (r-.05, z1), (0.001, z1)]
    for i, (rr, z) in enumerate(prof):
        for k in range(seg):
            a = 2*math.pi*k/seg
            q = rr + (d * (.5 + .5*math.cos(a*n)) if 0 < i < 3 else 0)
            v.append((q*math.cos(a), q*math.sin(a), z))
    for i in range(len(prof)-1):
        for k in range(seg):
            k2 = (k+1) % seg
            f.append((i*seg+k, i*seg+k2, (i+1)*seg+k2, (i+1)*seg+k))
    o = mesh(name, v, f, m)
    for p in o.data.polygons: p.use_smooth = False
    return o

_fonts = {}
def text(s, size, z, r, m, font=SERIF, spacing=1.0, x=0, align='CENTER', flat_y=None, weight=0):
    if font not in _fonts or _fonts[font] not in list(bpy.data.fonts): _fonts[font] = bpy.data.fonts.load(font)
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.font = _fonts[font]; c.size = size
    c.align_x = align; c.space_character = spacing; c.resolution_u = 6; c.offset = weight; c.space_line = 1.25
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    for v in me.vertices:
        px, py = v.co.x + x, v.co.y
        if flat_y is not None: v.co = (px, flat_y, z + py)
        else:
            a = px / r; R = r + .006
            v.co = (R*math.sin(a), -R*math.cos(a), z + py)
    me.materials.clear(); me.materials.append(m)
    ob = bpy.data.objects.new('txt', me); bpy.context.collection.objects.link(ob); ob.visible_shadow = False; return ob

# ---------- packaging ----------
PRODUCTS = {
 'gentle-hydrating-cleanser': dict(n='Gentle Hydrating\nCleanser', d='150 ml', tone='#DAD6CC', h=4.6),
 'vitamin-c-brightening-serum': dict(n='Vitamin C\nBrightening Serum', d='30 ml', tone='#D7B48C', h=4.6),
 'niacinamide-repair-serum': dict(n='Niacinamide\nRepair Serum', d='30 ml', tone='#CFCDCA', h=4.6),
 'barrier-repair-moisturizer': dict(n='Barrier Repair Moisturizer', d='50 ml', tone='#E3D5C3', h=2.0),
 'daily-sunscreen-spf-50': dict(n='Daily Sunscreen\nSPF 50', d='50 ml', tone='#E8D6B4', h=4.4),
 'overnight-renewal-cream': dict(n='Overnight\nRenewal Cream', d='50 ml', tone='#8F8478', h=2.1),
}

def dropper(glass, liquid, frost, ink, metal, rubber, p, level=2.35, milk=0):
    g = mat('glass', glass, frost, trans=1, ior=1.5, alpha_shadow=True)
    lq = mat('liquid', liquid, .35 if milk else 0.0, trans=1 - milk, ior=1.36, sss=.8 if milk else 0, alpha_shadow=True)
    lathe('bottle', [(0,.0,0),(.86,0,.1),(.9,.1,.1),(.9,2.95,.28),(.42,3.12,.12),(.42,3.45,0),(.33,3.45,0),(.33,3.1,.12),(.79,2.86,.24),(.79,.26,.18),(0,.2,0)], g)
    lathe('liquid', [(0,.195,0),(.795,.25,.18),(.795,level,.0),(0,level,0)], lq)
    lathe('pip', [(0,.55,0),(.05,.55,.02),(.09,.8,.05),(.09,3.3,0),(0,3.3,0)], mat('pip', '#ffffff', 0, trans=1, ior=1.43, alpha_shadow=True))
    ribbed('collar', .5, 3.2, 3.92, metal, 80, .016)
    lathe('ring', [(.52,3.14,0),(.545,3.14,.02),(.545,3.2,.02),(.5,3.2,0)], metal)
    lathe('bulb', [(.36,3.9,0),(.36,4.0,.04),(.27,4.06,.06),(.25,4.55,.1),(.2,4.72,.12),(0,4.75,0)], rubber)
    text('ALBEDO', .3, 2.02, .9, ink, spacing=1.35, weight=.0022)
    text(p['n'], .165, 1.48, .9, ink, weight=.0012)
    text(p['d'], .082, .55, .9, ink, font=MONO, x=0, spacing=1.05)

def build(slug):
    p = PRODUCTS[slug]
    champ = mat('champ', '#D2B48E', .24, 1); silver = mat('silver', '#D5D4D2', .2, 1)
    ink = mat('ink', '#2B2723', .45); foil = mat('foil', '#EBD3AE', .42, .35); white = mat('whiteink', '#FBF6EC', .4, emis=.35)
    if slug == 'vitamin-c-brightening-serum':
        dropper('#EDBE80', '#F4C37A', .0, white, champ, mat('rub', '#1B1917', .42, coat=.2), p)
    elif slug == 'niacinamide-repair-serum':
        dropper('#F3F4F3', '#F2F0EA', .16, ink, silver, mat('rub', '#EDEAE4', .4), p, milk=.62)
    elif slug == 'gentle-hydrating-cleanser':
        body = mat('body', '#EFEBE2', .34, sss=.25, coat=.15)
        lathe('b', [(0,0,0),(.92,0,.08),(.96,.06,.06),(.96,3.2,.16),(.5,3.3,.06),(.5,3.4,0),(0,3.4,0)], body)
        lathe('collar', [(.5,3.3,0),(.5,3.72,.04),(.2,3.76,.03),(.2,4.1,0),(0,4.1,0)], champ)
        lathe('head', [(0,4.02,0),(.34,4.02,.04),(.34,4.3,.06),(0,4.32,0)], champ)
        n = lathe('noz', [(0,0,0),(.095,0,.01),(.075,.86,.03),(0,.86,0)], champ, 48); n.rotation_euler = (math.radians(96), 0, math.radians(38)); n.location = (0,0,4.19)
        text('ALBEDO', .34, 2.25, .96, ink, spacing=1.35, weight=.0022)
        text(p['n'], .18, 1.62, .96, ink, weight=.0012)
        text(p['d'], .085, .5, .96, ink, font=MONO)
    elif slug == 'barrier-repair-moisturizer':
        g = mat('glass', '#FBF7F0', .04, trans=1, alpha_shadow=True); cream = mat('cream', '#FBF0E2', .5, sss=.3)
        lathe('jar', [(0,0,0),(1.28,0,.14),(1.36,.12,.14),(1.36,1.18,.16),(1.12,1.24,.04),(1.12,1.3,0),(1.08,1.3,0),(1.08,1.22,.04),(1.28,1.1,.12),(1.28,.4,.14),(0,.36,0)], g)
        lathe('cr', [(0,.35,0),(1.285,.395,.14),(1.285,1.1,.1),(1.0,1.2,0),(0,1.2,0)], cream)
        lathe('lid', [(1.24,1.27,0),(1.3,1.27,.03),(1.3,1.86,.07),(0,1.88,0)], champ)
        text('ALBEDO', .24, .86, 1.36, ink, spacing=1.35, weight=.002)
        text(p['n'], .125, .64, 1.36, ink, weight=.001)
        text(p['d'], .065, .48, 1.36, ink, font=MONO)
    elif slug == 'overnight-renewal-cream':
        g = mat('glass', '#141210', .3, coat=1)
        lathe('jar', [(0,0,0),(1.2,0,.3),(1.4,.4,.5),(1.36,1.2,.3),(1.1,1.34,.05),(0,1.34,0)], g)
        ribbed('lid', 1.24, 1.36, 1.98, silver, 130, .014)
        text('ALBEDO', .24, .84, 1.4, foil, spacing=1.35, weight=.002)
        text(p['n'], .125, .62, 1.4, foil, weight=.001)
    elif slug == 'daily-sunscreen-spf-50':
        body = mat('body', '#F1DFBD', .38, sss=.2, coat=.1)
        ribbed('cap', .7, 0, .72, champ, 90, .014)
        seg, rings = 128, 60; v = []; f = []
        for i in range(rings+1):
            t = i / rings; z = .72 + t * 3.5
            e = t ** 1.5
            rx = .74 + .26 * min(1, t*1.6)**.6 + .06*t; ry = (.74 + .1*math.sin(min(1, t*2)*math.pi)) * (1 - e) + .035 * e
            if i == 0: rx = ry = .66
            for k in range(seg):
                a = 2*math.pi*k/seg; v.append((rx*math.cos(a), ry*math.sin(a), z))
        for i in range(rings):
            for k in range(seg):
                k2 = (k+1)%seg; f.append((i*seg+k, i*seg+k2, (i+1)*seg+k2, (i+1)*seg+k))
        f.append(tuple(rings*seg+k for k in range(seg))); tube = mesh('tube', v, f, body)
        crimp = []
        # project the label on the tube front
        for s, size, z, font, sp, w in (('ALBEDO', .32, 2.95, SERIF, 1.35, .0022), (p['n'], .18, 2.4, SERIF, 1, .0012), (p['d'], .085, 1.25, MONO, 1, 0)):
            t = text(s, size, z, 1, ink, font=font, spacing=sp, flat_y=-3, weight=w)
            for vert in t.data.vertices:
                hit, loc, nrm, _ = tube.ray_cast(vert.co, Vector((0, 1, 0)))
                if hit: vert.co = loc + nrm * .006
    return p

# ---------- lighting ----------
def area(name, loc, target, w, h, power, col='#ffffff', spread=180):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size = w; l.size_y = h
    l.energy = power; l.color = lin(col)[:3]; l.spread = math.radians(spread)
    o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o

def sun(dirv, power, ang=2.5, col='#FFF1DC'):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = power; l.angle = math.radians(ang); l.color = lin(col)[:3]
    o = bpy.data.objects.new('sun', l); bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(dirv).to_track_quat('-Z', 'Y').to_euler(); return o

def cam(loc, target, lens, w, h, f=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.lens = lens; c.sensor_width = 36; c.sensor_fit = 'AUTO'
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = focus or (Vector(target)-Vector(loc)).length
    s = bpy.context.scene; s.camera = o; s.render.resolution_x = w; s.render.resolution_y = h; return o

def cove(m, depth=9, r=3):
    pr = [(-30, 0)] + [(depth - r + r*math.sin(a), r - r*math.cos(a)) for a in [i/16*math.pi/2 for i in range(17)]] + [(depth, 30)]
    v = []; f = []
    for (y, z) in pr: v += [(-40, y, z), (40, y, z)]
    for i in range(len(pr)-1): f.append((2*i, 2*i+1, 2*i+3, 2*i+2))
    return mesh('cove', v, f, m)

def box(loc, size, m, bev=.03, rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object
    o.scale = size; o.rotation_euler[2] = rot; bpy.ops.object.transform_apply(location=False, rotation=False)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; o.data.materials.append(m); return o

def move_all(objs, dz=0, dx=0, rz=0):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent = e
    e.location = (dx, 0, dz); e.rotation_euler[2] = rz; return e

def save(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('DONE', name, flush=True)

# ---------- jobs ----------
def light_set(slug):
    before = set(bpy.data.objects); p = build(slug); objs = set(bpy.data.objects) - before
    plaster = mat('pl', p['tone'], .85, bump=.25, bscale=5)
    cove(plaster, 7, 3); stone = mat('st', p['tone'], .7, bump=.3, bscale=18)
    i = list(PRODUCTS).index(slug); dz = .45
    if i % 3 == 0: box((.5, .7, .225), (4.6, 3.8, .45), stone)
    elif i % 3 == 1:
        lathe('disc', [(0,0,0),(2.1,0,.04),(2.1,.45,.05),(0,.45,0)], stone)
        box((2.5, 2.0, 1.3), (1.5, 1.2, 2.6), stone)
    else:
        box((0, .6, .225), (4, 3.4, .45), stone); lathe('ball', [(0,0,0)] + [(.8*math.sin(a/20*math.pi), .8-.8*math.cos(a/20*math.pi), 0) for a in range(1, 21)], stone).location = (-1.9, 1.5, .45)
    move_all(objs, dz, 0, math.radians(-8 if i % 2 else 8))
    world('#F3ECE2', .55); sun((1, .95, -.85), 3.6); area('fill', (5, -6, 5), (0, 0, 2), 5, 5, 160, '#FFF8F0')
    area('strip', (-4, -2.2, 3.4), (0, 0, 2.2), .8, 5, 70)
    # window bars throw an architectural shadow
    blk = mat('blk', '#000000')
    for k in range(2): box((-9 + k*1.1, -5.2 - k*2.3, 8), (.5, .5, 12), blk)
    return p, dz

def job_still(slug):
    reset(); p, dz = light_set(slug); h = p['h']; c = dz + h * .5
    d = 19 if h > 3 else 14.5
    cam((0, -d, c + (1.2 if h > 3 else 2.4)), (0, 0, c + (.0 if h > 3 else .35)), 85, 1200, 1500, 4, d - .9)
    bpy.context.scene.view_settings.look = 'AgX - Medium High Contrast'; bpy.context.scene.view_settings.exposure = .25
    save('still-' + slug)

def job_detail(slug):
    reset(); p, dz = light_set(slug); h = p['h']
    z = dz + h * (.8 if h > 3 else .72)
    cam((-3.4, -8.5, z + (1.1 if h > 3 else 2.6)), (.1, 0, z - (.35 if h > 3 else .1)), 95 if h > 3 else 78, 1200, 1500, 1.2, 8.6 if h > 3 else 8.5)
    bpy.context.scene.view_settings.look = 'AgX - Medium High Contrast'; bpy.context.scene.view_settings.exposure = .25
    save('detail-' + slug)

def dark_set(slug):
    before = set(bpy.data.objects); p = build(slug); move_all(set(bpy.data.objects) - before, .3)
    cove(mat('wall', '#4A4239', .92, bump=.12, bscale=1.2), 8, 4)
    lathe('plinth', [(0,0,0),(3.0,0,0),(3.0,.3,.05),(0,.3,0)], mat('pl', '#0B0A09', .1, bump=.02, bscale=2), 256); return p

def job_dark(slug):
    reset(); p = dark_set(slug); h = p['h']; s = 1 if h > 3 else .5
    area('glow', (0, 5.2, .25), (0, 8, 3.4*s+.8), 5, .4, 900, p['tone'])
    area('L', (-3.9, .8, 3.2), (0, 0, h*.5+.3), .5, 5.4, 190, '#FFF3E2'); area('R', (4.0, 1.2, 3.2), (0, 0, h*.5+.3), .35, 5.4, 170, '#EAF0F6')
    area('key', (-4, -6, 5), (0, 0, h*.45), 1.6, 3, 260, '#FFF4E6'); area('top', (0, -.5, 8), (0, 0, 0), 2, 1.2, 130)
    k = area('back', (0, 4.2, h*.5+.3), (0, 0, h*.5+.3), 4.4, h*1.1, 60 if 'serum' in slug else 150, '#FFE3C2'); k.visible_camera = k.visible_glossy = False
    d = 20 if h > 3 else 13
    cam((0, -d, h*.5 + 1.2), (0, 0, h*.5 + .12), 60, 1920, 1200)
    bpy.context.scene.view_settings.look = 'AgX - Medium High Contrast'; save('dark-' + slug)

def job_hero():
    """One exposure per light. The site adds them together in a shader."""
    s = reset(); slug = 'vitamin-c-brightening-serum'; dark_set(slug); s.view_settings.view_transform = 'Standard'
    L = {
     'a': area('L', (-3.5, .9, 3.1), (0, 0, 2.6), .45, 6, 170, '#FFEBD2'),
     'b': area('R', (3.5, .9, 3.1), (0, 0, 2.6), .45, 6, 170, '#F1F3F6'),
     'c': area('glow', (0, 5.0, .25), (0, 8, 3.6), 4.2, .4, 1500, '#F3CFA4'),
     'd': area('top', (-2.2, -5.5, 6.5), (0, 0, 1.9), 1.6, 2.4, 420, '#FFF3E4'),
     'e': area('back', (0, 4.2, 2.6), (0, 0, 2.4), 4.6, 5, 260, '#FFDDB0'),
    }
    for k in 'abe': L[k].visible_camera = False
    L['e'].visible_glossy = False
    cam((0, -20, 2.95), (0, 0, 2.44), 41, 2400, 1080)   # 20:9, so wide laptop windows never crop the bottle
    for k in L:
        for j in L: L[j].hide_render = j != k
        save('hero-' + k)

def blob(loc, r, m, sq=.55, seed=0):
    random.seed(seed); seg = 96; pts = [(0, 0)]
    prof = [(r*math.sin(a/24*math.pi*.5)**.75 if False else r*math.cos((1-a/24)*math.pi/2), r*sq*math.sin((1-a/24)*math.pi/2)) for a in range(25)]
    v = []; f = []; ph = [random.random()*6.28 for _ in range(4)]
    prof = prof + [(r*.96, 0.0), (0, 0.0)]
    for (rr, z) in prof:
        for k in range(seg):
            a = 2*math.pi*k/seg; w = 1 + .09*math.sin(2*a+ph[0]) + .05*math.sin(3*a+ph[1])
            v.append((loc[0]+rr*w*math.cos(a), loc[1]+rr*w*math.sin(a), loc[2]+z))
    for i in range(len(prof)-1):
        for k in range(seg):
            k2 = (k+1)%seg; f.append((i*seg+k, (i+1)*seg+k, (i+1)*seg+k2, i*seg+k2))
    return mesh('blob', v, f, m)

def job_ing(i):
    reset(); random.seed(7); s = bpy.context.scene
    tone = {'vitamin-c': '#E3C49C', 'niacinamide': '#D9D3CA', 'hyaluronic-acid': '#D8D2C8', 'ceramides': '#E6D3BC', 'peptides': '#DCC8B2'}[i]
    base = mat('base', tone, .6, bump=.08, bscale=3)
    world('#F3ECE2', .5); sun((1, .8, -.75), 3.4, 2); area('soft', (-5, 3, 6), (0, 0, 0), 4, 4, 260); cove(base, 12, 5)
    s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .2
    cl, ct, lens = (0, -12, 7), (0, 0, .7), 70
    if i == 'vitamin-c':
        g = mat('cr', '#F7C176', .03, trans=1, ior=1.55, alpha_shadow=True); g2 = mat('cr2', '#FFF3DF', .08, trans=1, ior=1.5, alpha_shadow=True)
        for k in range(46):
            h = random.uniform(.5, 2.7) * (1 if k < 22 else .5); r = h * random.uniform(.11, .17)
            n = 6; v = [(0,0,h)] + [(r*math.cos(j*math.pi/3), r*math.sin(j*math.pi/3), h*.78) for j in range(n)] + [(r*1.05*math.cos(j*math.pi/3), r*1.05*math.sin(j*math.pi/3), -.1) for j in range(n)]
            f = [(0, 1+j, 1+(j+1)%n) for j in range(n)] + [(1+j, 7+j, 7+(j+1)%n, 1+(j+1)%n) for j in range(n)] + [tuple(range(12, 6, -1))]
            o = mesh('x', v, f, g if k % 3 else g2, False); a = random.random()*6.28; t = random.uniform(0, 1.05); d = t*.85 if k < 22 else random.uniform(.9, 2.6)
            o.location = (d*math.cos(a), d*math.sin(a), 0); ti = t if k < 22 else random.uniform(.8, 1.45)
            o.rotation_euler = (0, ti, a)
            b = o.modifiers.new('b', 'BEVEL'); b.width = .012
    elif i == 'niacinamide':
        pw = mat('pw', '#F8F5F0', .9, sss=.2, bump=.6, bscale=40)
        n = 160; v = []; f = []
        from mathutils import noise
        for y in range(n):
            for x in range(n):
                X, Y = (x/n-.5)*7, (y/n-.5)*7; R = math.hypot(X*.85, Y)
                z = 1.75*math.exp(-(R/1.35)**2) + .16*noise.fractal(Vector((X*1.6, Y*1.6, 0)), 1, 2, 6)*max(0, 1-R/3.4) - .05
                g = math.hypot(X-.55, Y+.95); z -= .55*math.exp(-(g/.5)**4)
                v.append((X, Y, z))
        for y in range(n-1):
            for x in range(n-1): f.append((y*n+x, y*n+x+1, (y+1)*n+x+1, (y+1)*n+x))
        mesh('mound', v, f, pw)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); src = bpy.context.object; src.data.materials.append(pw); src.location = (0, 0, -50)
        for k in range(2600):
            a = random.random()*6.28; R = abs(random.gauss(1.9, .9)); o = bpy.data.objects.new('g', src.data); bpy.context.collection.objects.link(o)
            X, Y = R*math.cos(a), R*math.sin(a); rr = math.hypot(X*.85, Y)
            o.location = (X, Y, max(.01, 1.75*math.exp(-(rr/1.35)**2) - .03)); q = random.uniform(.008, .04); o.scale = (q, q*random.uniform(.6, 1), q); o.rotation_euler = (random.random()*3,)*3
    elif i == 'hyaluronic-acid':
        w = mat('w', '#FFFFFF', 0, trans=1, ior=1.38, alpha_shadow=True)
        placed = [(0, 0, 1.7)]; blob((0, 0, 0), 1.7, w, .5, 1)
        for k in range(900):
            r = random.uniform(.06, .62) * (1 if k < 200 else .35); x, y = random.uniform(-4.5, 4.5), random.uniform(-4, 5)
            if all(math.hypot(x-a, y-b) > (r+c)*1.12 for a, b, c in placed):
                placed.append((x, y, r)); blob((x, y, 0), r, w, .5, k)
            if len(placed) > 90: break
    elif i == 'ceramides':
        from mathutils import noise
        for L in range(9):
            m = mat('s%d' % L, '#F8EBDA' if L % 2 else '#E9C9A2', .22 if L % 2 else .3, trans=.35, ior=1.35, sss=.4, coat=.5); n = 90; v = []; f = []
            for y in range(n):
                for x in range(n):
                    X, Y = (x/(n-1)-.5)*(5-.12*L), (y/(n-1)-.5)*(3.4-.1*L)
                    v.append((X, Y, .25+L*.27+.2*math.sin(X*1.5+L*.12)+.09*math.sin(Y*2+L*.2)))
            for y in range(n-1):
                for x in range(n-1): f.append((y*n+x, y*n+x+1, (y+1)*n+x+1, (y+1)*n+x))
            o = mesh('sheet', v, f, m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .13; b = o.modifiers.new('b', 'BEVEL'); b.width = .05; b.segments = 4
            o.rotation_euler[2] = .5 + L*.035; o.location = (L*.04, 0, 0)
        cl, ct = (0, -13, 5.6), (0, 0, 1.3)
    else:
        ms = [mat('p1', '#F6EBDC', .18, coat=1, sss=.3), mat('p2', '#C89F74', .2, 1), mat('p3', '#EFE3D3', 0, trans=1, alpha_shadow=True), mat('p4', '#B7835B', .25, coat=1)]
        st = mat('stick', '#D8C0A0', .25, 1); prev = None; seq = [0, 1, 0, 2, 0, 3, 2, 0, 1, 2, 0, 0, 3, 0, 2, 1, 0, 2]
        for k, c in enumerate(seq):
            t = k/(len(seq)-1); a = t*6.28*1.55; P = Vector((-3.1+6.2*t, .85*math.cos(a), 1.55+.95*math.sin(a))); r = [.4, .27, .44, .33][c]
            bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=P); o = bpy.context.object; o.data.materials.append(ms[c])
            for q in o.data.polygons: q.use_smooth = True
            if prev:
                d = P - prev; bpy.ops.mesh.primitive_cylinder_add(radius=.05, depth=d.length, location=(P+prev)/2); o = bpy.context.object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(st)
            prev = P
        cl, ct, lens = (0, -13, 4.6), (0, 0, 1.35), 56
    cam(cl, ct, lens, 1200, 1200, 2.8, (Vector(cl)-Vector(ct)).length - .8)
    save('ing-' + i)

os.makedirs(OUT, exist_ok=True)
for j in JOBS:
    if j == 'hero': job_hero(); continue
    k, a = j.split(':')
    names = list(PRODUCTS) if a == 'all' and k != 'ing' else ['vitamin-c', 'niacinamide', 'hyaluronic-acid', 'ceramides', 'peptides'] if a == 'all' else [a]
    for n in names: {'still': job_still, 'detail': job_detail, 'dark': job_dark, 'ing': job_ing}[k](n)
