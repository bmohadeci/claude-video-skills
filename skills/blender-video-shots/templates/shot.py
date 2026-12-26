# Starter shot for blender-video-shots. Copy to <project>/ai/<name>/shot.py and replace build().
# Run:  node "<skill>/shoot.mjs" shot.py stills --stills 1 --quality draft     (look, fix, repeat)
#       node "<skill>/shoot.mjs" shot.py out.mp4 --quality final --sec 4 --save shot.blend
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.expanduser('~'), '.claude', 'skills', 'blender-video-shots', 'lib'))
import hero as H
import bpy, bmesh
from mathutils import Vector, noise

H.setup(look='product')            # 'macro' food/nature, 'product' objects/metal, 'diagram'

def build():
    """Build the subject at REAL size (metres). Return the hero object."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=0.05)
    o = bpy.context.object; H.smooth(o)
    m = H.principled('subject', '#C9A227', rough=0.35, metal=1.0)
    H.rough_breakup(m, 0.25, 0.45, 200); H.micro_bump(m, 0.1, 400, 0.0002)
    H.assign(o, m)
    return o

hero = build()
H.settle([hero], seed=1)                       # natural rest + real contact
H.slate('#34322F', size=2, feature=0.01)       # or H.table(), H.sweep(color=...)
lo, hi, c, rad = H.bounds(hero)
H.studio('product', center=c, scale=hi.z - lo.z)
cam = H.camera(lens=85, target=c, dist=rad * 7, height=rad * 2, side=rad * 1.5, sharp=rad * 2, place=(0.5, 0.62))
H.push_in(cam, 0.88)
H.grade()
H.render()
