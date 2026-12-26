# Starter shot for Blender (run through run.mjs, never directly).
# Copy it per shot and replace build_scene(). It sets up a 9:16 (or any) EEVEE render, a soft studio light,
# the page's colours from brand.json, a slow camera push-in, and renders PNG frames for run.mjs to encode.
import bpy, json, math, os, sys

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d=None):
    return argv[argv.index('--' + k) + 1] if '--' + k in argv else d
FRAMES, W, H = arg('frames'), int(arg('w', 1080)), int(arg('h', 1920))
FPS, SEC, PREVIEW = int(arg('fps', 30)), float(arg('sec', 4)), '--preview' in argv
BRAND = json.load(open(arg('brand'), encoding='utf-8')) if arg('brand') else {}
C = BRAND.get('colors', {})

def hex_rgba(h, a=1.0):
    h = h.lstrip('#'); r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), a)

ACCENT = hex_rgba(C.get('accent', '#F2B33D'))
BG = hex_rgba(C.get('ink', '#16181D'))

# ---- scene setup -------------------------------------------------------------
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.resolution_percentage = 50 if PREVIEW else 100
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, max(1, round(FPS * SEC))
try: sc.eevee.taa_render_samples = 8 if PREVIEW else 64
except Exception: pass
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(FRAMES, '')
sc.world = sc.world or bpy.data.worlds.new('World')
sc.world.use_nodes = True
sc.world.node_tree.nodes['Background'].inputs[0].default_value = BG
sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0.6

def material(name, rgba, rough=0.4, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = rgba; p.inputs['Roughness'].default_value = rough
    if emit:
        p.inputs['Emission Color'].default_value = rgba; p.inputs['Emission Strength'].default_value = emit
    return m

# camera with a slow push-in
bpy.ops.object.camera_add(location=(0, -6, 1.2)); cam = bpy.context.object
cam.rotation_euler = (math.radians(82), 0, 0); sc.camera = cam
cam.data.lens = 50
cam.keyframe_insert('location', frame=sc.frame_start)
cam.location = (0, -4.8, 1.05); cam.keyframe_insert('location', frame=sc.frame_end)

# key + rim light
bpy.ops.object.light_add(type='AREA', location=(-3, -3, 4)); key = bpy.context.object
key.data.energy, key.data.size = 900, 4; key.rotation_euler = (math.radians(50), 0, math.radians(-45))
bpy.ops.object.light_add(type='AREA', location=(3, 3, 2.5)); rim = bpy.context.object
rim.data.energy, rim.data.color = 600, ACCENT[:3]; rim.rotation_euler = (math.radians(-60), 0, math.radians(135))

# ---- the shot: replace this ---------------------------------------------------
def build_scene():
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    bpy.context.object.data.materials.append(material('floor', BG, rough=0.25))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.6, location=(0, 0, 0.6), segments=64, ring_count=32)
    ball = bpy.context.object; bpy.ops.object.shade_smooth()
    ball.data.materials.append(material('accent', ACCENT, rough=0.3))
    ball.scale = (0.4, 0.4, 0.4); ball.keyframe_insert('scale', frame=sc.frame_start)
    ball.scale = (1, 1, 1); ball.keyframe_insert('scale', frame=sc.frame_end)

build_scene()
bpy.ops.render.render(animation=True)
