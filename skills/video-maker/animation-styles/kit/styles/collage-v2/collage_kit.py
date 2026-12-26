"""Collage v2 template: paper collage + 2.5D gallery sets, built headless in Blender 5.3.

Every helper builds into the current (empty) scene. World units: metres. The camera looks along +Y at the backdrop/wall plane y = 0;
x is left-right, z is up. A shot is built by build_shot.py from a JSON spec (see blender/README.md).
"""
import bpy, math, os, random
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FONTS = {
    'serif': os.path.join(ROOT, 'assets/fonts/InstrumentSerif-Italic.ttf'),
    'serif-roman': os.path.join(ROOT, 'assets/fonts/InstrumentSerif-Regular.ttf'),
    'sans': os.path.join(ROOT, 'assets/fonts/BricolageGrotesque-Variable.ttf'),
    'mono': os.path.join(ROOT, 'assets/fonts/SpaceMono-Bold.ttf'),
}
# brand palette (CLAUDE.md) plus the collage set's own neutrals
C = {
    'paper': (0.93, 0.915, 0.885), 'ink': (0.0065, 0.0071, 0.0080), 'sun': (1.0, 0.64, 0.05), 'tang': (1.0, 0.144, 0.0065),
    'red': (0.80, 0.045, 0.035), 'teal': (0.0065, 0.035, 0.040), 'cobalt': (0.017, 0.05, 1.0), 'white': (1, 1, 1),
    'plaster': (0.62, 0.50, 0.37), 'plaster_cool': (0.20, 0.27, 0.32), 'wood': (0.11, 0.055, 0.025),
}
FPS = 30
S = {'frames': 1}   # shot state


def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)


def col(c):
    if isinstance(c, str): return srgb(c) if c.startswith('#') else C[c]
    return tuple(c)


def f(t):   # seconds in the shot -> frame number (frames start at 1)
    return 1 + round(t * FPS)


# ---------------------------------------------------------------- scene, camera, render
def reset(frames, res=(720, 1280), view='Standard', samples=24):
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves, bpy.data.images):
        for x in list(coll): coll.remove(x)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = res[0], res[1], 100
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, frames
    S['frames'] = frames
    sc.eevee.taa_render_samples = samples
    sc.eevee.use_shadows = True
    sc.render.film_transparent = False
    try: sc.view_settings.view_transform = view
    except TypeError: sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 92
    w = bpy.data.worlds.get('World') or bpy.data.worlds.new('World'); sc.world = w
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (1, 1, 1, 1); bg.inputs['Strength'].default_value = 0.45
    return sc


def world(strength, color=(1, 1, 1)):
    bg = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (*col(color), 1); bg.inputs['Strength'].default_value = strength


def empty(name, loc):
    e = bpy.data.objects.new(name, None); e.location = loc; bpy.context.scene.collection.objects.link(e); return e


def camera(lens=50, dof=None):
    cd = bpy.data.cameras.new('Cam'); cd.lens = lens; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36
    cd.clip_start, cd.clip_end = 0.05, 200
    cam = bpy.data.objects.new('Cam', cd); bpy.context.scene.collection.objects.link(cam); bpy.context.scene.camera = cam
    tgt = empty('CamTarget', (0, 0, 0))
    con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
    if dof:
        cd.dof.use_dof = True; cd.dof.focus_object = tgt; cd.dof.aperture_fstop = dof
    return cam, tgt


def view_height(dist, lens=50):   # visible frame height (m) at a distance, for sensor_fit VERTICAL 36 mm
    return dist * 36 / lens


def fcurves_of(idb):
    ad = idb.animation_data
    if not ad or not ad.action: return []
    try:
        from bpy_extras import anim_utils
        cb = anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot)
        return list(cb.fcurves) if cb else []
    except Exception:
        return list(getattr(ad.action, 'fcurves', []))


def key(idb, path, frames_values, interp='BEZIER', easing='AUTO', index=-1):
    """frames_values: [(frame, value)]; sets interpolation and easing on the new keys."""
    for fr, v in frames_values:
        target = idb
        attr = path
        if '.' in path:   # e.g. 'inputs[0].default_value' is not supported here; use idb=node.inputs[x], path='default_value'
            raise ValueError(path)
        setattr(target, attr, v)
        idb.keyframe_insert(attr, frame=fr, index=index)
    owner = idb.id_data
    for fc in fcurves_of(owner):
        for kp in fc.keyframe_points:
            if int(round(kp.co[0])) in [int(x[0]) for x in frames_values]:
                kp.interpolation = interp; kp.easing = easing


def camera_move(cam, tgt, preset, dur, **o):
    """Camera presets. All take dist (camera to wall), height z, and optional target x/z.
    push_in: dist0 -> dist1. pull_out: the reverse. truck: x0 -> x1 at fixed dist. pedestal: z0 -> z1. arc: small yaw around the target.
    drift: a tiny diagonal float (for holds). fly: from p0 to p1 (full vectors), target t0 -> t1."""
    z, tx, tz = o.get('z', 0.0), o.get('tx', 0.0), o.get('tz', o.get('z', 0.0))
    F1, F2 = 1, f(dur)
    ease = o.get('ease', 'BEZIER')
    if preset in ('push_in', 'pull_out'):
        d0, d1 = (o.get('dist0', 6.5), o.get('dist1', 5.6))
        if preset == 'pull_out' and 'dist0' not in o: d0, d1 = d1, d0
        x = o.get('x', tx)
        key(cam, 'location', [(F1, Vector((x, -d0, z))), (F2, Vector((o.get('x1', x), -d1, o.get('z1', z))))], ease)
        key(tgt, 'location', [(F1, Vector((tx, 0, tz))), (F2, Vector((o.get('tx1', tx), 0, o.get('tz1', tz))))], ease)
    elif preset == 'truck':
        d = o.get('dist', 6.0); x0, x1 = o.get('x0', -0.4), o.get('x1', 0.4)
        key(cam, 'location', [(F1, Vector((x0, -d, z))), (F2, Vector((x1, -d, z)))], ease)
        key(tgt, 'location', [(F1, Vector((x0 + o.get('lead', 0), 0, tz))), (F2, Vector((x1 + o.get('lead', 0), 0, tz)))], ease)
    elif preset == 'pedestal':
        d = o.get('dist', 6.0); z0, z1 = o.get('z0', -0.3), o.get('z1', 0.3)
        key(cam, 'location', [(F1, Vector((tx, -d, z0))), (F2, Vector((tx, -d, z1)))], ease)
        key(tgt, 'location', [(F1, Vector((tx, 0, z0))), (F2, Vector((tx, 0, z1)))], ease)
    elif preset == 'arc':
        d = o.get('dist', 6.0); a0, a1 = math.radians(o.get('yaw0', -8)), math.radians(o.get('yaw1', 8))
        key(cam, 'location', [(F1, Vector((tx + d * math.sin(a0), -d * math.cos(a0), z))), (F2, Vector((tx + d * math.sin(a1), -d * math.cos(a1), z)))], ease)
        key(tgt, 'location', [(F1, Vector((tx, 0, tz))), (F2, Vector((tx, 0, tz)))], ease)
    elif preset == 'drift':
        d = o.get('dist', 6.0); dx, dz = o.get('dx', 0.08), o.get('dz', 0.05)
        key(cam, 'location', [(F1, Vector((tx - dx, -d, z - dz))), (F2, Vector((tx + dx, -d * 0.97, z + dz)))], 'LINEAR')
        key(tgt, 'location', [(F1, Vector((tx - dx, 0, tz - dz))), (F2, Vector((tx + dx, 0, tz + dz)))], 'LINEAR')
    elif preset == 'fly':
        key(cam, 'location', [(F1, Vector(o['p0'])), (F2, Vector(o['p1']))], ease)
        key(tgt, 'location', [(F1, Vector(o['t0'])), (F2, Vector(o['t1']))], ease)
    else:
        raise ValueError('camera preset ' + preset)


# ---------------------------------------------------------------- materials
def _nodes(mat):
    nt = mat.node_tree
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    return nt, out, bsdf


def mat_flat(name, color, emission=False, alpha=1.0):
    """Ink and accent colours: an emission (unlit) surface so lines and type keep their exact colour; a Mix with Transparent drives fades."""
    m = bpy.data.materials.new(name); nt, out, bsdf = _nodes(m)
    if bsdf: nt.nodes.remove(bsdf)
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*col(color), 1); em.inputs['Strength'].default_value = 1.0
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); mx.name = 'FADE'
    mx.inputs['Fac'].default_value = alpha
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
    m.surface_render_method = 'BLENDED'; m.use_transparent_shadow = True
    try: m.shadow_method = 'NONE'
    except Exception: pass
    return m


def fade(mat, pts):   # pts: [(t, alpha)]
    mx = mat.node_tree.nodes['FADE']
    for t, a in pts:
        mx.inputs['Fac'].default_value = a; mx.inputs['Fac'].keyframe_insert('default_value', frame=f(t))


def mat_paper(name='Paper', base='paper', mottle=0.06, fibers=0.04, bump=0.06, scale=1.0):
    m = bpy.data.materials.new(name); nt, out, bsdf = _nodes(m)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    big = nt.nodes.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = 2.2 * scale; big.inputs['Detail'].default_value = 4
    fine = nt.nodes.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 420 * scale; fine.inputs['Detail'].default_value = 2
    fib = nt.nodes.new('ShaderNodeTexWave'); fib.wave_type = 'BANDS'; fib.inputs['Scale'].default_value = 60 * scale; fib.inputs['Distortion'].default_value = 18
    for n in (big, fine, fib): nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    # value = base * (1 - mottle*(big-.5)*2) * (1 - fibers*fine)
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 1 - mottle; mr.inputs['To Max'].default_value = 1 + mottle * .4
    mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
    nt.links.new(big.outputs['Factor'], mr.inputs['Value'])
    mr2 = nt.nodes.new('ShaderNodeMapRange'); mr2.inputs['To Min'].default_value = 1 - fibers; mr2.inputs['To Max'].default_value = 1.0
    nt.links.new(fine.outputs['Factor'], mr2.inputs['Value'])
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    nt.links.new(mr.outputs['Result'], mul.inputs[0]); nt.links.new(mr2.outputs['Result'], mul.inputs[1])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1
    mix.inputs['A'].default_value = (*col(base), 1)
    cmb = nt.nodes.new('ShaderNodeCombineXYZ')
    for i in range(3): nt.links.new(mul.outputs[0], cmb.inputs[i])
    nt.links.new(cmb.outputs[0], mix.inputs['B'])
    nt.links.new(mix.outputs['Result'], bsdf.inputs['Base Color'])
    bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump; bm.inputs['Distance'].default_value = 0.002
    add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'
    nt.links.new(fine.outputs['Factor'], add.inputs[0]); nt.links.new(fib.outputs['Factor'], add.inputs[1])
    nt.links.new(add.outputs[0], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], bsdf.inputs['Normal'])
    bsdf.inputs['Roughness'].default_value = 0.95
    bsdf.inputs['Specular IOR Level'].default_value = 0.15
    return m


def mat_plaster(name='Plaster', base='plaster', bump=0.35, scale=1.0):
    m = mat_paper(name, base, mottle=0.14, fibers=0.08, bump=bump, scale=scale * 0.35)
    return m


def mat_wood(name='Floor', base='wood'):
    m = bpy.data.materials.new(name); nt, out, bsdf = _nodes(m)
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 9, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 3; wv.inputs['Distortion'].default_value = 6; wv.inputs['Detail'].default_value = 3
    nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .55; mr.inputs['To Max'].default_value = 1.1
    nt.links.new(wv.outputs['Factor'], mr.inputs['Value'])
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1
    mix.inputs['A'].default_value = (*col(base), 1)
    cmb = nt.nodes.new('ShaderNodeCombineXYZ')
    for i in range(3): nt.links.new(mr.outputs['Result'], cmb.inputs[i])
    nt.links.new(cmb.outputs[0], mix.inputs['B']); nt.links.new(mix.outputs['Result'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.42
    return m


def mat_photo(name, path, bw=False, contrast=1.15, gain=1.0, cutout=True, unlit=0.0):
    """A photo on a plane. bw: black-and-white with a gentle S-curve (the pin-1 cut-outs). cutout: use the PNG alpha.
    unlit 0..1 mixes in an emission copy so the photo keeps its own exposure under dim gallery light."""
    m = bpy.data.materials.new(name); nt, out, bsdf = _nodes(m)
    im = bpy.data.images.load(path, check_existing=True)
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = im; tx.interpolation = 'Cubic'; tx.extension = 'CLIP'
    c = tx.outputs['Color']
    if bw:
        g = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(c, g.inputs[0]); c = g.outputs[0]
    bc = nt.nodes.new('ShaderNodeBrightContrast'); bc.inputs['Contrast'].default_value = (contrast - 1) * .8; bc.inputs['Bright'].default_value = 0
    nt.links.new(c, bc.inputs['Color']); c = bc.outputs['Color']
    if gain != 1.0:
        gm = nt.nodes.new('ShaderNodeMix'); gm.data_type = 'RGBA'; gm.blend_type = 'MULTIPLY'; gm.inputs['Factor'].default_value = 1
        gm.inputs['B'].default_value = (gain, gain, gain, 1); nt.links.new(c, gm.inputs['A']); c = gm.outputs['Result']
    nt.links.new(c, bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.8; bsdf.inputs['Specular IOR Level'].default_value = 0.1
    if unlit > 0:
        bsdf.inputs['Emission Color'].default_value = (1, 1, 1, 1)
        nt.links.new(c, bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = unlit
    if cutout:
        nt.links.new(tx.outputs['Alpha'], bsdf.inputs['Alpha'])
    m.surface_render_method = 'DITHERED'; m.use_transparent_shadow = True
    return m, im


def mat_frame(style):
    m = bpy.data.materials.new('Frame_' + style); nt, out, bsdf = _nodes(m)
    base, metal, rough = {'gold': ((0.55, 0.36, 0.12), 0.9, 0.32), 'black': ((0.012, 0.012, 0.013), 0.0, 0.35),
                          'wood': ((0.16, 0.08, 0.035), 0.0, 0.5), 'white': ((0.8, 0.79, 0.76), 0.0, 0.45)}[style]
    bsdf.inputs['Base Color'].default_value = (*base, 1); bsdf.inputs['Metallic'].default_value = metal; bsdf.inputs['Roughness'].default_value = rough
    return m


# ---------------------------------------------------------------- geometry
def link(ob):
    bpy.context.scene.collection.objects.link(ob); return ob


def plane(name, w, h, mat=None, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0)):
    """An upright plane facing the camera (-Y) by default, with UVs 0..1."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='UVMap')
    for i, l in enumerate(me.loops): uv.data[i].uv = [(0, 0), (1, 0), (1, 1), (0, 1)][l.vertex_index]
    me.update()
    ob = link(bpy.data.objects.new(name, me)); ob.location = loc; ob.rotation_euler = rot
    if mat: me.materials.append(mat)
    return ob


def box(name, size, loc, mat=None):
    sx, sy, sz = [s / 2 for s in size]
    v = [(x, y, z) for x in (-sx, sx) for y in (-sy, sy) for z in (-sz, sz)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], faces); me.update()
    ob = link(bpy.data.objects.new(name, me)); ob.location = loc
    if mat: me.materials.append(mat)
    return ob


def backdrop(tone='paper', w=14, h=14, y=0.0):
    """The full-frame backdrop: off-white grainy paper (pin 1), dark teal (pin 1's contrast scene) or ink."""
    base = {'paper': 'paper', 'teal': 'teal', 'ink': 'ink', 'cobalt': 'cobalt'}.get(tone, tone)
    m = mat_paper('Backdrop', base, mottle=0.05 if tone == 'paper' else 0.25, fibers=0.035, bump=0.05)
    return plane('Backdrop', w, h, m, loc=(0, y, 0))


def paper_light(strength=2.0, angle=4.0, direction=(0.32, 1.0, -0.48), ambient=0.45):
    """Even, bright paper light: one soft sun from the front upper-left (shadows fall down-right) plus a white world."""
    ld = bpy.data.lights.new('Sun', 'SUN'); ld.energy = strength; ld.angle = math.radians(angle)
    for p, v in (('use_shadow', True), ('use_shadow_jitter', True)):
        if hasattr(ld, p): setattr(ld, p, v)
    sun = link(bpy.data.objects.new('Sun', ld))
    sun.rotation_euler = Vector(direction).normalized().to_track_quat('-Z', 'Y').to_euler()
    world(ambient)
    return sun


def spot(name, at, aim, energy=900, color=(1.0, 0.86, 0.68), size=35, blend=0.45, radius=0.15):
    ld = bpy.data.lights.new(name, 'SPOT'); ld.energy = energy; ld.color = color; ld.spot_size = math.radians(size); ld.spot_blend = blend
    ld.shadow_soft_size = radius
    if hasattr(ld, 'use_shadow_jitter'): ld.use_shadow_jitter = True
    ob = link(bpy.data.objects.new(name, ld)); ob.location = at
    ob.rotation_euler = (Vector(aim) - Vector(at)).normalized().to_track_quat('-Z', 'Y').to_euler()
    return ob


def area(name, at, aim, energy=200, color=(0.55, 0.7, 1.0), size=2.0):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = energy; ld.color = color; ld.size = size
    ob = link(bpy.data.objects.new(name, ld)); ob.location = at
    ob.rotation_euler = (Vector(aim) - Vector(at)).normalized().to_track_quat('-Z', 'Y').to_euler()
    return ob


def gallery(wall='plaster', floor_z=-2.2, wainscot=True, ambient=0.03):
    """A simple 3D room (pin 2): a textured back wall at y=0, a wooden floor, an optional dado rail, a dim world.
    Lights come from frame(spot=True), rim() and the shot's own extras."""
    m = mat_plaster('Wall', {'plaster': 'plaster', 'cool': 'plaster_cool', 'teal': 'teal', 'ink': (0.03, 0.03, 0.032)}.get(wall, wall))
    plane('Wall', 16, 12, m, loc=(0, 0, floor_z + 6))
    fl = plane('Floor', 16, 14, mat_wood(), loc=(0, -7, floor_z), rot=(0, 0, 0))
    if wainscot:
        r = mat_frame('wood'); box('Rail', (16, 0.05, 0.06), (0, -0.025, floor_z + 1.0), r)
        box('Skirting', (16, 0.04, 0.16), (0, -0.02, floor_z + 0.08), r)
    world(ambient, (1.0, 0.85, 0.7))
    return fl


def rim(side=1, z=1.5, energy=220, color=(0.55, 0.72, 1.0)):
    """The cool rim from one side that separates a cut-out subject from the wall (warm key + cool rim, pin 2)."""
    return area('Rim', (side * 3.2, -0.6, z), (0, -1.2, 0), energy, color, 2.0)   # grazing from the side and just in front of the wall


# ---------------------------------------------------------------- pieces
def cutout(path, at=(0, 0, 0), h=2.0, bw=True, contrast=1.2, rot=0.0, name='Cutout', unlit=0.0, gain=1.0):
    """A cut-out photo card (PNG with alpha). at = centre; y slightly negative so it floats off the wall and casts a soft drop shadow."""
    m, im = mat_photo(name, path, bw=bw, contrast=contrast, cutout=True, unlit=unlit, gain=gain)
    w = h * im.size[0] / im.size[1]
    ob = plane(name, w, h, m, loc=at)
    ob.rotation_euler = (math.pi / 2, rot, 0) if isinstance(rot, (int, float)) else rot
    return ob


def frame(path, at=(0, -0.04, 0.4), w=1.4, style='gold', mat_border=0.12, depth=0.07, bar=0.08, name='Frame', spot_light=True,
          unlit=0.15, spot_energy=700, bw=False):
    """A framed colour picture hanging on the wall: moulding bars, a mat (passe-partout), the photo slightly recessed, and a spotlight from above."""
    pm, im = mat_photo(name + '_photo', path, bw=bw, contrast=1.05, cutout=False, unlit=unlit)
    h = w * im.size[1] / im.size[0]
    root = empty(name, at)
    ph = plane(name + '_photo', w, h, pm, loc=(0, 0, 0)); ph.parent = root
    mw, mh = w + 2 * mat_border, h + 2 * mat_border
    if mat_border > 0:
        mm = bpy.data.materials.new(name + '_mat'); nt, out, b = _nodes(mm); b.inputs['Base Color'].default_value = (0.86, 0.84, 0.8, 1); b.inputs['Roughness'].default_value = .9
        mp = plane(name + '_matboard', mw, mh, mm, loc=(0, 0.004, 0)); mp.parent = root
    fm = mat_frame(style)
    for nm, sz, lc in (('T', (mw + 2 * bar, depth, bar), (0, 0, mh / 2 + bar / 2)), ('B', (mw + 2 * bar, depth, bar), (0, 0, -mh / 2 - bar / 2)),
                       ('L', (bar, depth, mh), (-mw / 2 - bar / 2, 0, 0)), ('R', (bar, depth, mh), (mw / 2 + bar / 2, 0, 0))):
        b = box(name + '_' + nm, sz, (lc[0], -depth / 2 + 0.01, lc[2]), fm); b.parent = root
        bev = b.modifiers.new('Bevel', 'BEVEL'); bev.width = min(bar, depth) * 0.35; bev.segments = 3
    back = box(name + '_back', (mw, 0.01, mh), (0, 0.02, 0), fm); back.parent = root
    if spot_light:
        s = spot(name + '_spot', (at[0], at[1] - 1.6, at[2] + h / 2 + 1.9), (at[0], at[1], at[2] - h * 0.05), spot_energy, size=34, blend=0.55)
    return root, (w + 2 * mat_border + 2 * bar, h + 2 * mat_border + 2 * bar)


def text(body, at=(0, -0.05, 0), size=0.16, font='serif', color='ink', name='Text', align='CENTER', parent=None, spacing=1.0):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.font = bpy.data.fonts.load(FONTS[font], check_existing=True)
    cu.size = size; cu.align_x = align; cu.align_y = 'CENTER'; cu.space_character = spacing
    ob = link(bpy.data.objects.new(name, cu)); ob.location = at; ob.rotation_euler = (math.pi / 2, 0, 0)
    m = mat_flat(name + '_m', color); cu.materials.append(m)
    if parent: ob.parent = parent
    return ob, m


def screen_title(cam, body, t0, t1, y=0.0, size=0.045, font='serif', color='ink', name='Title', dist=1.6):
    """Pin 1's small centred serif words: locked to the camera (stays still while the set moves), fades in and out.
    y is the vertical screen offset in units of the visible half-height (-1 bottom .. 1 top)."""
    half = view_height(dist, bpy.context.scene.camera.data.lens) / 2
    ob, m = text(body, (0, 0, 0), size, font, color, name)
    ob.parent = cam; ob.location = (0, y * half, -dist); ob.rotation_euler = (0, 0, 0)
    fade(m, [(0, 0), (max(0, t0 - .001), 0), (t0 + .18, 1), (max(t0 + .2, t1 - .18), 1), (t1, 0)] if t1 else [(0, 0), (max(0, t0 - .001), 0), (t0 + .18, 1)])
    return ob


def tape_label(body, at=(0, -0.06, 0), rot=-3, size=0.13, color='sun', ink='ink', font='mono', t0=None, name='Tape', parent=None):
    """The yellow torn-tape name label (pin 2): a sun-yellow strip with ragged ends and Space Mono type; pops in at t0 with a small overshoot."""
    cu_ob, tm = text(body, (0, -0.004, -size * 0.04), size, font, ink, name + '_t')
    bpy.context.view_layer.update()
    tw = cu_ob.dimensions.x + size * 1.4; th = size * 1.9
    m = bpy.data.materials.new(name + '_m'); nt, out, b = _nodes(m)
    b.inputs['Base Color'].default_value = (*col(color), 1); b.inputs['Roughness'].default_value = .7
    # ragged ends: alpha from |u - .5| against a noise threshold
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['UV'], sep.inputs[0])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 22; nz.inputs['Detail'].default_value = 6
    nt.links.new(tc.outputs['UV'], nz.inputs['Vector'])
    d = nt.nodes.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; d.inputs[1].default_value = .5; nt.links.new(sep.outputs['X'], d.inputs[0])
    a = nt.nodes.new('ShaderNodeMath'); a.operation = 'ABSOLUTE'; nt.links.new(d.outputs[0], a.inputs[0])
    edge = nt.nodes.new('ShaderNodeMath'); edge.operation = 'MULTIPLY_ADD'; edge.inputs[1].default_value = .06; edge.inputs[2].default_value = .445
    nt.links.new(nz.outputs['Factor'], edge.inputs[0])
    lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; nt.links.new(a.outputs[0], lt.inputs[0]); nt.links.new(edge.outputs[0], lt.inputs[1])
    nt.links.new(lt.outputs[0], b.inputs['Alpha']); m.surface_render_method = 'DITHERED'
    root = empty(name, at)
    strip = plane(name + '_strip', tw, th, m, loc=(0, 0, 0)); strip.parent = root
    cu_ob.parent = root
    root.rotation_euler = (0, math.radians(rot), 0)
    if parent: root.parent = parent
    if t0 is not None:
        root.scale = (0.001,) * 3; root.keyframe_insert('scale', frame=1)
        root.keyframe_insert('scale', frame=max(1, f(t0)))
        root.scale = (1, 1, 1); root.keyframe_insert('scale', frame=f(t0 + .3))
        for fc in fcurves_of(root):
            for kp in fc.keyframe_points:
                kp.interpolation = 'CONSTANT' if kp.co[0] < f(t0) else 'BACK'; kp.easing = 'EASE_OUT'
    return root


# ---------------------------------------------------------------- line art (pin 1): thin ink curves that draw on, red accents
def curve(name, pts, width=0.008, color='ink', closed=False, draw=None, at=(0, -0.03, 0)):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = width; cu.bevel_resolution = 2; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, (x, z) in zip(sp.points, pts): p.co = (x, 0, z, 1)
    sp.use_cyclic_u = closed
    m = mat_flat(name + '_m', color); cu.materials.append(m)
    ob = link(bpy.data.objects.new(name, cu)); ob.location = at
    if draw:
        cu.bevel_factor_mapping_end = 'SPLINE'
        cu.bevel_factor_end = 0; cu.keyframe_insert('bevel_factor_end', frame=f(draw[0]))
        cu.bevel_factor_end = 1; cu.keyframe_insert('bevel_factor_end', frame=f(draw[1]))
    return ob, m


def circle_pts(r, n=72, a0=0, a1=2 * math.pi, cx=0, cz=0, rz=None):
    rz = rz or r
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cz + rz * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def waves(at=(0, -0.03, 0), r0=0.18, step=0.12, n=4, span=60, color='red', width=0.03, t0=0.0, both=True, period=1.2, name='Waves', dur=None):
    """Concentric radio-wave arcs (pin 1's red accent) that pulse outward from a point: each arc fades in from the centre in turn, on a loop."""
    obs = []
    for side in ((0, 1) if both else (0,)):
        mid = 0 if side == 0 else math.pi
        for i in range(n):
            r = r0 + i * step; a = math.radians(span / 2)
            ob, m = curve(f'{name}_{side}_{i}', circle_pts(r, 24, mid - a, mid + a), width, color, at=at)
            dur = dur or S['frames'] / FPS
            k, t = [], t0
            k.append((0, 0))
            while t < dur:
                ph = t + i * period / (n + 1)
                k += [(max(0, ph - .001), 0.15 if t > t0 else 0), (ph + .12, 1.0), (ph + period * .8, 0.15)]
                t += period
            fade(m, sorted(k))
            obs.append(ob)
    return obs


ICONS = {
    # line-art icons, unit size ~1 (scaled by s): lists of (points, closed)
    'socket': [(circle_pts(.5, 48), True), ([(-.17, .06), (-.17, -.12)], False), ([(.17, .06), (.17, -.12)], False), ([(-.04, -.28), (.04, -.28)], False)],
    'clock': [(circle_pts(.5, 60), True), ([(0, 0), (0, .32)], False), ([(0, 0), (.22, -.08)], False)],
    'globe': [(circle_pts(.5, 60), True), (circle_pts(.2, 48, rz=.5), True), ([(-.5, 0), (.5, 0)], False), (circle_pts(.46, 40, 0, math.pi, rz=.16, cz=.25), False),
              (circle_pts(.46, 40, math.pi, 2 * math.pi, rz=.16, cz=-.25), False)],
    'ticket': [([(-.8, .4), (.8, .4), (.8, .12), (.72, .08), (.72, -.08), (.8, -.12), (.8, -.4), (-.8, -.4), (-.8, -.12), (-.72, -.08), (-.72, .08), (-.8, .12)], True),
               ([(.35, .34), (.35, -.34)], False)],
    'calendar': [([(-.5, .45), (.5, .45), (.5, -.45), (-.5, -.45)], True), ([(-.5, .25), (.5, .25)], False), ([(-.25, .55), (-.25, .38)], False), ([(.25, .55), (.25, .38)], False)],
    'desk': [([(-.9, .1), (.9, .1)], False), ([(-.8, .1), (-.8, -.6)], False), ([(.8, .1), (.8, -.6)], False), ([(-.25, .1), (-.3, .45), (.3, .45), (.35, .1)], False)],
    'bed': [([(-.9, -.4), (-.9, .3)], False), ([(-.9, -.1), (.9, -.1), (.9, -.4)], False), ([(-.9, .05), (.9, .05)], False), ([(-.75, .05), (-.75, .2), (-.4, .2), (-.4, .05)], False)],
    'wifi': [(circle_pts(.6, 24, math.radians(50), math.radians(130)), False), (circle_pts(.4, 20, math.radians(50), math.radians(130)), False),
             (circle_pts(.2, 16, math.radians(50), math.radians(130)), False), (circle_pts(.04, 12), True)],
    'receipt': [([(-.5, .7), (.5, .7), (.5, -.6), (.375, -.7), (.25, -.6), (.125, -.7), (0, -.6), (-.125, -.7), (-.25, -.6), (-.375, -.7), (-.5, -.6)], True)],
    'plane': [([(-.9, 0), (.8, 0), (.95, .05), (.8, .1), (-.75, .1)], True), ([(-.1, .05), (.25, .55), (.38, .55), (.2, .05)], False), ([(-.1, .05), (.25, -.45), (.38, -.45), (.2, .05)], False),
              ([(-.7, .1), (-.82, .38), (-.72, .38), (-.55, .1)], False)],
}


def icon(nm, at=(0, -0.03, 0), s=0.5, width=0.012, color='ink', draw=None):
    obs = []
    for i, (pts, closed) in enumerate(ICONS[nm]):
        ob, m = curve(f'{nm}_{i}', [(x * s, z * s) for x, z in pts], width, color, closed, draw, at)
        obs.append(ob)
    return obs


def route(points, at=(0, -0.03, 0), width=0.012, color='ink', dot_color='red', draw=(0, 1), dots=True, arc=0.25):
    """A flight route: gentle arcs between points (x, z), drawn on in order, with red dots at each stop."""
    pts = []
    for (x0, z0), (x1, z1) in zip(points, points[1:]):
        for i in range(25):
            u = i / 24; pts.append((x0 + (x1 - x0) * u, z0 + (z1 - z0) * u + arc * math.sin(math.pi * u) * math.hypot(x1 - x0, z1 - z0)))
    ob, m = curve('Route', pts, width, color, draw=draw, at=at)
    if dots:
        for k, (x, z) in enumerate(points):
            d, dm = curve(f'Dot{k}', circle_pts(.035, 20, cx=x, cz=z), .022, dot_color, True, at=(at[0], at[1] - .005, at[2]))
            tk = draw[0] + (draw[1] - draw[0]) * k / max(1, len(points) - 1)
            fade(dm, [(0, 0), (max(0, tk - .01), 0), (tk + .1, 1)])
    return ob


def paper_slip(lines, at=(0, -0.05, 0), w=0.9, line_h=0.11, size=0.075, name='Slip', rot=0.0, total=None):
    """A receipt (paper slip with a zigzag tear and Space Mono lines). lines: [(left, right)] or strings; total: a bold last line."""
    rows = len(lines) + (2 if total else 0) + 2
    h = rows * line_h
    root = empty(name, at)
    zig = [(-w / 2, h / 2), (w / 2, h / 2), (w / 2, -h / 2)]
    n = 10
    for i in range(n): zig += [(w / 2 - w * (i + .5) / n, -h / 2 - .035), (w / 2 - w * (i + 1) / n, -h / 2)]
    me = bpy.data.meshes.new(name); me.from_pydata([(x, 0, z) for x, z in zig], [], [list(range(len(zig)))]); me.update()
    pm = mat_paper(name + '_paper', (0.97, 0.96, 0.93), mottle=0.03, fibers=0.03, bump=0.03, scale=3)
    me.materials.append(pm); sl = link(bpy.data.objects.new(name + '_sheet', me)); sl.parent = root
    z = h / 2 - line_h * 1.3
    for i, ln in enumerate(lines):
        l, r = (ln, '') if isinstance(ln, str) else ln
        a, _ = text(l, (-w / 2 + .06, -.004, z), size, 'mono', 'ink', f'{name}_l{i}', align='LEFT'); a.parent = root
        if r: b, _ = text(r, (w / 2 - .06, -.004, z), size, 'mono', 'ink', f'{name}_r{i}', align='RIGHT'); b.parent = root
        z -= line_h
    if total:
        z -= line_h * .3
        d, _ = curve(name + '_rule', [(-w / 2 + .06, z + line_h * .55), (w / 2 - .06, z + line_h * .55)], .004, 'ink', at=(0, -.004, 0)); d.parent = root
        l, r = total
        a, _ = text(l, (-w / 2 + .06, -.004, z), size * 1.15, 'mono', 'ink', f'{name}_tl', align='LEFT'); a.parent = root
        b, _ = text(r, (w / 2 - .06, -.004, z), size * 1.15, 'mono', 'ink', f'{name}_tr', align='RIGHT'); b.parent = root
    root.rotation_euler = (0, math.radians(rot), 0)
    return root


# ---------------------------------------------------------------- animation helpers
def fly_in(ob, t0, t1, frm, to=None, spin=(25, 0, -35)):
    """Pin 2's frame flying through space and landing on the wall: from a point near the camera, tumbling, settling with a small overshoot."""
    to = Vector(to or ob.location); frm = Vector(frm); r_end = ob.rotation_euler.copy()
    ob.location = frm; ob.rotation_euler = (r_end[0] + math.radians(spin[0]), r_end[1] + math.radians(spin[1]), r_end[2] + math.radians(spin[2]))
    ob.keyframe_insert('location', frame=1); ob.keyframe_insert('rotation_euler', frame=1)
    ob.keyframe_insert('location', frame=f(t0)); ob.keyframe_insert('rotation_euler', frame=f(t0))
    ob.location = to; ob.rotation_euler = r_end
    ob.keyframe_insert('location', frame=f(t1)); ob.keyframe_insert('rotation_euler', frame=f(t1))
    for fc in fcurves_of(ob):
        for kp in fc.keyframe_points:
            if kp.co[0] >= f(t0) - .5: kp.interpolation = 'BACK'; kp.easing = 'EASE_OUT'; kp.back = 0.9
            else: kp.interpolation = 'CONSTANT'


def pop_in(ob, t0, dur=0.3, s0=0.001):
    s1 = ob.scale.copy(); ob.scale = (s0,) * 3
    ob.keyframe_insert('scale', frame=1); ob.keyframe_insert('scale', frame=max(1, f(t0)))
    ob.scale = s1; ob.keyframe_insert('scale', frame=f(t0 + dur))
    for fc in fcurves_of(ob):
        for kp in fc.keyframe_points:
            kp.interpolation = 'CONSTANT' if kp.co[0] < f(t0) else 'BACK'; kp.easing = 'EASE_OUT'


def slide(ob, t0, t1, frm, interp='BEZIER'):
    to = ob.location.copy(); ob.location = frm
    ob.keyframe_insert('location', frame=1); ob.keyframe_insert('location', frame=max(1, f(t0)))
    ob.location = to; ob.keyframe_insert('location', frame=f(t1))
    for fc in fcurves_of(ob):
        for kp in fc.keyframe_points:
            kp.interpolation = 'CONSTANT' if kp.co[0] < f(t0) else interp; kp.easing = 'EASE_OUT' if interp != 'BEZIER' else 'AUTO'


# ---------------------------------------------------------------- compositor: grain, scanlines, vignette, a touch of lens fringe
def finish(grain=0.035, scan=0.035, scan_px=3.0, vignette=0.32, fringe=0.006, warmth=0.0, grain_hold=2):
    sc = bpy.context.scene
    ng = bpy.data.node_groups.new('LO_Film', 'CompositorNodeTree')
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    N, L = ng.nodes, ng.links
    rl = N.new('CompositorNodeRLayers'); out = N.new('NodeGroupOutput')
    img = rl.outputs['Image']
    if fringe:
        ld = N.new('CompositorNodeLensdist')
        for nm, v in (('Dispersion', fringe), ('Distortion', 0.0)):
            if nm in ld.inputs: ld.inputs[nm].default_value = v
        L.new(img, ld.inputs['Image']); img = ld.outputs['Image']
    co = N.new('CompositorNodeImageCoordinates'); L.new(img, co.inputs['Image'])
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(co.outputs['Pixel'], sep.inputs[0])
    # scanlines: 1 - scan * (0.5 + 0.5 sin(2 pi y / scan_px))
    m1 = N.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = 2 * math.pi / scan_px; L.new(sep.outputs['Y'], m1.inputs[0])
    sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'; L.new(m1.outputs[0], sn.inputs[0])
    sl = N.new('ShaderNodeMapRange'); sl.inputs['From Min'].default_value = -1; sl.inputs['From Max'].default_value = 1
    sl.inputs['To Min'].default_value = 1.0; sl.inputs['To Max'].default_value = 1.0 - scan; L.new(sn.outputs[0], sl.inputs['Value'])
    # grain: per-pixel white noise that changes every frame, centred on 0
    # held for grain_hold frames so the video encoder can compress it (about 12-16 Mbps at 1080p)
    tm = N.new('CompositorNodeSceneTime'); wn = N.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '4D'
    hd = N.new('ShaderNodeMath'); hd.operation = 'DIVIDE'; hd.inputs[1].default_value = max(1, grain_hold); L.new(tm.outputs['Frame'], hd.inputs[0])
    fl = N.new('ShaderNodeMath'); fl.operation = 'FLOOR'; L.new(hd.outputs[0], fl.inputs[0])
    L.new(co.outputs['Pixel'], wn.inputs['Vector']); L.new(fl.outputs[0], wn.inputs['W'])
    gr = N.new('ShaderNodeMapRange'); gr.inputs['To Min'].default_value = -grain; gr.inputs['To Max'].default_value = grain; L.new(wn.outputs['Value'], gr.inputs['Value'])
    # vignette: from the normalized coordinates' distance to the centre
    ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(co.outputs['Normalized'], ln.inputs[0])
    vg = N.new('ShaderNodeMapRange'); vg.inputs['From Min'].default_value = 0.55; vg.inputs['From Max'].default_value = 1.25
    vg.inputs['To Min'].default_value = 1.0; vg.inputs['To Max'].default_value = 1.0 - vignette; vg.clamp = True; L.new(ln.outputs['Value'], vg.inputs['Value'])
    k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(sl.outputs[0], k.inputs[0]); L.new(vg.outputs[0], k.inputs[1])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    cmb = N.new('ShaderNodeCombineXYZ')
    for i in range(3): L.new(k.outputs[0], cmb.inputs[i])
    L.new(img, mul.inputs['A']); L.new(cmb.outputs[0], mul.inputs['B'])
    add = N.new('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'ADD'; add.inputs['Factor'].default_value = 1
    cg = N.new('ShaderNodeCombineXYZ')
    for i in range(3): L.new(gr.outputs['Result'], cg.inputs[i])
    L.new(mul.outputs['Result'], add.inputs['A']); L.new(cg.outputs[0], add.inputs['B'])
    res = add.outputs['Result']
    if warmth:
        wm = N.new('ShaderNodeMix'); wm.data_type = 'RGBA'; wm.blend_type = 'MULTIPLY'; wm.inputs['Factor'].default_value = 1
        wm.inputs['B'].default_value = (1 + warmth, 1, 1 - warmth, 1); L.new(res, wm.inputs['A']); res = wm.outputs['Result']
    L.new(res, out.inputs[0])
    sc.compositing_node_group = ng
    sc.render.use_compositing = True
    return ng
