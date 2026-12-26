"""Build one shot of a reel from its resolved timeline JSON and render it to a JPEG frame folder.

blender -b --factory-startup --python-exit-code 1 -P blender/build_shot.py -- <timeline.json> <shot id> <out dir> [--res 720] [--samples 24] [--still t] [--save x.blend]
Item kinds and their fields are listed in blender/README.md.
"""
import bpy, json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collage_kit as K

argv = sys.argv[sys.argv.index('--') + 1:]
tl_path, shot_id, out_dir = argv[0], argv[1], argv[2]
opt = {argv[i][2:]: argv[i + 1] for i in range(3, len(argv) - 1) if argv[i].startswith('--')}
TL = json.load(open(tl_path))
SH = next(s for s in TL['shots'] if s['id'] == shot_id)
REEL = os.path.join(K.ROOT, 'shorts', TL['slug'])
res_h = int(opt.get('res', 720)); res = (round(res_h * 9 / 16 / 2) * 2 if res_h > 1000 else res_h, None)
res = {720: (720, 1280), 1080: (1080, 1920)}.get(res_h, (res_h, round(res_h * 16 / 9)))
dur = SH['end'] - SH['start']
frames = max(1, round(dur * K.FPS))
setkind = SH.get('set', 'paper')
view = SH.get('view', 'AgX' if setkind == 'gallery' else 'Standard')
sc = K.reset(frames, res, view, int(opt.get('samples', 24)))
if view == 'AgX': sc.view_settings.exposure = SH.get('exposure', 0.0)
P = lambda p: p if os.path.isabs(p) else os.path.join(REEL, p)
so = SH.get('set_opts', {})

# ---- set
if setkind == 'paper':
    K.backdrop('paper'); K.paper_light(**so.get('light', {}))
elif setkind == 'teal':
    K.backdrop('teal'); K.paper_light(strength=1.2, ambient=0.25)
elif setkind == 'ink':
    K.backdrop('ink'); K.paper_light(strength=1.0, ambient=0.2)
elif setkind == 'gallery':
    K.gallery(so.get('wall', 'plaster'), so.get('floor_z', -2.2), so.get('wainscot', True), so.get('ambient', 0.03))
    if so.get('rim', True): K.rim(so.get('rim_side', 1), energy=so.get('rim_energy', 350))
    if so.get('fill'): K.area('Fill', (-3, -6, 1.5), (0, 0, 0), so['fill'], (1.0, 0.85, 0.7), 4.0)
    if so.get('wash'): K.area('Wash', (0, -5, 4), (0, 0, 0.5), so['wash'], (1.0, 0.9, 0.8), 6.0)
elif setkind == 'void':   # frames flying through dark space (pin 2)
    K.backdrop('ink', y=6); K.world(0.02); K.area('Key', (-2, -4, 3), (0, 0, 0), 300, (1.0, .85, .7), 3)

cm = SH.get('camera', {'preset': 'drift'})
cam, tgt = K.camera(SH.get('lens', 50), SH.get('dof'))
K.camera_move(cam, tgt, cm['preset'], dur, **{k: v for k, v in cm.items() if k != 'preset'})

named = {}
for i, it in enumerate(SH.get('items', [])):
    k = it['k']; nm = it.get('name', f'{k}{i}')
    if k == 'frame':
        root, size = K.frame(P(it['img']), tuple(it.get('at', (0, -0.04, 0.4))), it.get('w', 1.4), it.get('style', 'gold'), it.get('mat', 0.12),
                             name=nm, spot_light=it.get('spot', setkind == 'gallery'), unlit=it.get('unlit', 0.15), spot_energy=it.get('spot_energy', 700), bw=it.get('bw', False))
        named[nm] = root
    elif k == 'cutout':
        ob = K.cutout(P(it['img']), tuple(it.get('at', (0, -0.05, 0))), it.get('h', 2.0), it.get('bw', True), it.get('contrast', 1.2),
                      math.radians(it.get('rot', 0)), nm, it.get('unlit', 0.55 if setkind == 'gallery' else 0.0), it.get('gain', 1.0))
        named[nm] = ob
    elif k == 'title':   # small centred serif words, locked to the camera
        named[nm] = K.screen_title(cam, it['text'], it['t0'], it.get('t1'), it.get('y', 0.0), it.get('size', 0.045), it.get('font', 'serif'),
                                   it.get('color', 'white' if setkind in ('teal', 'ink', 'void') else 'ink'), nm)
    elif k == 'text':   # type placed in the set (e.g. on the wall)
        ob, m = K.text(it['text'], tuple(it.get('at', (0, -0.05, 0))), it.get('size', 0.2), it.get('font', 'serif'), it.get('color', 'ink'), nm, it.get('align', 'CENTER'))
        if 't0' in it: K.fade(m, [(0, 0), (max(0, it['t0'] - .001), 0), (it['t0'] + .2, 1)] + ([(it['t1'] - .2, 1), (it['t1'], 0)] if it.get('t1') else []))
        named[nm] = ob
    elif k == 'tape':
        named[nm] = K.tape_label(it['text'], tuple(it.get('at', (0, -0.06, 0))), it.get('rot', -3), it.get('size', 0.13), it.get('color', 'sun'), 'ink', it.get('font', 'mono'), it.get('t0'), nm)
    elif k == 'icon':
        K.icon(it['icon'], tuple(it.get('at', (0, -0.03, 0))), it.get('s', 0.5), it.get('width', 0.012), it.get('color', 'ink'), it.get('draw'))
    elif k == 'waves':
        K.waves(tuple(it.get('at', (0, -0.03, 0))), it.get('r0', .18), it.get('step', .12), it.get('n', 4), it.get('span', 60), it.get('color', 'red'),
                it.get('width', .03), it.get('t0', 0), it.get('both', True), it.get('period', 1.2), nm, dur)
    elif k == 'route':
        K.route([tuple(p) for p in it['points']], tuple(it.get('at', (0, -0.03, 0))), it.get('width', .012), it.get('color', 'ink'), it.get('dot', 'red'), tuple(it.get('draw', (0, 1))), arc=it.get('arc', .25))
    elif k == 'slip':
        named[nm] = K.paper_slip([tuple(x) if isinstance(x, list) else x for x in it['lines']], tuple(it.get('at', (0, -0.05, 0))), it.get('w', .9),
                                 it.get('line_h', .11), it.get('size', .075), nm, it.get('rot', 0), tuple(it['total']) if it.get('total') else None)
    elif k == 'light':
        K.spot(nm, tuple(it['at']), tuple(it['aim']), it.get('energy', 600), tuple(it.get('color', (1, .86, .68))), it.get('size', 35), it.get('blend', .5))
    else:
        raise ValueError('item kind ' + k)
    ob = named.get(nm)
    if ob is not None:
        if 'fly' in it: K.fly_in(ob, it['fly']['t0'], it['fly']['t1'], it['fly']['from'], spin=tuple(it['fly'].get('spin', (25, 0, -35))))
        if 'pop' in it: K.pop_in(ob, it['pop'])
        if 'slide' in it: K.slide(ob, it['slide']['t0'], it['slide']['t1'], it['slide']['from'])

K.finish(**SH.get('film', {}))
if opt.get('save'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(opt['save']), copy=True)
os.makedirs(out_dir, exist_ok=True)
if 'still' in opt:
    sc.frame_set(max(1, min(frames, K.f(float(opt['still'])))))
    sc.render.filepath = os.path.join(out_dir, f"{shot_id}-{opt['still']}.jpg")
    bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = os.path.join(out_dir, '####')
    bpy.ops.render.render(animation=True)
print('@@JSON@@' + json.dumps({'shot': shot_id, 'frames': frames, 'out': out_dir}))
