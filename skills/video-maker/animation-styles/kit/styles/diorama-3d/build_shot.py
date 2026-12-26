"""Build one diorama scene from scratch and render it to a numbered JPG frame folder.

blender -b --factory-startup --python-exit-code 1 -P build_shot.py -- --scene cove --dur 4 --out sample/cove-frames [--res 1080|540] [--tag '$35|a night'] [--tag-t 2.0] [--samples 40] [--still t] [--save x.blend]

Writes ceil(dur*30)+2 frames, 0001.jpg, 0002.jpg ... at 1080x1920. --res 540 renders at 540x960 (about 4x faster)
and upscales each frame to 1080x1920 with ffmpeg (lanczos), so the frames page always gets full-size frames.
--still t renders just one frame at t seconds to <out>/still.jpg (for checks). --tag: price-tag text, '|' splits the
big line from the small one; '' turns the tag off. A reel adds its own scenes as functions in a reel file (see STYLE.md).
"""
import bpy, math, os, sys, subprocess, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import diorama_kit as D

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = {}
i = 0
while i < len(argv):
    if argv[i].startswith('--'):
        k = argv[i][2:]
        if i + 1 < len(argv) and not argv[i + 1].startswith('--'): opt[k] = argv[i + 1]; i += 2
        else: opt[k] = '1'; i += 1
    else: i += 1

SCENE = opt.get('scene', 'cove'); DUR = float(opt.get('dur', 4.0)); OUT = os.path.abspath(opt.get('out', f'sample/{SCENE}-frames'))
RES = int(opt.get('res', 1080)); SAMPLES = int(opt.get('samples', 40 if RES >= 1080 else 32))
FRAMES = math.ceil(DUR * D.FPS) + 2
TAG_T = float(opt.get('tag-t', 2.0))


def tag_lines(default):
    s = opt.get('tag', default)
    return tuple(x for x in s.split('|') if x) if s else ()


# ================================================================= scenes
def scene_cove():
    """Cover shot: a limestone cove on a puck plinth. Karsts at the back, a crescent beach at the front-left, a lagoon that
    opens to the plinth edge at the front-right (water cross-section), a long-tail boat crossing, a walker on the beach,
    a bungalow, palms, a flag, clouds drifting in the blurred sky (the hook zone), and the price sign popping at TAG_T."""
    R = 1.2; WL = 0.0
    D.world_gradient(strength=0.5); D.golden_sun(azimuth=-35, elevation=17, strength=3.0)
    D.rim_light((2.2, 2.8, 2.2), 120)
    cx, cy = 0.12, -0.02

    def sdf(x, y):
        el = (math.hypot((x - cx) / 0.72, (y - cy) / 0.56) - 1) * 0.6
        a = math.radians(-38); ex, ey = cx + 2 * math.cos(a), cy + 2 * math.sin(a)
        px, py = x - cx, y - cy; dx, dy = ex - cx, ey - cy
        h = max(0, min(1, (px * dx + py * dy) / (dx * dx + dy * dy)))
        ch = math.hypot(px - dx * h, py - dy * h) - 0.34
        return min(el, ch)

    def hf(x, y):
        s = sdf(x, y)
        if s < 0:
            return 0.035 * (1 - D.smooth(0, 0.07, -s)) - 0.30 * D.smooth(0.02, 0.38, -s)
        back = D.smooth(-0.2, 0.7, y + 0.25 * x)
        return 0.035 + 0.035 * D.smooth(0, 0.25, s) + 0.2 * back * D.smooth(0.12, 0.5, s) + 0.012 * math.sin(9 * x + 4 * y) * D.smooth(0.05, 0.3, s)

    def cf(x, y, z):
        if z < WL - 0.005:
            d = min(1, -z / 0.3)
            return D.lerpc('seabed_shallow', 'seabed_mid', D.smooth(0, 0.35, d)) if d < 0.4 else D.lerpc('seabed_mid', 'seabed_deep', D.smooth(0.35, 1, d))
        if z < 0.078 or y + 0.3 * x < -0.3: return 'sand' if (int(x * 37 + y * 23) % 5) else 'sand_dark'
        return 'grass' if (int(x * 29 - y * 31) % 4) else 'grass_dark'

    D.plinth(R + 0.18, 0.3, 14, top=-0.62)
    land, rim = D.terrain('Land', R, hf, cf, rings=24, seg=72, seed=11)
    D.strata_wall('Strata', rim, base=-0.62, water_level=WL)
    D.water('Water', R, WL, seed=5)

    for n, (a, rr, h, r) in enumerate(((95, 0.86, 1.65, 0.27), (128, 0.92, 1.2, 0.23), (62, 0.94, 1.05, 0.22), (158, 0.95, 0.82, 0.2), (30, 1.0, 0.72, 0.19), (110, 0.62, 0.62, 0.15))):
        x, y = rr * math.cos(math.radians(a)), rr * math.sin(math.radians(a))
        D.karst(f'Karst{n}', (x, y, hf(x, y) - 0.02), h, r, seed=40 + n)
    D.bushes('Jungle', hf, lambda x, y, z: z > 0.085 and y + 0.3 * x > -0.25 and math.hypot(x, y) < 1.14, n=80, seed=8, size=(0.05, 0.12))
    D.bushes('Scrub', hf, lambda x, y, z: 0.05 < z <= 0.09 and y > -0.3 and math.hypot(x, y) < 1.12, n=10, seed=9, size=(0.03, 0.06))
    D.karst('Stack', (0.78, -0.22, -0.2), 0.62, 0.14, seed=77, seg=7, tufts=3)

    D.hut('Bungalow', (-0.66, 0.1, hf(-0.66, 0.1)), w=0.38, d=0.32, h=0.2, rot=math.radians(-18))
    for n, (x, y, h, lean, ph) in enumerate(((-1.0, -0.12, 0.44, (-0.12, -0.02), 0.0), (-0.86, -0.46, 0.38, (-0.1, -0.08), 1.3),
                                              (-0.5, 0.4, 0.5, (0.05, 0.1), 2.1), (0.62, 0.58, 0.4, (-0.08, -0.1), 0.7), (-0.1, 0.7, 0.36, (0.1, 0.0), 2.8))):
        D.palm(f'Palm{n}', (x, y, hf(x, y) - 0.005), h, lean, seed=n + 3, phase=ph)
    D.lounger('Lounger0', (-0.68, -0.6, hf(-0.68, -0.6)), rot=math.radians(20), color='tang')
    D.lounger('Lounger1', (-0.82, -0.52, hf(-0.82, -0.52)), rot=math.radians(28), color='cobalt')
    D.umbrella('Umbrella0', (-0.76, -0.62, hf(-0.76, -0.62)), colors=('tang', 'paper'), phase=0.4)
    kay = D.blob('Kayak', 0.1, (0.12, -0.84, hf(0.12, -0.84) + 0.012), D.mat('sun', .5, .4), seed=4, jit=0.04, scale=(1.4, 0.32, 0.18))
    kay.rotation_euler = (0, 0, 0.5)
    D.box('Towel', 0.09, 0.15, 0.004, (-0.5, -0.86, hf(-0.5, -0.86)), D.mat('cobalt', .9), rot=(0, 0, 0.3))
    D.flag('Flag', (-0.92, 0.25, hf(-0.92, 0.25)), h=0.4, color='tang')
    for n, (x, y, z, s, dr) in enumerate(((1.05, 3.2, 2.2, 0.42, -0.05), (-1.3, 4.6, 2.2, 0.55, 0.03), (1.9, 3.8, 1.8, 0.36, 0.05))):
        D.cloud(f'Cloud{n}', (x, y, z), s, seed=n + 1, drift=dr)

    # long-tail boat crossing the lagoon from the karsts toward the open edge
    boat = D.longtail_boat('Boat', L=0.42)
    D.wake('Wake', boat, L=0.42)
    driver = D.person('Driver', (-0.19, 0, 0.03), h=0.09, shirt='paper', shorts='ink', hat='straw')
    driver['root'].parent = boat; driver['root'].rotation_euler = (0, 0, math.pi / 2)
    p0, p1 = (-0.25, 0.28), (0.75, -0.55)
    hd = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    D.animate(boat, 'location', lambda t: (D.lerp(p0[0], p1[0], t / (DUR + 1.2)), D.lerp(p0[1], p1[1], t / (DUR + 1.2)), 0.008 * math.sin(5.2 * t)))
    D.animate(boat, 'rotation_euler', lambda t: (0.05 * math.sin(4.1 * t + 1), 0.04 * math.sin(3.3 * t), hd + 0.03 * math.sin(1.4 * t)))

    # beach walker in a straw hat
    walker = D.person('Walker', (0, 0, 0), h=0.16, shirt='sun', shorts='cobalt', hat='straw')
    w0, w1 = (-0.18, -0.86), (-0.58, -0.72)
    wh = math.atan2(w1[1] - w0[1], w1[0] - w0[0]) + math.pi / 2
    def wpath(t):
        u = t / DUR; x, y = D.lerp(w0[0], w1[0], u), D.lerp(w0[1], w1[1], u)
        return (x, y, wh)
    walker['root'].location.z = hf(-0.38, -0.79)
    D.walk(walker, wpath, speed_hz=1.7, swing=0.6)

    sign = None
    lines = tag_lines('$35|a night')
    if lines:
        sx, sy = -0.17, -0.22
        sign, brd = D.price_sign('Tag', (sx, sy, hf(sx, sy)), lines, rot_z=math.radians(-6), post_h=0.36, width=0.78, size=0.26, t0=TAG_T)
    cam, pivot, tgt = D.tilt_shift_camera(lens=float(opt.get('lens', 58)), fstop=float(opt.get('fstop', 0.12)), target=(0, 0, 0.12), focus=(-0.17, -0.25, 0.45), shift_y=0.13)
    D.camera_move(cam, pivot, 'orbit', DUR, dist=float(opt.get('dist', 8.6)), elev=36, az0=-14, az1=4)
    return sign


def scene_cafe():
    """A beach café on a square plinth: deck with striped parasols, a remote worker typing at a laptop, a waiter
    carrying a tray, a thatched bar with string lights, palms, sea at the back, and a scooter crossing the front road."""
    R = 1.15; WL = 0.0
    D.world_gradient(strength=0.55); D.golden_sun(azimuth=-20, elevation=20, strength=2.7)
    D.rim_light((-2.4, 2.6, 2.0), 110)

    def hf(x, y):
        if y > 0.35:   # beach sloping into the sea
            s = y - 0.35
            return 0.04 - 0.36 * D.smooth(0.08, 0.6, s) + 0.01 * math.sin(7 * x)
        return 0.04

    def cf(x, y, z):
        if z < WL - 0.005:
            d = min(1, -z / 0.3)
            return D.lerpc('seabed_shallow', 'seabed_mid', D.smooth(0, 0.35, d)) if d < 0.4 else D.lerpc('seabed_mid', 'seabed_deep', D.smooth(0.35, 1, d))
        if y < -0.82: return 'road'
        if y < -0.74: return 'paper'
        return 'sand' if (int(x * 37 + y * 23) % 5) else 'sand_dark'

    D.plinth(R + 0.12, 0.3, square=True, top=-0.62)
    land, rim = D.terrain('Land', R, hf, cf, rings=22, seg=64, seed=21, square=True, jit=0.25)
    D.strata_wall('Strata', rim, base=-0.62, water_level=WL)
    D.water('Water', R, WL, seed=9, square=True)
    # road dashes
    for i in range(6): D.box(f'Dash{i}', 0.12, 0.018, 0.004, (-1.0 + i * 0.4, -0.985, 0.04), D.mat('paper', .7))

    # deck
    D.box('Deck', 1.3, 0.85, 0.035, (-0.05, -0.12, 0.04), D.mat('wood'))
    for i in range(9): D.box(f'Plank{i}', 0.006, 0.85, 0.002, (-0.68 + i * 0.16, -0.12, 0.075), D.mat('wood_dark'))
    top = 0.075
    # bar hut at the back-right of the deck
    bar = D.hut('Bar', (0.38, 0.12, top - 0.06), w=0.42, d=0.26, h=0.14, wall='wood', rot=0.0, stilts=0.06)
    D.box('Counter', 0.46, 0.06, 0.1, (0.38, -0.04, top), D.mat('paper', .8))
    for i, c in enumerate(('tang', 'sun', 'cobalt', 'leaf')):
        D.cyl(f'Bottle{i}', 0.008, 0.035, 6, (0.22 + i * 0.06, -0.04, top + 0.1), D.mat(c, .3, .5))
    D.string_lights('Lights', (-0.68, -0.52, 0.34), (0.15, -0.0, 0.33), n=10)
    D.string_lights('Lights2', (-0.68, -0.52, 0.34), (-0.68, 0.26, 0.3), n=8)
    D.cyl('LightPole0', 0.006, 0.3, 5, (-0.68, -0.52, top), D.mat('wood_dark'))
    D.cyl('LightPole1', 0.006, 0.26, 5, (-0.68, 0.26, top), D.mat('wood_dark'))

    def table(n, x, y, umb=None):
        D.cyl(f'T{n}_leg', 0.008, 0.095, 5, (x, y, top), D.mat('ink', .6))
        D.cyl(f'T{n}_top', 0.085, 0.01, 10, (x, y, top + 0.095), D.mat('paper', .7))
        if umb: D.umbrella(f'U{n}', (x, y, top), r=0.2, h=0.34, colors=umb, phase=n * 1.3)
        return top + 0.105
    t_y = table(0, -0.24, -0.4)                      # the worker's table: no parasol, so the camera sees him
    g_y = table(1, 0.25, -0.42)                      # a guest at the front-right table, also without a parasol
    table(2, -0.5, 0.1, ('sun', 'paper'))
    table(3, -0.12, 0.14, ('tang', 'paper'))
    for n, (x, y) in enumerate(((-0.4, 0.1), (-0.02, 0.16))):
        D.box(f'Chair{n}', 0.055, 0.055, 0.05, (x, y, top), D.mat('wood_dark'))
    D.cyl('Glass0', 0.011, 0.032, 6, (0.23, -0.44, g_y), D.mat('tang', .2, .6))
    D.cyl('Glass1', 0.011, 0.032, 6, (-0.52, 0.08, top + 0.105), D.mat('leaf', .2, .6))
    D.cyl('Glass2', 0.011, 0.032, 6, (-0.1, 0.12, top + 0.105), D.mat('sun', .2, .6))
    guest = D.person('Guest', (0.35, -0.42, 0), h=0.16, shirt='sun', shorts='ink', hat='straw', heading=-math.pi / 2)
    guest['root'].location.z = top + 0.055 - 0.45 * 0.16
    D.box('GuestSeat', 0.06, 0.06, 0.05, (0.35, -0.42, top), D.mat('wood_dark'))
    D.sit(guest, typing=False)
    D.animate(guest['armR'], 'rotation_euler', lambda t: (-1.2 - 0.5 * max(0, math.sin(2 * math.pi * 0.45 * t)), 0, -0.25))   # lifts the drink
    D.animate(guest['armL'], 'rotation_euler', lambda t: (-0.9, 0, 0.1))
    D.animate(guest['head'], 'rotation_euler', lambda t: (0.0, 0, 0.25 * math.sin(2 * math.pi * 0.35 * t)))

    # the remote worker: seated left of table 0, facing +X toward the open laptop
    wx, wy = -0.35, -0.4
    worker = D.person('Worker', (wx, wy, 0), h=0.16, shirt='paper', shorts='cobalt', hair='hair', heading=math.pi / 2)
    worker['root'].location.z = top + 0.055 - 0.45 * 0.16
    D.box('Seat', 0.06, 0.06, 0.05, (wx, wy, top), D.mat('wood_dark'))
    D.sit(worker, typing=True)
    lap = D.empty('Laptop', (-0.235, wy, t_y), rot=(0, 0, -math.pi / 2))
    D.box('LapBase', 0.075, 0.055, 0.004, (0, 0, 0), D.mat('metal', .35, .5), parent=lap)
    scr = D.box('LapScreen', 0.075, 0.004, 0.052, (0, 0.027, 0.002), D.mat('metal', .35, .5), parent=lap); scr.rotation_euler = (-0.28, 0, 0)
    gl = D.box('LapGlow', 0.066, 0.002, 0.044, (0, 0.0245, 0.006), D.mat('screen', .3, emit=1.5), parent=lap); gl.rotation_euler = (-0.28, 0, 0)
    D.cyl('Coffee', 0.012, 0.022, 7, (-0.21, -0.46, t_y), D.mat('white', .5))

    # waiter carrying a tray from the bar toward the tables
    waiter = D.person('Waiter', (0, 0, top), h=0.16, shirt='ink', shorts='ink', hair='hair')
    tray = D.empty('Tray', (0, -0.04, 0.12), waiter['armR'])
    D.cyl('TrayDisc', 0.035, 0.004, 10, (0, 0, 0), D.mat('metal', .3, .6), parent=tray)
    D.cyl('TrayGlass', 0.008, 0.025, 6, (0.01, 0, 0.004), D.mat('sun', .2, .6), parent=tray)
    a0, a1 = (0.3, -0.08), (-0.08, -0.26)
    hd = math.atan2(a1[1] - a0[1], a1[0] - a0[0]) + math.pi / 2
    D.walk(waiter, lambda t: (D.lerp(a0[0], a1[0], t / DUR), D.lerp(a0[1], a1[1], t / DUR), hd), speed_hz=1.6, swing=0.5)
    D.animate(waiter['armR'], 'rotation_euler', lambda t: (-1.5, 0, 0.2))   # tray arm held forward
    tray.location = (0, 0, -0.33 * 0.16)

    # beach life at the back
    stroller = D.person('Stroller', (0, 0, 0), h=0.15, shirt='tang', shorts='paper', hat='straw')
    stroller['root'].location.z = hf(0.0, 0.45)
    b0, b1 = (1.0, 0.52), (0.62, 0.46)
    bh = math.atan2(b1[1] - b0[1], b1[0] - b0[0]) + math.pi / 2
    D.walk(stroller, lambda t: (D.lerp(b0[0], b1[0], t / DUR), D.lerp(b0[1], b1[1], t / DUR), bh), speed_hz=1.5, swing=0.5)
    sunbather = D.person('Sunbather', (-0.25, 0.47, hf(-0.25, 0.47) + 0.03), h=0.14, shirt='cobalt', shorts='cobalt', heading=0.2)
    sunbather['root'].rotation_euler = (-math.pi / 2 + 0.25, 0, 0.2)
    D.wave_arm(sunbather, 'R')
    for n, (x, y) in enumerate(((-0.68, -0.52), (0.58, -0.52), (-0.68, 0.28), (0.6, 0.28))):
        D.cyl(f'Pot{n}', 0.035, 0.05, 7, (x, y, top), D.mat('tang', .8), r_top=0.045)
        D.blob(f'Plant{n}', 0.06, (x, y, top + 0.09), D.mat('leaf', .9), seed=n + 50, scale=(1, 1, 1.2))
    D.bushes('DeckBush', hf, lambda x, y, z: (abs(x + 0.05) > 0.72 or y > 0.32) and y < 0.38 and -0.7 < y and abs(x) < 1.08, n=26, seed=31, size=(0.04, 0.08))
    for n, (x, y, h, lean, ph) in enumerate(((0.85, 0.3, 0.58, (-0.08, 0.06), 0.3), (0.4, 0.6, 0.5, (0.06, 0.1), 1.7), (-0.9, 0.4, 0.56, (0.1, 0.04), 2.5),
                                              (-0.95, -0.4, 0.5, (0.08, -0.05), 0.9), (0.95, -0.3, 0.46, (-0.1, -0.02), 2.0))):
        D.palm(f'Palm{n}', (x, y, hf(x, y) - 0.005), h, lean, seed=n + 13, phase=ph)
    D.lounger('Lounger0', (-0.25, 0.48, hf(-0.25, 0.48)), rot=0.2, color='tang')
    D.lounger('Lounger1', (0.05, 0.5, hf(0.05, 0.5)), rot=-0.1, color='cobalt')
    D.umbrella('BeachU', (-0.1, 0.52, hf(-0.1, 0.52)), r=0.14, h=0.22, colors=('cobalt', 'paper'), phase=2.2)
    D.flag('Flag', (0.88, -0.45, top - 0.035), h=0.36, color='cobalt')
    boat = D.longtail_boat('Boat', L=0.36, canopy='tang')
    D.animate(boat, 'location', lambda t: (D.lerp(0.9, 0.2, t / (DUR + 3)), 0.98, 0.006 * math.sin(5 * t)))
    D.animate(boat, 'rotation_euler', lambda t: (0.05 * math.sin(4 * t), 0.03 * math.sin(3 * t), math.pi))
    for n, (x, y, z, s, dr) in enumerate(((0.9, 3.4, 1.35, 0.4, -0.05), (-0.8, 4.0, 1.75, 0.5, 0.05))):
        D.cloud(f'Cloud{n}', (x, y, z), s, seed=n + 5, drift=dr)

    # scooter crossing the front road
    sco, wheels = D.scooter('Scooter', 'tang')
    rider = D.person('Rider', (-0.045, 0, 0.1 - 0.45 * 0.12 + 0.01), h=0.12, shirt='cobalt', shorts='ink', hat='cap')
    rider['root'].parent = sco; rider['root'].rotation_euler = (0, 0, math.pi / 2)
    for s in ('hipL', 'hipR'): rider[s].rotation_euler = (-1.3, 0, 0)
    for s in ('armL', 'armR'): rider[s].rotation_euler = (-1.2, 0, 0)
    D.animate(sco, 'location', lambda t: (D.lerp(-1.02, 0.98, t / DUR), -0.93, 0.04 + 0.003 * abs(math.sin(14 * t))))
    for w in wheels: D.animate(w, 'rotation_euler', lambda t: (math.pi / 2, -t * 2.0 / DUR / 0.028, 0))   # wheels roll at the scooter's speed

    cam, pivot, tgt = D.tilt_shift_camera(lens=float(opt.get('lens', 58)), fstop=float(opt.get('fstop', 0.12)), target=(-0.05, -0.12, 0.12), focus=(-0.2, -0.35, 0.17), shift_y=0.1)
    D.camera_move(cam, pivot, 'push', DUR, dist=5.3, elev=33, dist0=5.7, dist1=4.95, az0=-27, az1=-18)
    if opt.get('tag'):
        sign, brd = D.price_sign('Tag', (0.55, -0.45, top), tag_lines(''), rot_z=math.radians(-15), post_h=0.36, width=0.6, size=0.2, t0=TAG_T)
        return sign
    return None


SCENES = {'cove': scene_cove, 'cafe': scene_cafe}

# ================================================================= build + render
if SCENE not in SCENES: raise SystemExit(f'unknown scene {SCENE}; have {sorted(SCENES)}')
res = (1080, 1920) if RES >= 1080 else (540, 960)
sc = D.reset(FRAMES, res, SAMPLES, view=opt.get('view', 'Standard'), look=opt.get('look', 'None'), exposure=float(opt.get('exp', 0)))
sign = SCENES[SCENE]()
if opt.get('post', '1') != '0': D.tilt_shift_post()

if sign is not None:   # report where the tag lands on screen (rule: between y 520 and 1280 px at 1920 high)
    board = bpy.data.objects['Tag_board']; sc.frame_set(FRAMES)
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    ys = [(1 - world_to_camera_view(sc, sc.camera, board.matrix_world @ Vector(c)).y) * 1920 for c in board.bound_box]
    print(f'@@TAG board y {min(ys):.0f}..{max(ys):.0f} px (of 1920) at the last frame')

if opt.get('save'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(opt['save']))
os.makedirs(OUT, exist_ok=True)
if 'still' in opt:
    sc.frame_set(D.frame_of(float(opt['still'])))
    sc.render.filepath = os.path.join(OUT, 'still.jpg'); bpy.ops.render.render(write_still=True)
else:
    for f in glob.glob(os.path.join(OUT, '*.jpg')): os.remove(f)
    D.render_frames(OUT)
    if res[0] != 1080:
        for f in sorted(glob.glob(os.path.join(OUT, '[0-9][0-9][0-9][0-9].jpg'))):
            tmp = f + '.up.jpg'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', 'scale=1080:1920:flags=lanczos', '-q:v', '2', tmp], check=True)
            os.replace(tmp, f)
    print(f'@@DONE {len(glob.glob(os.path.join(OUT, "*.jpg")))} frames -> {OUT}')
