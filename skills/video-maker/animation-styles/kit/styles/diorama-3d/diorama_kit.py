"""Low-poly miniature diorama kit (Blender 5.3, EEVEE, headless).

A toy-like island or town on a little plinth: faceted low-poly forms, a bright warm palette, golden-hour sun,
soft ambient occlusion, a tilt-shift camera (real depth of field) and tiny animated details.
Everything is built from code and seeded, so the same call always gives the same frames.

Import from a scene script run with `blender -b -P`:
    import diorama_kit as D
    D.reset(frames, (1080, 1920)); D.world_gradient(); D.golden_sun(); ...
All animation is keyed per frame from Python functions of time t (seconds), so nothing depends on playback state.
"""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = {'sans': os.path.join(HERE, 'fonts', 'BricolageGrotesque-Variable.ttf'),
         'mono': os.path.join(HERE, 'fonts', 'SpaceMono-Bold.ttf')}
FPS = 30

# ---------------------------------------------------------------- palette
# Palette slots (sRGB hex). An account re-themes the whole style by swapping these values; nothing else hard-codes colour.
# The brand slots (sun, tang, cobalt, paper, ink) are the sample account's (replace them with yours); the rest are the "toy" scenery colours.
PALETTE = {
    # brand
    'sun': '#FFD23F', 'tang': '#FF6A13', 'cobalt': '#2340FF', 'paper': '#F5EFE3', 'ink': '#101114',
    # sky / world
    'sky_top': '#7FC4E4', 'sky_mid': '#CFE6E8', 'sky_low': '#FFD7AE', 'ambient': '#A9C8EA',
    'sun_light': '#FFB273', 'cloud': '#FFF6EC',
    # water
    'water': '#1FB5C4', 'water_side': '#34C3CB', 'water_side_dark': '#178DA3', 'foam': '#F4FFFC',
    'seabed_shallow': '#F2E2B4', 'seabed_mid': '#5FD3C6', 'seabed_deep': '#167F9C',
    # land
    'sand': '#F6DCA6', 'sand_dark': '#E8C383', 'grass': '#74C255', 'grass_dark': '#4FA046', 'leaf': '#3FA14A',
    'leaf_dark': '#2D8040', 'rock': '#ECE6DA', 'rock_dark': '#8F8578', 'rock_stain': '#D9975A', 'trunk': '#A2734A', 'trunk_dark': '#7C5434',
    'earth': '#C98654', 'earth_dark': '#91573A', 'thatch': '#D8A85A', 'wood': '#B97D4B', 'wood_dark': '#8A5A35',
    # plinth (the collectible base)
    'plinth': '#2F3B55', 'plinth_trim': '#F5EFE3',
    # people and props
    'skin': '#E4A87F', 'skin_dark': '#B97A55', 'hair': '#2A1E18', 'straw': '#EBCB7E',
    'road': '#4A4F5C', 'metal': '#C9CED6', 'screen': '#BFE3FF', 'bulb': '#FFE6A6', 'white': '#FFFFFF',
}


def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)


def col(c):
    if isinstance(c, str): return srgb(PALETTE.get(c, c))
    return tuple(c[:3])


def lerp(a, b, p): return a + (b - a) * p
def lerpc(a, b, p): return tuple(lerp(x, y, p) for x, y in zip(col(a), col(b)))
def smooth(e0, e1, x):
    p = min(1.0, max(0.0, (x - e0) / (e1 - e0))) if e1 != e0 else float(x >= e0)
    return p * p * (3 - 2 * p)
def frame_of(t): return 1 + round(t * FPS)


S = {'frames': 1}


# ---------------------------------------------------------------- scene and render
def reset(frames, res=(1080, 1920), samples=40, view='Standard', look='None', exposure=0.0):
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves,
                 bpy.data.images, bpy.data.textures, bpy.data.actions):
        for x in list(coll): coll.remove(x)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = res[0], res[1], 100
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, frames
    S['frames'] = frames
    e = sc.eevee
    e.taa_render_samples = samples
    e.use_shadows = True
    e.use_raytracing = True
    e.ray_tracing_method = 'SCREEN'
    e.use_fast_gi = True
    e.fast_gi_method = 'GLOBAL_ILLUMINATION'
    e.fast_gi_distance = 0.8
    e.use_bokeh_jittered = True       # sample the lens over the TAA samples: smooth, physically shaped tilt-shift blur
    e.bokeh_max_size = 200
    e.shadow_ray_count = 2
    e.shadow_step_count = 8
    sc.render.film_transparent = False
    try: sc.view_settings.view_transform = view
    except TypeError: sc.view_settings.view_transform = 'Standard'
    try: sc.view_settings.look = look
    except TypeError: pass
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 93
    w = bpy.data.worlds.get('World') or bpy.data.worlds.new('World'); sc.world = w
    return sc


def link(ob, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob


def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); e.location = loc; e.rotation_euler = rot; e.empty_display_size = 0.05
    return link(e, parent)


# ---------------------------------------------------------------- materials
_MATS = {}


def mat(color, rough=0.78, spec=0.25, emit=0.0, alpha=1.0, name=None):
    """Flat toy material. Cached per colour/settings so a scene stays light."""
    key = (str(color), rough, spec, emit, alpha)
    if key in _MATS and _MATS[key].name in bpy.data.materials: return _MATS[key]
    m = bpy.data.materials.new(name or f'M_{color}')
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    c = col(color)
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = spec
    if emit:
        b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha; m.surface_render_method = 'DITHERED'
    _MATS[key] = m
    return m


def mat_vcol(name='VCol', rough=0.85, spec=0.2):
    """Reads the per-face colour attribute 'Col' (terrain, rock, strata, striped canopies)."""
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'
    nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    return m


def mat_water(alpha=0.62):
    """Faceted see-through water: glossy facets catch the sun, the seabed colours show through (dithered alpha keeps depth for DOF)."""
    if 'Water' in bpy.data.materials: return bpy.data.materials['Water']
    m = bpy.data.materials.new('Water'); nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col('water'), 1)
    b.inputs['Roughness'].default_value = 0.12
    b.inputs['Specular IOR Level'].default_value = 0.6
    b.inputs['Alpha'].default_value = alpha
    m.surface_render_method = 'DITHERED'
    return m


# ---------------------------------------------------------------- mesh building
def mesh_obj(name, verts, faces, material=None, face_colors=None, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate(clean_customdata=False); me.update()
    for p in me.polygons: p.use_smooth = False            # faceted low-poly shading
    if face_colors is not None:
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        data = []
        for p in me.polygons:
            c = face_colors[p.index] if p.index < len(face_colors) else (1, 1, 1)
            for _ in p.loop_indices: data.extend((*c, 1.0))
        ca.data.foreach_set('color', data)
        material = material or mat_vcol()
    ob = bpy.data.objects.new(name, me)
    if material: me.materials.append(material)
    ob.location = loc; ob.rotation_euler = rot
    return link(ob, parent)


def loft(name, rings, material=None, closed=True, cap_bottom=True, cap_top=True, top_point=None, colors=None, **kw):
    """Quads between successive rings of equal length. colors(ring_index, seg_index) -> rgb, or None."""
    n = len(rings[0]); verts = [v for r in rings for v in r]; faces = []; fc = []
    segs = n if closed else n - 1
    for k in range(len(rings) - 1):
        for i in range(segs):
            j = (i + 1) % n
            faces.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
            if colors: fc.append(col(colors(k, i)))
    if closed and cap_bottom:
        faces.append(tuple(reversed(range(n)))); fc.append(col(colors(-1, 0)) if colors else None)
    if closed and cap_top:
        base = (len(rings) - 1) * n
        if top_point is not None:
            verts.append(top_point); c = len(verts) - 1
            for i in range(n):
                faces.append((base + i, base + (i + 1) % n, c)); fc.append(col(colors(len(rings) - 1, i)) if colors else None)
        else:
            faces.append(tuple(range(base, base + n))); fc.append(col(colors(len(rings) - 1, 0)) if colors else None)
    return mesh_obj(name, verts, faces, material, fc if colors else None, **kw)


def ring(r, z, seg, rng=None, jit=0.0, a0=0.0, cx=0.0, cy=0.0, sx=1.0, sy=1.0):
    out = []
    for i in range(seg):
        a = a0 + 2 * math.pi * i / seg
        rr = r * (1 + (rng.uniform(-jit, jit) if rng else 0))
        out.append((cx + rr * math.cos(a) * sx, cy + rr * math.sin(a) * sy, z))
    return out


def cyl(name, r, h, seg=8, loc=(0, 0, 0), material=None, r_top=None, z0=0.0, **kw):
    r_top = r if r_top is None else r_top
    return loft(name, [ring(r, z0, seg), ring(r_top, z0 + h, seg)], material, loc=loc, **kw)


def box(name, sx, sy, sz, loc=(0, 0, 0), material=None, z_base=True, **kw):
    x, y = sx / 2, sy / 2; z0 = 0 if z_base else -sz / 2; z1 = z0 + sz
    v = [(-x, -y, z0), (x, -y, z0), (x, y, z0), (-x, y, z0), (-x, -y, z1), (x, -y, z1), (x, y, z1), (-x, y, z1)]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return mesh_obj(name, v, f, material, loc=loc, **kw)


def blob(name, r=0.1, loc=(0, 0, 0), material=None, seed=0, jit=0.18, subdiv=1, scale=(1, 1, 1), **kw):
    """Low-poly icosphere with seeded jitter: foliage tufts, rocks, cloud puffs, heads."""
    rng = random.Random(seed)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=r)
    for v in bm.verts:
        v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) * (1 + rng.uniform(-jit, jit))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = False
    if material: me.materials.append(material)
    ob = bpy.data.objects.new(name, me); ob.location = loc
    return link(ob, kw.get('parent'))


# ---------------------------------------------------------------- animation (per-frame keys from functions of t)
def _fcurves(ob):
    ad = ob.animation_data
    if not ad or not ad.action: return []
    try:
        from bpy_extras import anim_utils
        cb = anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot)
        return list(cb.fcurves) if cb else []
    except Exception:
        return list(getattr(ad.action, 'fcurves', []))


def animate(idb, path, fn, step=1):
    """Key idb.<path> on every frame (or every `step` frames) with fn(t). Linear interpolation, so the curve is exactly fn."""
    n = S['frames']
    frs = list(range(1, n + 1, step))
    if frs[-1] != n: frs.append(n)
    for fr in frs:
        setattr(idb, path, fn((fr - 1) / FPS))
        idb.keyframe_insert(path, frame=fr)
    owner = idb.id_data
    for fc in _fcurves(owner):
        if fc.data_path.endswith(path):
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'


def ease(p, k=0.55):
    """Mostly eased, but never fully stopped at the start: the camera is already moving at frame 1."""
    p = min(1.0, max(0.0, p)); s = p * p * (3 - 2 * p)
    return lerp(p, s, k)


def back_out(p, k=1.9):
    """Overshoot then settle (the price-tag pop)."""
    p = min(1.0, max(0.0, p)); q = p - 1
    return 1 + (k + 1) * q ** 3 + k * q ** 2


def pop_in(ob, t0, dur=0.38, wobble=0.12):
    """Scale from nothing with an overshoot at t0, then a small damped wobble around Z."""
    base_rot = tuple(ob.rotation_euler)
    animate(ob, 'scale', lambda t: (max(1e-4, back_out((t - t0) / dur)),) * 3 if t >= t0 else (1e-4,) * 3)
    def rot(t):
        dt = max(0.0, t - t0)
        return (base_rot[0], base_rot[1] + wobble * math.sin(dt * 13) * math.exp(-dt * 4.5) * (t >= t0), base_rot[2])
    animate(ob, 'rotation_euler', rot)


# ---------------------------------------------------------------- world, light, camera
def world_gradient(top='sky_top', mid='sky_mid', low='sky_low', ambient='ambient', strength=0.75, z_top=-0.05, z_low=-0.75):
    """Camera rays see a vertical sky gradient (by ray direction Z, so it stays put while the camera orbits);
    everything else is lit by one soft ambient colour (cool fill against the warm sun)."""
    w = bpy.context.scene.world; nt = w.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_WORLD': nt.nodes.remove(n)
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = z_low; mr.inputs['From Max'].default_value = z_top
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); cr = ramp.color_ramp
    cr.elements[0].position = 0.0; cr.elements[0].color = (*col(low), 1)
    cr.elements[1].position = 1.0; cr.elements[1].color = (*col(top), 1)
    e = cr.elements.new(0.5); e.color = (*col(mid), 1)
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    bg_cam = nt.nodes.new('ShaderNodeBackground'); nt.links.new(ramp.outputs['Color'], bg_cam.inputs['Color']); bg_cam.inputs['Strength'].default_value = 1.0
    bg_amb = nt.nodes.new('ShaderNodeBackground'); bg_amb.inputs['Color'].default_value = (*col(ambient), 1); bg_amb.inputs['Strength'].default_value = strength
    lp = nt.nodes.new('ShaderNodeLightPath'); mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
    nt.links.new(bg_amb.outputs[0], mix.inputs[1]); nt.links.new(bg_cam.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])


def golden_sun(azimuth=-125, elevation=24, strength=4.2, angle=4.0, color='sun_light'):
    """Low warm sun. azimuth in degrees around Z (0 = light travels toward +X), elevation above the horizon."""
    ld = bpy.data.lights.new('Sun', 'SUN'); ld.energy = strength; ld.color = col(color); ld.angle = math.radians(angle)
    ld.use_shadow_jitter = True
    ob = link(bpy.data.objects.new('Sun', ld))
    ob.rotation_euler = Euler((math.radians(90 - elevation), 0, math.radians(azimuth + 90)), 'XYZ')
    return ob


def rim_light(loc=(2.5, 3.0, 2.5), energy=250, color='sun_light', size=3.0):
    ld = bpy.data.lights.new('Rim', 'AREA'); ld.energy = energy; ld.color = col(color); ld.size = size
    ob = link(bpy.data.objects.new('Rim', ld)); ob.location = loc
    tr = ob.constraints.new('TRACK_TO'); tr.target = empty('RimAim', (0, 0, 0.3)); tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
    return ob


def tilt_shift_camera(lens=58, fstop=1.6, target=(0, 0, 0.1), focus=None, shift_y=0.1):
    """The miniature look comes from a real shallow depth of field on a small set: focus mid-set, f/1.2-2.4.
    Returns (camera, pivot, target). The camera sits on a boom under `pivot` (orbit = rotate pivot around Z)."""
    cd = bpy.data.cameras.new('Cam'); cd.lens = lens; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36
    cd.clip_start, cd.clip_end = 0.1, 100; cd.shift_y = shift_y
    pivot = empty('CamPivot', target)
    tgt = empty('CamTarget', target)
    cam = link(bpy.data.objects.new('Cam', cd), pivot)
    bpy.context.scene.camera = cam
    con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
    cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; cd.dof.aperture_blades = 7
    fo = empty('CamFocus', focus if focus else target); cd.dof.focus_object = fo
    return cam, pivot, tgt


def boom(dist, elev):
    e = math.radians(elev); return (0.0, -dist * math.cos(e), dist * math.sin(e))


def camera_move(cam, pivot, preset='orbit', dur=4.0, dist=8.0, elev=30.0, az0=-12.0, az1=6.0,
                dist0=None, dist1=None, elev0=None, elev1=None, k=0.55):
    """One slow move over the whole shot.
    orbit: azimuth az0 -> az1 at fixed dist/elev.  push: dist0 -> dist1 (az0 -> az1 optional drift).
    pedestal: elev0 -> elev1 (camera rises or sinks around the set), small azimuth drift az0 -> az1."""
    p = lambda t: ease(t / dur, k)
    if preset == 'orbit':
        cam.location = boom(dist, elev)
        animate(pivot, 'rotation_euler', lambda t: (0, 0, math.radians(lerp(az0, az1, p(t)))))
    elif preset == 'push':
        d0, d1 = dist0 or dist * 1.12, dist1 or dist * 0.9
        animate(cam, 'location', lambda t: boom(lerp(d0, d1, p(t)), elev))
        animate(pivot, 'rotation_euler', lambda t: (0, 0, math.radians(lerp(az0, az1, p(t)))))
    elif preset == 'pedestal':
        e0, e1 = elev0 if elev0 is not None else elev - 6, elev1 if elev1 is not None else elev + 6
        animate(cam, 'location', lambda t: boom(dist, lerp(e0, e1, p(t))))
        animate(pivot, 'rotation_euler', lambda t: (0, 0, math.radians(lerp(az0, az1, p(t)))))
    else:
        raise ValueError('camera preset ' + preset)


def tilt_shift_post(focus_lo=0.30, focus_hi=0.72, soft=0.2, max_px=26):
    """The tilt-shift band, on top of the real lens blur: a compositor pass that blurs the top and bottom of the frame
    more and more with distance from a sharp horizontal band (screen y, 0 = bottom, 1 = top). Two Gaussian levels are
    mixed by the band mask so the falloff is smooth. max_px is at 1080 wide and scales with the render size."""
    sc = bpy.context.scene; k = sc.render.resolution_x / 1080
    ng = bpy.data.node_groups.new('TiltShift', 'CompositorNodeTree'); sc.compositing_node_group = ng
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    N = ng.nodes.new; L = ng.links.new
    rl = N('CompositorNodeRLayers'); out = N('NodeGroupOutput')
    ic = N('CompositorNodeImageCoordinates'); L(rl.outputs['Image'], ic.inputs['Image'])
    sep = N('ShaderNodeSeparateXYZ'); L(ic.outputs['Normalized'], sep.inputs['Vector'])
    top = N('ShaderNodeMapRange'); top.inputs['From Min'].default_value = focus_hi; top.inputs['From Max'].default_value = min(1.0, focus_hi + soft)
    bot = N('ShaderNodeMapRange'); bot.inputs['From Min'].default_value = focus_lo; bot.inputs['From Max'].default_value = max(0.0, focus_lo - soft)
    L(sep.outputs['Y'], top.inputs['Value']); L(sep.outputs['Y'], bot.inputs['Value'])
    mx = N('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L(top.outputs['Result'], mx.inputs[0]); L(bot.outputs['Result'], mx.inputs[1])
    def blur(px):
        b = N('CompositorNodeBlur'); b.inputs['Size'].default_value = (px * k, px * k, 0) if len(b.inputs['Size'].default_value) == 3 else (px * k, px * k)
        L(rl.outputs['Image'], b.inputs['Image']); return b
    b1, b2 = blur(max_px * 0.4), blur(max_px)
    f1 = N('ShaderNodeMath'); f1.operation = 'MULTIPLY'; f1.use_clamp = True; f1.inputs[1].default_value = 2.0; L(mx.outputs[0], f1.inputs[0])
    f2 = N('ShaderNodeMath'); f2.operation = 'MULTIPLY_ADD'; f2.use_clamp = True; f2.inputs[1].default_value = 2.0; f2.inputs[2].default_value = -1.0
    L(mx.outputs[0], f2.inputs[0])
    def mix(fac, a, b):
        m = N('ShaderNodeMix'); m.data_type = 'RGBA'; L(fac, m.inputs['Factor']); L(a, m.inputs[6]); L(b, m.inputs[7]); return m
    m1 = mix(f1.outputs[0], rl.outputs['Image'], b1.outputs['Image'])
    m2 = mix(f2.outputs[0], m1.outputs[2], b2.outputs['Image'])
    L(m2.outputs[2], out.inputs[0])
    return ng


# ---------------------------------------------------------------- diorama base: plinth, terrain, water
def plinth(radius=1.42, height=0.32, seg=14, top=-0.62, square=False, trim=True):
    """The collectible base under the diorama: a faceted slate puck (or a square block) with a paper trim line."""
    z0 = top - height
    if square:
        b = box('Plinth', radius * 2, radius * 2, height, (0, 0, z0), mat('plinth', 0.55, 0.35))
        if trim: box('PlinthTrim', radius * 2 + 0.02, radius * 2 + 0.02, 0.025, (0, 0, top - 0.06), mat('plinth_trim', 0.6))
        return b
    b = loft('Plinth', [ring(radius * 1.04, z0, seg), ring(radius, top, seg)], mat('plinth', 0.55, 0.35))
    if trim: loft('PlinthTrim', [ring(radius + 0.012, top - 0.075, seg), ring(radius + 0.012, top - 0.05, seg)], mat('plinth_trim', 0.6))
    return b


def terrain(name, radius, hfun, cfun, rings=22, seg=64, seed=1, jit=0.35, square=False):
    """Heightfield over a disc (or square) of `radius`: hfun(x, y) -> z, cfun(x, y, z) -> colour name or rgb.
    Vertices are jittered in XY (seeded) so the facets look hand-cut, then triangulated and flat shaded."""
    rng = random.Random(seed)
    verts, faces, fc = [(0.0, 0.0, hfun(0.0, 0.0))], [], []
    def pt(k, i):
        rr = radius * k / rings; a = 2 * math.pi * i / seg
        if 0 < k < rings:
            rr += rng.uniform(-jit, jit) * radius / rings; a += rng.uniform(-jit, jit) * 2 * math.pi / seg
        x, y = rr * math.cos(a), rr * math.sin(a)
        if square:   # map the disc to a square (rim becomes the square edge)
            m = max(abs(math.cos(a)), abs(math.sin(a))); x, y = x / m, y / m
        return (x, y, hfun(x, y))
    idx = {}
    for k in range(1, rings + 1):
        for i in range(seg):
            idx[(k, i)] = len(verts); verts.append(pt(k, i))
    def add(tri):
        faces.append(tri)
        cx = sum(verts[v][0] for v in tri) / 3; cy = sum(verts[v][1] for v in tri) / 3; cz = sum(verts[v][2] for v in tri) / 3
        fc.append(col(cfun(cx, cy, cz)))
    for i in range(seg): add((0, idx[(1, i)], idx[(1, (i + 1) % seg)]))
    for k in range(1, rings):
        for i in range(seg):
            j = (i + 1) % seg
            a, b, c, d = idx[(k, i)], idx[(k, j)], idx[(k + 1, j)], idx[(k + 1, i)]
            if (i + k) % 2: add((a, b, c)); add((a, c, d))
            else: add((a, b, d)); add((b, c, d))
    ob = mesh_obj(name, verts, faces, None, fc)
    rim = [verts[idx[(rings, i)]] for i in range(seg)]
    return ob, rim


def strata_wall(name, rim, base=-0.62, water_level=0.0, bands=(('earth_dark', 0.0), ('earth', 0.42), ('sand_dark', 0.8)),
                water=('water_side_dark', 'water_side')):
    """The cut side of the diorama: soil bands from `base` up to the terrain edge, and a teal water section
    above the edge wherever the seabed is below the water line (the classic cross-section look)."""
    n = len(rim); verts, faces, fc = [], [], []
    for (x, y, z) in rim:
        top = max(z, water_level)
        verts += [(x, y, base), (x, y, base + (z - base) * 0.42), (x, y, z), (x, y, top)]
    for i in range(n):
        j = (i + 1) % n
        for b in range(3):
            q = (i * 4 + b, j * 4 + b, j * 4 + b + 1, i * 4 + b + 1)
            if b == 2:
                if verts[q[3]][2] - verts[q[0]][2] < 1e-4 and verts[q[2]][2] - verts[q[1]][2] < 1e-4: continue
                faces.append(q); fc.append(col(water[1]))
            else:
                faces.append(q); fc.append(col(bands[0][0] if b == 0 else bands[1][0]))
    # bottom cap
    faces.append(tuple(reversed([i * 4 for i in range(n)]))); fc.append(col(bands[0][0]))
    ob = mesh_obj(name, verts, faces, None, fc)
    return ob


def water(name, radius, level=0.0, rings=16, seg=56, seed=3, amp=0.022, drift=(0.35, 0.18), square=False):
    """Faceted water: a jittered triangle disc with two Displace modifiers driven by moving empties (gentle, seeded,
    never repeating inside a shot). The rim is pinned so it meets the strata wall."""
    rng = random.Random(seed)
    verts, faces, wts = [(0, 0, level)], [], [1.0]
    idx = {}
    for k in range(1, rings + 1):
        for i in range(seg):
            rr = radius * k / rings; a = 2 * math.pi * i / seg
            if k < rings:
                rr += rng.uniform(-.3, .3) * radius / rings; a += rng.uniform(-.3, .3) * 2 * math.pi / seg
            x, y = rr * math.cos(a), rr * math.sin(a)
            if square:
                m = max(abs(math.cos(a)), abs(math.sin(a))); x, y = x / m, y / m
            idx[(k, i)] = len(verts); verts.append((x, y, level)); wts.append(1 - smooth(0.82, 1.0, k / rings))
    for i in range(seg): faces.append((0, idx[(1, i)], idx[(1, (i + 1) % seg)]))
    for k in range(1, rings):
        for i in range(seg):
            j = (i + 1) % seg; a, b, c, d = idx[(k, i)], idx[(k, j)], idx[(k + 1, j)], idx[(k + 1, i)]
            faces += [(a, b, c), (a, c, d)] if (i + k) % 2 else [(a, b, d), (b, c, d)]
    ob = mesh_obj(name, verts, faces, mat_water())
    vg = ob.vertex_groups.new(name='waves')
    for i, w in enumerate(wts): vg.add([i], w, 'REPLACE')
    for n, (sc, dx, dy, a) in enumerate(((0.32, drift[0], drift[1], amp), (0.18, -drift[1], drift[0] * 0.8, amp * 0.6))):
        tex = bpy.data.textures.new(f'{name}_noise{n}', 'CLOUDS'); tex.noise_scale = sc; tex.noise_basis = 'ORIGINAL_PERLIN'
        e = empty(f'{name}_flow{n}', (rng.uniform(-3, 3), rng.uniform(-3, 3), 0))
        x0, y0 = e.location.x, e.location.y
        animate(e, 'location', lambda t, x0=x0, y0=y0, dx=dx, dy=dy: (x0 + dx * t, y0 + dy * t, 0.0), step=2)
        m = ob.modifiers.new(f'wave{n}', 'DISPLACE'); m.texture = tex; m.texture_coords = 'OBJECT'; m.texture_coords_object = e
        m.strength = a * 2; m.mid_level = 0.5; m.direction = 'Z'; m.vertex_group = 'waves'
    return ob


# ---------------------------------------------------------------- scenery
def karst(name, loc, h=1.2, r=0.26, seed=0, seg=9, tufts=6):
    """Limestone tower (Krabi/Ha Long): sheer near-vertical sides with a slight bulge, an undercut notch at the base,
    vertical orange and grey streaks (per facet column), a rounded green cap and green tufts on the ledges."""
    rng = random.Random(seed)
    levels = 10; rings = []; prof = []
    sy = rng.uniform(0.75, 1.0); a0 = rng.uniform(0, 1)
    for k in range(levels + 1):
        u = k / levels
        rr = r * (1 + 0.14 * math.sin(u * math.pi * 1.3 + 0.4) - 0.35 * smooth(0.72, 1.0, u)) * (1 + rng.uniform(-0.06, 0.06))
        if k == 0: rr *= 0.8    # undercut notch where the sea eats the rock
        prof.append(rr)
        rings.append(ring(rr, -0.25 + (h + 0.25) * u, seg, rng, 0.12, a0=a0 + rng.uniform(-.08, .08), sy=sy,
                          cx=0.04 * r * math.sin(u * 3 + seed), cy=0.0))
    top = (rng.uniform(-.03, .03), rng.uniform(-.03, .03), h + 0.04)
    streak = [rng.choice(('rock', 'rock', 'rock_stain', 'rock_dark', 'rock', 'rock_stain')) for _ in range(seg)]
    def c(k, i):
        if k in (0, -1): return col('rock_dark')
        if k >= levels - 1: return col('leaf') if (i + k) % 2 else col('grass_dark')
        base = streak[i]
        return lerpc(base, 'rock', 0.5) if rng.random() < 0.35 else col(base)
    ob = loft(name, rings, None, top_point=top, colors=c, loc=loc)
    blob(f'{name}_cap', prof[-2] * 1.2, (0, 0, h - 0.04), mat('leaf', 0.9), seed=seed * 31, jit=0.22, scale=(1, sy, 0.55), parent=ob)
    for t in range(1, tufts):
        k = rng.randint(4, levels - 2); a = rng.uniform(-math.pi, 0) if t % 2 else rng.uniform(0, 2 * math.pi)
        rr = prof[k] * 0.96
        p, sz = (rr * math.cos(a), rr * math.sin(a) * sy, -0.25 + (h + 0.25) * k / levels), r * rng.uniform(0.22, 0.34)
        blob(f'{name}_tuft{t}', sz, p, mat('leaf' if t % 2 else 'grass_dark', 0.9), seed=seed * 31 + t, jit=0.25,
             scale=(1, 1, 0.55), parent=ob)
    return ob


def bushes(name, hfun, ok, n=30, radius=1.1, seed=0, size=(0.05, 0.11), colors=('grass_dark', 'leaf', 'leaf_dark', 'grass')):
    """Scatter low-poly shrubs (seeded) wherever ok(x, y, z) is true: the jungle around cliffs and behind beaches."""
    rng = random.Random(seed); placed = 0; tries = 0; root = empty(name)
    while placed < n and tries < n * 40:
        tries += 1
        a = rng.uniform(0, 2 * math.pi); r = radius * math.sqrt(rng.random()); x, y = r * math.cos(a), r * math.sin(a); z = hfun(x, y)
        if not ok(x, y, z): continue
        s = rng.uniform(*size)
        blob(f'{name}{placed}', s, (x, y, z + s * 0.25), mat(colors[placed % len(colors)], 0.9), seed=seed * 101 + placed, jit=0.22,
             scale=(1, 1, rng.uniform(0.6, 0.95)), parent=root)
        placed += 1
    return root


def palm(name, loc, h=0.42, lean=(0.18, 0.0), seed=0, fronds=7, sway=1.0, phase=0.0):
    """Curved segmented trunk + arched low-poly fronds. Sways from the base (whole palm) and the crown (extra)."""
    rng = random.Random(seed)
    root = empty(name, loc)
    n = 6; pts = []
    for k in range(n + 1):
        u = k / n; pts.append(Vector((lean[0] * u ** 1.6, lean[1] * u ** 1.6, h * u)))
    rings = [ring(0.018 * (1.25 - 0.45 * k / n), 0, 6, a0=k * 0.5) for k in range(n + 1)]
    rings = [[(x + p.x, y + p.y, z + p.z) for (x, y, z) in rg] for rg, p in zip(rings, pts)]
    loft(name + '_trunk', rings, None, colors=lambda k, i: 'trunk' if k % 2 else 'trunk_dark', parent=root)
    crown = empty(name + '_crown', tuple(pts[-1]), root)
    for c in range(3):
        blob(f'{name}_coco{c}', 0.012, (0.012 * math.cos(c * 2.1), 0.012 * math.sin(c * 2.1), -0.012), mat('trunk_dark', .7), seed=c, parent=crown)
    for f in range(fronds):
        a = 2 * math.pi * f / fronds + rng.uniform(-.2, .2); L = h * rng.uniform(0.5, 0.62); droop = rng.uniform(0.7, 1.0)
        verts, faces = [], []; segs = 5
        for s in range(segs + 1):
            u = s / segs; d = L * u; z = 0.05 * h * math.sin(u * 2.2) - droop * 0.55 * L * u ** 2
            w = 0.07 * h * math.sin(math.pi * min(1, u * 1.15 + 0.05)) + 0.004
            cx, cy = d * math.cos(a), d * math.sin(a); nx, ny = -math.sin(a), math.cos(a)
            verts += [(cx + nx * w, cy + ny * w, z - w * 0.35), (cx, cy, z + 0.004), (cx - nx * w, cy - ny * w, z - w * 0.35)]
        for s in range(segs):
            b = s * 3; faces += [(b, b + 3, b + 4, b + 1), (b + 1, b + 4, b + 5, b + 2)]
        mesh_obj(f'{name}_frond{f}', verts, faces, mat('leaf' if f % 2 else 'leaf_dark', 0.8), parent=crown)
    animate(root, 'rotation_euler', lambda t: (0.035 * sway * math.sin(1.7 * t + phase), 0.03 * sway * math.sin(1.3 * t + phase + 1), 0), step=2)
    animate(crown, 'rotation_euler', lambda t: (0.07 * sway * math.sin(2.3 * t + phase + .5), 0.06 * sway * math.sin(1.9 * t + phase), 0.05 * sway * math.sin(1.1 * t + phase)), step=2)
    return root


def cloud(name, loc, s=0.35, seed=0, drift=0.05):
    rng = random.Random(seed); root = empty(name, loc)
    for i in range(5):
        blob(f'{name}_{i}', s * rng.uniform(0.45, 0.75), (s * (i - 2) * 0.55, rng.uniform(-.1, .1) * s, rng.uniform(0, .25) * s * (2 - abs(i - 2))),
             mat('cloud', 0.95, 0.0, emit=0.35), seed=seed * 7 + i, jit=0.15, scale=(1, 0.8, 0.7), parent=root)
    x0 = loc[0]
    animate(root, 'location', lambda t: (x0 + drift * t, loc[1], loc[2]), step=4)
    return root


def hut(name, loc, w=0.32, d=0.28, h=0.18, rot=0.0, stilts=0.06, wall='paper', roof='thatch'):
    """Beach bungalow / bar hut: stilts, walls, a door, a jittered thatch pyramid roof."""
    root = empty(name, loc, rot=(0, 0, rot))
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f'{name}_stilt{sx}{sy}', 0.018, 0.018, stilts + 0.01, (sx * (w / 2 - .02), sy * (d / 2 - .02), -0.01), mat('wood_dark'), parent=root)
    box(f'{name}_floor', w + 0.04, d + 0.04, 0.02, (0, 0, stilts), mat('wood'), parent=root)
    box(f'{name}_walls', w, d, h, (0, 0, stilts + 0.02), mat(wall, 0.85), parent=root)
    box(f'{name}_door', 0.07, 0.01, 0.12, (0.05, -d / 2 - 0.004, stilts + 0.02), mat('wood_dark'), parent=root)
    box(f'{name}_win', 0.06, 0.01, 0.05, (-0.08, -d / 2 - 0.004, stilts + 0.09), mat('sky_top', 0.3), parent=root)
    rng = random.Random(len(name))
    r0 = [(x * (w * 0.8), y * (d * 0.8), stilts + 0.02 + h - 0.01) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    loft(f'{name}_roof', [r0], mat(roof, 0.95), closed=True, cap_bottom=True, cap_top=True,
         top_point=(0, 0, stilts + h + 0.02 + h * 0.85), parent=root)
    return root


def lounger(name, loc, rot=0.0, color='tang'):
    root = empty(name, loc, rot=(0, 0, rot))
    box(name + '_base', 0.06, 0.16, 0.015, (0, 0, 0.01), mat('white', .7), parent=root)
    back = box(name + '_back', 0.06, 0.05, 0.012, (0, 0.075, 0.02), mat(color, .7), parent=root); back.rotation_euler = (0.9, 0, 0)
    box(name + '_pad', 0.055, 0.11, 0.008, (0, -0.02, 0.025), mat(color, .7), parent=root)
    return root


def umbrella(name, loc, r=0.13, h=0.2, colors=('tang', 'paper'), seg=8, sway=1.0, phase=0.0):
    """Striped low-poly parasol; the canopy sways on the pole top."""
    root = empty(name, loc)
    cyl(name + '_pole', 0.005, h, 5, material=mat('white', .5), parent=root)
    can = empty(name + '_top', (0, 0, h), root)
    loft(name + '_canopy', [ring(r, -0.035, seg)], None, cap_bottom=False, top_point=(0, 0, 0.02),
         colors=lambda k, i: colors[i % 2], parent=can)
    animate(can, 'rotation_euler', lambda t: (0.06 * sway * math.sin(2.1 * t + phase), 0.05 * sway * math.sin(1.6 * t + phase + 1), 0), step=2)
    return root


def flag(name, loc, h=0.3, color='tang', w=0.12, fh=0.075):
    """Pole and a fluttering flag (Wave modifier, pinned at the pole)."""
    root = empty(name, loc)
    cyl(name + '_pole', 0.006, h, 6, material=mat('white', .5), parent=root)
    nx, nz = 8, 3; verts, faces = [], []
    for i in range(nx + 1):
        for k in range(nz + 1): verts.append((w * i / nx, 0, h - fh + fh * k / nz))
    for i in range(nx):
        for k in range(nz):
            a = i * (nz + 1) + k; faces.append((a, a + nz + 1, a + nz + 2, a + 1))
    ob = mesh_obj(name + '_cloth', verts, faces, mat(color, .8), parent=root)
    vg = ob.vertex_groups.new(name='pin')
    for i in range(nx + 1):
        for k in range(nz + 1): vg.add([i * (nz + 1) + k], (i / nx) ** 1.2, 'REPLACE')
    m = ob.modifiers.new('flutter', 'WAVE'); m.use_x = True; m.use_y = False; m.use_normal = False
    m.height = 0.012; m.width = 0.06; m.narrowness = 1.0; m.speed = -0.006 * 30 / FPS; m.vertex_group = 'pin'
    m.start_position_x = 0; m.time_offset = -200
    return root


def string_lights(name, a, b, n=9, sag=0.05, color='bulb'):
    """A sagging cable with small glowing bulbs between two points."""
    a, b = Vector(a), Vector(b); pts = []
    for i in range(n + 1):
        u = i / n; p = a.lerp(b, u); p.z -= sag * 4 * u * (1 - u); pts.append(p)
    root = empty(name, (0, 0, 0))
    for i in range(n):
        p, q = pts[i], pts[i + 1]; d = q - p
        seg = cyl(f'{name}_w{i}', 0.0018, d.length, 4, material=mat('ink'), parent=root)
        seg.location = p; seg.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        if 0 < i: blob(f'{name}_b{i}', 0.009, tuple(p - Vector((0, 0, 0.008))), mat(color, .4, emit=6.0), seed=i, subdiv=1, jit=0.05, parent=root)
    return root


# ---------------------------------------------------------------- people and vehicles
def person(name, loc=(0, 0, 0), h=0.14, shirt='tang', shorts='cobalt', skin='skin', hat=None, heading=0.0, hair='hair'):
    """Simple stylised figure (about h tall): hexagonal limbs on pivots so they can swing.
    Returns a dict of parts: root, body, hipL, hipR, armL, armR, head."""
    s = h
    root = empty(name, loc, rot=(0, 0, heading))
    body = empty(name + '_body', (0, 0, 0), root)
    P = {'root': root, 'body': body}
    for side, sx in (('L', -1), ('R', 1)):
        hip = empty(f'{name}_hip{side}', (sx * 0.055 * s, 0, 0.45 * s), body)
        cyl(f'{name}_leg{side}', 0.03 * s * 1.25, 0.45 * s, 6, material=mat(skin, .7), z0=-0.45 * s, r_top=0.035 * s * 1.3, parent=hip)
        cyl(f'{name}_short{side}', 0.05 * s, 0.14 * s, 6, material=mat(shorts, .8), z0=-0.12 * s, parent=hip)
        P['hip' + side] = hip
    cyl(name + '_torso', 0.11 * s, 0.32 * s, 7, material=mat(shirt, .8), z0=0.42 * s, r_top=0.12 * s, parent=body)
    for side, sx in (('L', -1), ('R', 1)):
        sh = empty(f'{name}_arm{side}', (sx * 0.145 * s, 0, 0.72 * s), body)
        cyl(f'{name}_sleeve{side}', 0.04 * s, 0.1 * s, 6, material=mat(shirt, .8), z0=-0.1 * s, parent=sh)
        cyl(f'{name}_armlimb{side}', 0.026 * s, 0.3 * s, 6, material=mat(skin, .7), z0=-0.33 * s, parent=sh)
        P['arm' + side] = sh
    head = empty(name + '_headp', (0, 0, 0.76 * s), body)
    cyl(name + '_neck', 0.03 * s, 0.05 * s, 6, material=mat(skin, .7), parent=head)
    blob(name + '_head', 0.1 * s, (0, 0, 0.14 * s), mat(skin, .65), seed=len(name), jit=0.05, parent=head)
    blob(name + '_hair', 0.103 * s, (0, 0.012 * s, 0.17 * s), mat(hair, .8), seed=len(name) + 1, jit=0.05, scale=(1, 1, 0.75), parent=head)
    if hat == 'straw':
        cyl(name + '_brim', 0.2 * s, 0.012 * s, 10, material=mat('straw', .9), z0=0.2 * s, parent=head)
        cyl(name + '_crown', 0.1 * s, 0.07 * s, 8, material=mat('straw', .9), z0=0.2 * s, r_top=0.085 * s, parent=head)
    elif hat == 'cap':
        cyl(name + '_cap', 0.105 * s, 0.05 * s, 8, material=mat(shirt, .8), z0=0.2 * s, parent=head)
    P['head'] = head
    return P


def walk(P, path, speed_hz=1.8, swing=0.55, bob=0.012):
    """path(t) -> (x, y, heading_radians). Legs and arms swing in opposition, the body bobs twice per stride."""
    animate(P['root'], 'location', lambda t: (path(t)[0], path(t)[1], P['root'].location.z))
    animate(P['root'], 'rotation_euler', lambda t: (0, 0, path(t)[2]))
    w = 2 * math.pi * speed_hz
    animate(P['hipL'], 'rotation_euler', lambda t: (swing * math.sin(w * t), 0, 0))
    animate(P['hipR'], 'rotation_euler', lambda t: (-swing * math.sin(w * t), 0, 0))
    animate(P['armL'], 'rotation_euler', lambda t: (-swing * 0.8 * math.sin(w * t), 0, -0.08))
    animate(P['armR'], 'rotation_euler', lambda t: (swing * 0.8 * math.sin(w * t), 0, 0.08))
    animate(P['body'], 'location', lambda t: (0, 0, bob * abs(math.sin(w * t))))


def sit(P, typing=True):
    """Seated pose (legs forward under a table; set the root z so the hips sit on the seat: seat_top - 0.45 * h).
    typing = quick small forearm taps and a slight head nod."""
    for s in ('hipL', 'hipR'): P[s].rotation_euler = (-1.45, 0, 0)
    if typing:
        animate(P['armL'], 'rotation_euler', lambda t: (-1.15 + 0.07 * math.sin(2 * math.pi * 5.2 * t), 0, 0.12))
        animate(P['armR'], 'rotation_euler', lambda t: (-1.15 + 0.07 * math.sin(2 * math.pi * 4.6 * t + 1.3), 0, -0.12))
        animate(P['head'], 'rotation_euler', lambda t: (0.12 + 0.05 * math.sin(2 * math.pi * 0.6 * t), 0, 0.06 * math.sin(2 * math.pi * 0.3 * t)))


def wave_arm(P, side='R', hz=1.6):
    animate(P['arm' + side], 'rotation_euler', lambda t: (0, 0, (1 if side == 'R' else -1) * (2.6 + 0.35 * math.sin(2 * math.pi * hz * t))))


def longtail_boat(name, L=0.5, hull='wood', stripe='tang', canopy='cobalt', seed=0):
    """Thai long-tail boat: lofted hull with a tall curved bow, a stripe, a canopy on posts, an engine and a long tail shaft."""
    root = empty(name, (0, 0, 0))
    st = 9; rings = []
    for k in range(st + 1):
        u = k / st; x = (u - 0.5) * L
        wdt = 0.07 * L * (math.sin(math.pi * min(1, u * 1.05)) ** 0.7) + 0.002
        lift = 0.18 * L * smooth(0.7, 1.0, u) ** 2 + 0.02 * L * smooth(0.25, 0.0, u)
        dep = 0.06 * L * (0.4 + 0.6 * math.sin(math.pi * u)); top = 0.05 * L + lift
        rings.append([(x, -wdt, top), (x, -wdt * 0.8, top - dep * 0.6), (x, 0, top - dep), (x, wdt * 0.8, top - dep * 0.6), (x, wdt, top)])
    loft(name + '_hull', rings, None, closed=False, colors=lambda k, i: stripe if (i in (0, 3) and 2 <= k <= 7) else hull, parent=root)
    # deck plank
    box(name + '_deck', L * 0.62, 0.11 * L, 0.004, (-0.02 * L, 0, 0.035 * L), mat('wood_dark'), parent=root)
    # canopy
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(f'{name}_post{sx}{sy}', 0.0025, 0.07 * L * 2.2, 4, (sx * 0.14 * L, sy * 0.05 * L, 0.035 * L), mat('white', .6), parent=root)
    box(name + '_roof', 0.36 * L, 0.13 * L, 0.006, (0, 0, 0.035 * L + 0.154 * L), mat(canopy, .7), parent=root)
    # garland at the bow
    for i, c in enumerate(('sun', 'tang', 'paper', 'tang')):
        blob(f'{name}_gar{i}', 0.006, (0.48 * L - i * 0.006, 0, 0.21 * L - i * 0.012), mat(c, .7), seed=i, parent=root)
    # engine + tail shaft
    box(name + '_engine', 0.06 * L, 0.05 * L, 0.04 * L, (-0.47 * L, 0, 0.05 * L), mat('metal', .4, .5), parent=root)
    sh = cyl(name + '_shaft', 0.0025, 0.45 * L, 5, (-0.5 * L, 0, 0.065 * L), mat('metal', .4), parent=root)
    sh.rotation_euler = (0, -math.radians(78), 0)
    return root


def wake(name, parent, L=0.5, length=0.35):
    """A white V wake trailing the boat, fading out (dithered alpha), parented so it follows."""
    verts = [(-0.45 * L, 0, 0.004), (-0.45 * L - length, -0.12, 0.004), (-0.45 * L - length, -0.09, 0.004),
             (-0.45 * L, 0, 0.004), (-0.45 * L - length, 0.12, 0.004), (-0.45 * L - length, 0.09, 0.004)]
    faces = [(0, 1, 2), (3, 5, 4)]
    return mesh_obj(name, verts, faces, mat('foam', .6, alpha=0.55), parent=parent)


def scooter(name, color='tang'):
    root = empty(name, (0, 0, 0))
    wheels = []
    for i, x in enumerate((-0.07, 0.07)):
        w = cyl(f'{name}_wheel{i}', 0.028, 0.016, 8, (x, -0.008, 0.028), mat('ink', .6), parent=root)
        w.rotation_euler = (math.pi / 2, 0, 0); wheels.append(w)
    box(name + '_deck', 0.12, 0.04, 0.012, (0, 0, 0.035), mat(color, .5, .4), parent=root)
    box(name + '_body', 0.06, 0.05, 0.05, (-0.05, 0, 0.045), mat(color, .5, .4), parent=root)
    box(name + '_seat', 0.06, 0.035, 0.012, (-0.045, 0, 0.095), mat('ink', .7), parent=root)
    st = box(name + '_stem', 0.012, 0.012, 0.085, (0.07, 0, 0.04), mat(color, .5, .4), parent=root); st.rotation_euler = (0, -0.3, 0)
    box(name + '_bar', 0.01, 0.07, 0.008, (0.095, 0, 0.12), mat('ink', .6), parent=root)
    blob(name + '_lamp', 0.009, (0.085, 0, 0.105), mat('bulb', .3, emit=3), seed=1, parent=root)
    return root, wheels


# ---------------------------------------------------------------- 3D price tag
def price_sign(name, loc, lines=('$35', 'a night'), rot_z=0.0, board='sun', ink='ink', post_h=0.38, width=0.62, size=0.2, t0=2.0, parent=None):
    """A little 3D signboard on a post that springs out of the ground at t0 with an overshoot and a damped wobble.
    First line big (Bricolage, thickened), second line smaller (Space Mono). Faces -Y before rot_z."""
    root = empty(name, loc, parent, rot=(0, 0, rot_z))
    spring = empty(name + '_spring', (0, 0, 0), root)
    box(name + '_post', 0.03, 0.03, post_h, (0, 0.012, 0), mat('wood_dark'), parent=spring)
    bh = size * (1.75 if len(lines) > 1 else 1.25)
    brd = box(name + '_board', width, 0.035, bh, (0, 0, post_h), mat(board, 0.6, 0.3), parent=spring)
    bev = brd.modifiers.new('bev', 'BEVEL'); bev.width = 0.018; bev.segments = 2
    box(name + '_edge', width + 0.024, 0.03, bh + 0.024, (0, 0.01, post_h - 0.012), mat(ink, 0.6), parent=spring)
    def txt(body, z, sz, font, off):
        cu = bpy.data.curves.new(name + '_' + body, 'FONT'); cu.body = body
        cu.font = bpy.data.fonts.load(FONTS[font], check_existing=True)
        cu.size = sz; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.004; cu.offset = off; cu.space_character = 1.04
        ob = link(bpy.data.objects.new(name + '_' + body, cu), spring); ob.location = (0, -0.02, z); ob.rotation_euler = (math.pi / 2, 0, 0)
        cu.materials.append(mat(ink, 0.6)); return ob
    if len(lines) > 1:
        txt(lines[0], post_h + bh * 0.62, size, 'sans', 0.0)
        txt(lines[1].upper(), post_h + bh * 0.21, size * 0.5, 'mono', 0.0)
    else:
        txt(lines[0], post_h + bh * 0.5, size, 'sans', 0.0)
    pop_in(spring, t0)
    return root, brd


# ---------------------------------------------------------------- output
def render_frames(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    sc = bpy.context.scene
    sc.render.filepath = os.path.join(out_dir, '####')
    sc.render.use_file_extension = True
    bpy.ops.render.render(animation=True)


def project(ob_or_point, frame):
    """Pixel position (x, y from top) of a world point or object origin at a frame."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene; sc.frame_set(frame)
    p = ob_or_point.matrix_world.translation if hasattr(ob_or_point, 'matrix_world') else Vector(ob_or_point)
    v = world_to_camera_view(sc, sc.camera, p)
    return round(v.x * sc.render.resolution_x), round((1 - v.y) * sc.render.resolution_y)
