"""hero.py - cinematic shot kit for video Shorts and explainers (Blender 5.2+, headless).

A shot script does:
    import sys; sys.path.insert(0, r"<skill>/lib"); import hero as H
    H.setup(look="macro")              # Cycles on the GPU, AgX, real scale, motion blur, 9:16
    ... build the subject at REAL size (metres: a popcorn kernel is 0.008) ...
    cam = H.camera(lens=100, target=obj, dist=..., fstop=2.8)
    H.studio("food")                    # softbox key, fill card, rim, bounce
    H.sweep(color="#F4C542")            # lit seamless backdrop, never an emission wall
    H.push_in(cam, 0.85)                # or orbit / crane / dolly_zoom / rack_focus
    H.grade()                           # compositor bloom + lens dispersion
    H.render()                          # honours --stills / --frames from shoot.mjs

shoot.mjs passes: --frames DIR --w --h --fps --sec --brand JSON --quality draft|review|final --stills "1,45,90"
"""
import bpy, json, math, os, sys, random
from mathutils import Vector, Matrix

# ---------------------------------------------------------------- args
ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d=None):
    return ARGV[ARGV.index('--' + k) + 1] if '--' + k in ARGV else d

FRAMES = arg('frames', os.path.join(os.getcwd(), 'frames'))
W, H_ = int(arg('w', 1080)), int(arg('h', 1920))
FPS, SEC = int(arg('fps', 30)), float(arg('sec', 4))
QUALITY = arg('quality', 'review')            # draft (fast check) | review (stills to judge) | final
STILLS = [int(s) for s in arg('stills', '').split(',') if s.strip()]
BRAND = json.load(open(arg('brand'), encoding='utf-8')) if arg('brand') else {}
COL = BRAND.get('colors', {})
END = max(1, round(FPS * SEC))
sc = bpy.context.scene

# ---------------------------------------------------------------- colour
def lin(h, a=1.0):
    """'#RRGGBB' (sRGB) -> linear RGBA, the space every Blender colour socket uses."""
    if isinstance(h, (tuple, list)): return tuple(h) if len(h) == 4 else (*h, a)
    h = h.lstrip('#'); r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), a)

def brand(key, default):
    return lin(COL.get(key, default))

# ---------------------------------------------------------------- setup
def _gpu():
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
        try: prefs.compute_device_type = backend
        except TypeError: continue
        prefs.refresh_devices()
        if any(d.type != 'CPU' for d in prefs.devices):
            for d in prefs.devices: d.use = d.type != 'CPU'
            sc.cycles.device = 'GPU'; return backend
    sc.cycles.device = 'CPU'; return 'CPU'

SAMPLES = {'draft': 48, 'review': 192, 'final': 384}

def setup(look='macro', engine='CYCLES', samples=None, exposure=0.0, view=None, contrast=None,
          motion_blur=True, transparent=False):
    """Empty scene, real units, Cycles on the GPU, AgX, denoise, motion blur, the frame size from shoot.mjs.
    look: 'macro' (food, nature, small objects), 'product', 'diagram' (clean, flatter light, EEVEE ok)."""
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for c in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
        for d in list(c):
            if d.users == 0: c.remove(d)
    r = sc.render
    r.engine = engine
    r.resolution_x, r.resolution_y = W, H_
    r.resolution_percentage = 50 if QUALITY == 'draft' else 100
    r.fps = FPS; sc.frame_start, sc.frame_end = 1, END
    r.film_transparent = transparent
    r.use_motion_blur = motion_blur; r.motion_blur_shutter = 0.5
    r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16' if QUALITY == 'final' else '8'
    sc.unit_settings.system = 'METRIC'; sc.unit_settings.scale_length = 1.0
    # Food and products: Khronos PBR Neutral keeps saturated yellows/reds true (AgX turns them peach).
    # Scenes with bright skies, fire, glare: AgX. Diagrams that must match brand hex values: Standard.
    vs = sc.view_settings
    view = view or ('Khronos PBR Neutral' if look in ('macro', 'product') else 'AgX')
    try: vs.view_transform = view
    except TypeError: vs.view_transform = 'AgX'
    try: vs.look = contrast or ('AgX - Medium High Contrast' if vs.view_transform == 'AgX' else 'None')
    except TypeError: vs.look = 'None'
    vs.exposure = exposure
    info = {'engine': engine}
    if engine == 'CYCLES':
        info['device'] = _gpu()
        cy = sc.cycles
        cy.samples = samples or SAMPLES.get(QUALITY, 192)
        cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02 if QUALITY == 'draft' else 0.008
        cy.use_denoising = True
        try: cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
        except TypeError: pass
        cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 12, 4, 4
        cy.transmission_bounces, cy.volume_bounces, cy.transparent_max_bounces = 12, 2, 16
        cy.sample_clamp_indirect = 8.0; cy.blur_glossy = 0.6
        cy.caustics_reflective = cy.caustics_refractive = False
        r.use_persistent_data = True
    else:
        ee = sc.eevee
        ee.taa_render_samples = 32 if QUALITY == 'draft' else 128
        try: ee.use_raytracing = True
        except AttributeError: pass
    world(look)
    return info

def world(look='macro', color='#20232A', strength=0.25):
    """A dim neutral world for soft fill; the backdrop, not the world, is what the camera sees."""
    w = sc.world or bpy.data.worlds.new('World'); sc.world = w
    nt = w.node_tree; nt.nodes.clear()
    bg = nt.nodes.new('ShaderNodeBackground'); out = nt.nodes.new('ShaderNodeOutputWorld')
    bg.inputs[0].default_value = lin(color); bg.inputs[1].default_value = strength
    nt.links.new(bg.outputs[0], out.inputs[0])
    return w

# ---------------------------------------------------------------- objects
def link(o, coll=None):
    (coll or sc.collection).objects.link(o); return o

def mesh_obj(name, me):
    return link(bpy.data.objects.new(name, me))

def bounds(o):
    """World-space (lo, hi, centre, radius) from the real evaluated vertices. Never from bound_box: on a rotated
    object its corners overshoot the mesh, and grounding a corner left objects hovering up to ~1 cm (2026-11-09)."""
    bpy.context.view_layer.update()            # matrix_world is stale after any transform change
    dg = bpy.context.evaluated_depsgraph_get(); oe = o.evaluated_get(dg)
    if o.type == 'MESH':
        import numpy as np
        me = oe.to_mesh()
        n = len(me.vertices)
        if n:
            co = np.empty(n * 3, dtype=np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            M = np.array(oe.matrix_world, dtype=np.float64)
            w = co @ M[:3, :3].T + M[:3, 3]
            oe.to_mesh_clear()
            lo, hi = Vector(w.min(0).tolist()), Vector(w.max(0).tolist())
            return lo, hi, (lo + hi) / 2, (hi - lo).length / 2
        oe.to_mesh_clear()
    pts = [oe.matrix_world @ Vector(c) for c in oe.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi, (lo + hi) / 2, (hi - lo).length / 2

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o

def ground(o, z=0.0):
    """Sit the object on z (contact matters: floating objects are the first thing that reads as CG)."""
    lo, *_ = bounds(o); o.location.z += z - lo.z; bpy.context.view_layer.update(); return o


def import_mesh(path, size, axis='z', faces=None, name='asset', keep_materials=False, smooth_shade=True):
    """Bring in an AI-generated or downloaded model (.glb/.gltf/.obj/.fbx) ready for a hero shot:
    joins its parts, removes loose debris, merges split vertices, decimates to `faces` (None = keep),
    scales so its longest side (or its height with axis='z') is `size` metres, centres it and sets it on z=0.
    AI meshes (Hunyuan, TRELLIS) come with soft, pre-lit textures: by default their materials are dropped so a
    proper shader can be applied (keep_materials=True keeps them)."""
    import bmesh
    before = set(bpy.data.objects)
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.glb', '.gltf'): bpy.ops.import_scene.gltf(filepath=path)
    elif ext == '.obj': bpy.ops.wm.obj_import(filepath=path)
    elif ext == '.fbx': bpy.ops.import_scene.fbx(filepath=path)
    else: raise ValueError('unsupported model type ' + ext)
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']
    for o in new:
        if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True)
    # apply transforms and join into one object
    me_all = []
    for o in meshes:
        o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix.Identity(4)
    if len(meshes) > 1:
        with bpy.context.temp_override(active_object=meshes[0], selected_editable_objects=meshes, selected_objects=meshes):
            bpy.ops.object.join()
    o = meshes[0]; o.name = name
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5 * max(o.dimensions))
    # drop loose islands smaller than 2% of the biggest (generator debris)
    islands, seen = [], set()
    for f in bm.faces:
        if f.index in seen: continue
        stack, isl = [f], []
        seen.add(f.index)
        while stack:
            g = stack.pop(); isl.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen: seen.add(h.index); stack.append(h)
        islands.append(isl)
    big = max(len(i) for i in islands)
    dead = [f for i in islands if len(i) < big * 0.02 for f in i]
    bmesh.ops.delete(bm, geom=dead, context='FACES')
    bm.to_mesh(o.data); bm.free()
    if not keep_materials: o.data.materials.clear()
    if faces and len(o.data.polygons) > faces:
        d = o.modifiers.new('decimate', 'DECIMATE'); d.ratio = faces / len(o.data.polygons)
        with bpy.context.temp_override(object=o, active_object=o):
            bpy.ops.object.modifier_apply(modifier=d.name)
    bpy.context.view_layer.update()
    dims = o.dimensions
    ref = dims.z if axis == 'z' else max(dims)
    o.scale = (size / ref,) * 3
    with bpy.context.temp_override(object=o, active_object=o, selected_editable_objects=[o], selected_objects=[o]):
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    lo, hi, c, r = bounds(o)
    o.data.transform(Matrix.Translation(-c)); o.location = (0, 0, 0)
    if smooth_shade: smooth(o)
    ground(o, 0.0)
    return o

# ---------------------------------------------------------------- materials
def principled(name, color='#808080', rough=0.5, metal=0.0, sss=0.0, sss_radius=(1, .5, .25), sss_scale=0.002,
               coat=0.0, coat_rough=0.05, transmission=0.0, ior=1.45, sheen=0.0, spec=0.5, alpha=1.0):
    """Principled BSDF with physically sane defaults. sss_scale is in metres: real food ~ 1-5 mm."""
    m = bpy.data.materials.new(name); nt = m.node_tree
    p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    def s(k, v):
        if k in p.inputs: p.inputs[k].default_value = v
    s('Base Color', lin(color)); s('Roughness', rough); s('Metallic', metal); s('IOR', ior)
    s('Subsurface Weight', sss); s('Subsurface Radius', sss_radius); s('Subsurface Scale', sss_scale)
    s('Coat Weight', coat); s('Coat Roughness', coat_rough); s('Transmission Weight', transmission)
    s('Sheen Weight', sheen); s('Specular IOR Level', spec); s('Alpha', alpha)
    return m

def bsdf(m):
    return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')

def node(m, kind, **inputs):
    n = m.node_tree.nodes.new(kind)
    for k, v in inputs.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n

def wire(m, a, b):
    m.node_tree.links.new(a, b)

def rough_breakup(m, lo=0.3, hi=0.55, scale=600.0):
    """Roughness that varies across the surface: the cheapest realism win (a flat roughness value reads as CG).
    scale is in 1/metres of object space: 600 = features about 1.5 mm."""
    tc = node(m, 'ShaderNodeTexCoord'); nz = node(m, 'ShaderNodeTexNoise', Scale=scale, Detail=8.0, Roughness=0.6)
    mr = node(m, 'ShaderNodeMapRange'); mr.inputs['To Min'].default_value = lo; mr.inputs['To Max'].default_value = hi
    wire(m, tc.outputs['Object'], nz.inputs['Vector']); wire(m, nz.outputs['Fac'], mr.inputs['Value'])
    wire(m, mr.outputs['Result'], bsdf(m).inputs['Roughness'])
    return m

def micro_bump(m, strength=0.15, scale=900.0, distance=0.0002, voronoi=False):
    """Fine surface relief in the shader (distance in metres). Big forms belong in geometry, not here."""
    tc = node(m, 'ShaderNodeTexCoord')
    tx = node(m, 'ShaderNodeTexVoronoi' if voronoi else 'ShaderNodeTexNoise', Scale=scale)
    if not voronoi: tx.inputs['Detail'].default_value = 10.0
    bp = node(m, 'ShaderNodeBump', Strength=strength, Distance=distance)
    wire(m, tc.outputs['Object'], tx.inputs['Vector'])
    wire(m, tx.outputs['Distance' if voronoi else 'Fac'], bp.inputs['Height'])
    wire(m, bp.outputs['Normal'], bsdf(m).inputs['Normal'])
    return bp

def assign(o, *mats):
    o.data.materials.clear()
    for m in mats: o.data.materials.append(m)
    return o

# ---------------------------------------------------------------- set
def sweep(color='#F4C542', size=None, rough=0.6, at=None, curve=0.25):
    """Seamless L-shaped cyclorama (floor bending up into a wall), lit by the scene, so the subject gets a real
    contact shadow and the wall gets a natural light falloff. size in metres (default: 40x the subject)."""
    size = size or 0.4
    import bmesh
    bm = bmesh.new(); depth = size; hgt = size; r = size * curve
    pts = [(-depth, 0.0), (0.0 - r, 0.0)]       # floor (y -depth..-r), quarter circle, wall up to hgt
    for i in range(1, 16):
        a = (i / 16) * math.pi / 2; pts.append((-r + r * math.sin(a), r - r * math.cos(a)))
    pts += [(0.0, r), (0.0, hgt)]
    half = size * 1.2
    rows = []
    for (y, z) in pts:
        rows.append((bm.verts.new((-half, y, z)), bm.verts.new((half, y, z))))
    for a, b in zip(rows, rows[1:]): bm.faces.new((a[0], a[1], b[1], b[0]))
    me = bpy.data.meshes.new('sweep'); bm.to_mesh(me); bm.free()
    o = mesh_obj('sweep', me)
    for p in o.data.polygons: p.use_smooth = True
    m = principled('sweep', color, rough=rough, spec=0.3); assign(o, m)
    if at: o.location = at
    return o

def table(color='#3A2A1E', size=0.3, rough=0.45, wood=True):
    """A dark wooden tabletop under the subject (food shots). Procedural grain, roughness varies."""
    bpy.ops.mesh.primitive_plane_add(size=size); o = bpy.context.object; o.name = 'table'
    m = principled('table', color, rough=rough, spec=0.4)
    if wood:
        tc = node(m, 'ShaderNodeTexCoord'); mp = node(m, 'ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (60, 6, 6)
        wv = node(m, 'ShaderNodeTexWave', Scale=1.5, Distortion=6.0, Detail=6.0)
        ramp = node(m, 'ShaderNodeValToRGB'); e = ramp.color_ramp.elements
        e[0].color = lin('#2A1C12'); e[1].color = lin(color)
        wire(m, tc.outputs['Object'], mp.inputs['Vector']); wire(m, mp.outputs['Vector'], wv.inputs['Vector'])
        wire(m, wv.outputs['Fac'], ramp.inputs['Fac']); wire(m, ramp.outputs['Color'], bsdf(m).inputs['Base Color'])
        rough_breakup(m, rough - 0.12, rough + 0.15, 300)
    assign(o, m); return o


def settle(objs, floor=None, drop=0.004, frames=90, seed=1, spin=True):
    """Drop objects with rigid-body physics and keep where they come to rest: real resting poses and real
    contact, which hand-placed rotations never get (a kernel balanced on its tip reads as CG at once).
    floor: a passive object (default: an invisible plane at z=0). drop: start height above their lowest point."""
    rnd = random.Random(seed)
    tmp = None
    if floor is None:
        bpy.ops.mesh.primitive_plane_add(size=10); tmp = floor = bpy.context.object
    with bpy.context.temp_override(scene=sc):
        if not sc.rigidbody_world: bpy.ops.rigidbody.world_add()
    rw = sc.rigidbody_world; rw.substeps_per_frame = 20; rw.solver_iterations = 20
    rw.point_cache.frame_start, rw.point_cache.frame_end = 1, frames
    def rb(o, kind):
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
            bpy.ops.rigidbody.object_add(type=kind)
        o.rigid_body.collision_shape = 'CONVEX_HULL' if kind == 'ACTIVE' else 'MESH'
        o.rigid_body.collision_margin = 0.00005; o.rigid_body.friction = 0.8; o.rigid_body.restitution = 0.05
        o.rigid_body.linear_damping = 0.3; o.rigid_body.angular_damping = 0.4
    rb(floor, 'PASSIVE')
    for i, o in enumerate(objs):
        if spin: o.rotation_euler = (rnd.uniform(0, 6.28), rnd.uniform(0, 6.28), rnd.uniform(0, 6.28))
        ground(o, drop * (1 + 0.4 * i % 3)); rb(o, 'ACTIVE')
    for f in range(1, frames + 1): sc.frame_set(f)
    mats = {o.name: o.matrix_world.copy() for o in objs}
    for o in objs + [floor]:
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
            bpy.ops.rigidbody.object_remove()
    sc.frame_set(1)
    for o in objs: o.matrix_world = mats[o.name]
    if tmp: bpy.data.objects.remove(tmp, do_unlink=True)
    for o in objs: ground(o, 0.0)      # Bullet is loose below ~1 cm (sinks a little): keep the pose, fix the contact
    return {o.name: [round(v, 5) for v in o.location] for o in objs}

def slate(color='#2B2622', size=0.3, rough=(0.55, 0.85), feature=0.003):
    """Dark matte stone/slate surface: reads real at macro (wood grain needs a real photo texture at this scale)."""
    bpy.ops.mesh.primitive_plane_add(size=size); o = bpy.context.object; o.name = 'slate'
    m = principled('slate', color, rough=0.7, spec=0.35)
    tc = node(m, 'ShaderNodeTexCoord')
    nz = node(m, 'ShaderNodeTexNoise', Scale=1 / feature / 4, Detail=12.0, Roughness=0.65)
    ramp = node(m, 'ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.35, lin('#1E1A17'); e[1].position, e[1].color = 0.7, lin(color)
    wire(m, tc.outputs['Object'], nz.inputs['Vector']); wire(m, nz.outputs['Fac'], ramp.inputs['Fac'])
    wire(m, ramp.outputs['Color'], bsdf(m).inputs['Base Color'])
    rough_breakup(m, rough[0], rough[1], 1 / feature / 2)
    micro_bump(m, strength=0.25, scale=1 / feature, distance=feature / 20)
    assign(o, m); return o

# ---------------------------------------------------------------- light
def area(name, loc, target, irradiance, size, color=(1, 1, 1), shape='DISK', size_y=None, spread=180):
    """Area light aimed at target. Brightness is given as irradiance AT THE TARGET in W/m^2 (with AgX: key 6-12,
    fill 1-3, rim 4-10), so a rig looks the same for a 7 mm kernel or a 2 m car: watts = E * pi * d^2."""
    t = target if isinstance(target, Vector) else Vector(target)
    dist = (Vector(loc) - t).length
    d = bpy.data.lights.new(name, 'AREA'); d.energy = irradiance * math.pi * dist * dist; d.color = color[:3]
    if size_y and shape == 'DISK': shape = 'ELLIPSE'      # strip lights
    d.shape = shape; d.size = size; d.size_y = size_y or size   # round softboxes: square highlights read as CG
    try: d.spread = math.radians(spread)
    except AttributeError: pass
    o = link(bpy.data.objects.new(name, d)); o.location = loc
    aim(o, target); return o

def aim(o, target):
    t = target if isinstance(target, Vector) else Vector(target)
    o.rotation_euler = (t - o.location).to_track_quat('-Z', 'Y').to_euler()

def kelvin(k):
    """Approximate RGB for a colour temperature (warm practicals 2700-3200, daylight 5600, shade 7500)."""
    k = k / 100
    r = 255 if k <= 66 else 329.7 * (k - 60) ** -0.1332
    g = 99.47 * math.log(k) - 161.1 if k <= 66 else 288.1 * (k - 60) ** -0.0755
    b = 255 if k >= 66 else (0 if k <= 19 else 138.5 * math.log(k - 10) - 305.0)
    c = [max(0, min(255, v)) / 255 for v in (r, g, b)]
    return tuple(v ** 2.2 for v in c)

def studio(kind='food', center=(0, 0, 0), scale=0.01, key_k=5200, rim_k=3600, intensity=1.0):
    """Light rigs placed and sized for a subject of `scale` metres (its height); brightness is irradiance at the subject.
    food: big soft key from back-left (backlight makes food glow), white fill card front-right, warm rim, top bounce.
    product: two tall strip lights left/right for clean edge reflections + soft top.
    drama: one hard-ish key from the side, deep shadows, cool rim."""
    c = Vector(center); s = scale / 0.01      # rigs are designed at 1 cm
    P = lambda e: e * intensity               # irradiance at the subject, W/m^2
    out = {}
    if kind == 'food':
        out['key'] = area('key', c + Vector((-0.06, 0.05, 0.07)) * s, c, P(9), 0.08 * s, kelvin(key_k))
        out['fill'] = area('fill', c + Vector((0.07, -0.06, 0.02)) * s, c, P(2), 0.10 * s, kelvin(6000))
        out['rim'] = area('rim', c + Vector((0.05, 0.07, 0.03)) * s, c, P(7), 0.03 * s, kelvin(rim_k), size_y=0.08 * s)
        out['top'] = area('top', c + Vector((0, 0, 0.12)) * s, c, P(2), 0.12 * s, kelvin(5600))
    elif kind == 'product':
        out['stripL'] = area('stripL', c + Vector((-0.07, -0.02, 0.03)) * s, c, P(5), 0.02 * s, kelvin(5600), size_y=0.12 * s)
        out['stripR'] = area('stripR', c + Vector((0.07, -0.02, 0.03)) * s, c, P(5), 0.02 * s, kelvin(5600), size_y=0.12 * s)
        out['top'] = area('top', c + Vector((0, 0.02, 0.12)) * s, c, P(3), 0.10 * s, kelvin(5600))
        out['rim'] = area('rim', c + Vector((0, 0.08, 0.04)) * s, c, P(5), 0.04 * s, kelvin(rim_k))
    elif kind == 'drama':
        out['key'] = area('key', c + Vector((-0.09, 0.0, 0.04)) * s, c, P(10), 0.025 * s, kelvin(key_k))
        out['rim'] = area('rim', c + Vector((0.05, 0.08, 0.04)) * s, c, P(7), 0.02 * s, kelvin(8000), size_y=0.06 * s)
        out['fill'] = area('fill', c + Vector((0.06, -0.08, 0.01)) * s, c, P(0.4), 0.12 * s, kelvin(6000))
    return out

# ---------------------------------------------------------------- camera
def camera(lens=100, target=(0, 0, 0), dist=0.06, height=0.01, side=0.0, fstop=None, sharp=None, sensor=36, place=(0.5, 0.42)):
    """Camera at real distance, aimed and focused on target. Vertical 9:16 frames on the width.
    sharp = how deep (metres) must stay crisp around the focus point, e.g. the subject's depth. The aperture is
    then computed so that zone blurs < 0.5% of the frame while the far background still melts. ALWAYS use sharp
    for macro: a real 100 mm at f/5.6 holding a 7 mm kernel has ~0.1 mm of depth of field, so a raw fstop blurs
    the whole subject. fstop (raw) is for normal-scale shots. Neither = no DOF.
    place = where the target sits in the frame (x, y from the top-left): (0.5, 0.62) = lower third, which leaves
    the upper frame for background bokeh and the video's headline. Done with lens shift, so perspective is kept."""
    t = Vector(target); loc = t + Vector((side, -dist, height)); S = (loc - t).length
    if sharp:
        field = sensor / lens * S                        # frame width at the focus distance (pinhole)
        A = 0.005 * field * S / (sharp / 2) * 1000       # aperture diameter, mm (edges of the zone blur ~0.5%)
        fstop = lens / A
        while fstop > 64 and lens > 10:                  # keep the same field of view, smaller virtual lens
            lens, sensor = lens / 2, sensor / 2; fstop = lens / A
    d = bpy.data.cameras.new('cam'); d.lens = lens; d.sensor_width = sensor; d.sensor_fit = 'HORIZONTAL'
    d.clip_start = max(0.0005, dist / 100); d.clip_end = dist * 200
    o = link(bpy.data.objects.new('cam', d)); sc.camera = o
    o.location = loc; aim(o, t)
    asp = H_ / W
    d.shift_x = -(place[0] - 0.5); d.shift_y = (place[1] - 0.5) * asp   # shift is in units of the frame width
    foc = link(bpy.data.objects.new('focus', None)); foc.location = t
    d.dof.use_dof = bool(fstop); d.dof.focus_object = foc
    if fstop: d.dof.aperture_fstop = fstop
    d.dof.aperture_blades = 7; d.dof.aperture_rotation = math.radians(12)
    o['focus'] = foc.name; o['target'] = list(t); o['fstop'] = fstop or 0
    return o

def ease(t, kind='inout'):
    if kind == 'out': return 1 - (1 - t) ** 3
    if kind == 'in': return t ** 3
    return t * t * (3 - 2 * t)

def _keys(o, path, vals, frames, interp='BEZIER'):
    for f, v in zip(frames, vals):
        setattr(o, path, v); o.keyframe_insert(path, frame=f)
    if o.animation_data and o.animation_data.action:
        try:
            for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
                for k in fc.keyframe_points: k.interpolation = interp
        except Exception: pass

def push_in(cam, amount=0.85, f0=1, f1=None):
    """Slow push toward the target (amount = end distance / start distance). The default Shorts camera move."""
    f1 = f1 or END; t = Vector(cam['target']); a = cam.location.copy(); b = t + (a - t) * amount
    _keys(cam, 'location', [a, b], [f0, f1])

def orbit(cam, degrees=40, f0=1, f1=None, rise=0.0):
    """Arc around the target (turntable feel without spinning the subject). 360 + linear = perfect loop."""
    f1 = f1 or END; t = Vector(cam['target']); v = cam.location - t
    n = max(2, int(abs(degrees) / 5)); fs = [round(f0 + (f1 - f0) * i / n) for i in range(n + 1)]
    for i, f in enumerate(fs):
        a = math.radians(degrees) * ease(i / n) if abs(degrees) < 360 else math.radians(degrees) * i / n
        x = v.x * math.cos(a) - v.y * math.sin(a); y = v.x * math.sin(a) + v.y * math.cos(a)
        cam.location = t + Vector((x, y, v.z + rise * ease(i / n))); aim(cam, t)
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)

def crane(cam, rise, f0=1, f1=None):
    """Low-to-high reveal; keeps aiming at the target."""
    f1 = f1 or END; t = Vector(cam['target']); a = cam.location.copy(); n = 8
    for i in range(n + 1):
        f = round(f0 + (f1 - f0) * i / n); cam.location = a + Vector((0, 0, rise * ease(i / n))); aim(cam, t)
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)

def dolly_zoom(cam, end_lens, f0=1, f1=None):
    """Vertigo: move in while widening (or out while tightening) so the subject keeps its size and the
    background stretches. Use once, for the moment of revelation."""
    f1 = f1 or END; t = Vector(cam['target']); a = cam.location.copy(); l0 = cam.data.lens
    for f, lens in ((f0, l0), (f1, end_lens)):
        cam.data.lens = lens; cam.data.keyframe_insert('lens', frame=f)
        cam.location = t + (a - t) * (lens / l0); cam.keyframe_insert('location', frame=f)

def rack_focus(cam, to_obj_or_point, f0, f1):
    """Move the focus point from where it is to another subject over f0..f1."""
    foc = bpy.data.objects[cam['focus']]; a = foc.location.copy()
    b = to_obj_or_point.location if hasattr(to_obj_or_point, 'location') else Vector(to_obj_or_point)
    _keys(foc, 'location', [a, b], [f0, f1])

def handheld(cam, amount=0.0004, f0=1, f1=None, seed=3):
    """Tiny smooth drift so a still shot breathes (amount in metres; ~3% of subject size)."""
    f1 = f1 or END; rnd = random.Random(seed); base = cam.location.copy()
    for f in range(f0, f1 + 1, 12):
        cam.delta_location = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1) * 0.5, rnd.uniform(-1, 1))) * amount
        cam.keyframe_insert('delta_location', frame=f)

# ---------------------------------------------------------------- finish
def grade(bloom=0.25, dispersion=0.006, threshold=0.9):
    """Compositor finish (5.x group-output API): soft bloom on highlights + a touch of lens dispersion.
    Grain and vignette are added later by the video engine, not here."""
    try:
        ng = bpy.data.node_groups.new('Grade', 'CompositorNodeTree'); sc.compositing_node_group = ng
        ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        rl = ng.nodes.new('CompositorNodeRLayers'); out = ng.nodes.new('NodeGroupOutput'); last = rl.outputs['Image']
        if bloom:
            g = ng.nodes.new('CompositorNodeGlare')
            for k, v in (('Type', 'Bloom'), ('Quality', 'High')):
                try: g.inputs[k].default_value = v
                except Exception: pass
            for k, v in (('Threshold', threshold), ('Strength', bloom), ('Size', 0.6)):
                if k in g.inputs: g.inputs[k].default_value = v
            ng.links.new(last, g.inputs['Image']); last = g.outputs['Image']
        if dispersion:
            ld = ng.nodes.new('CompositorNodeLensdist')
            if 'Dispersion' in ld.inputs: ld.inputs['Dispersion'].default_value = dispersion
            ng.links.new(last, ld.inputs['Image']); last = ld.outputs['Image']
        ng.links.new(last, out.inputs[0])
        return True
    except Exception as e:
        print('grade skipped:', e); return False

def render():
    """--stills 1,45,90 renders those frames as PNG for review; otherwise the whole range into --frames."""
    os.makedirs(FRAMES, exist_ok=True)
    if STILLS:
        for f in STILLS:
            sc.frame_set(f); sc.render.filepath = os.path.join(FRAMES, f'still_{f:04d}.png')
            bpy.ops.render.render(write_still=True)
    else:
        sc.render.filepath = os.path.join(FRAMES, '')
        bpy.ops.render.render(animation=True)
    if arg('save'): bpy.ops.wm.save_as_mainfile(filepath=arg('save'), copy=True)
