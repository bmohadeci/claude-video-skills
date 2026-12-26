"""Run with uv run --with pillow --with numpy python anim/build.py"""
from pathlib import Path
from math import cos, sin, pi
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parent
LAYERS = OUT.parent / "layers"
W, H, FPS = 1080, 1920, 24
plate = Image.open(LAYERS / "plate.png").convert("RGB")
s = W / plate.width
height = round(plate.height*s)
top = H-height
bg = Image.new("RGB", (W,H))
art = plate.resize((W,height), Image.Resampling.LANCZOS)
bg.paste(art,(0,top))
# Continue the paper texture at the boundary and gently cool the upper sky.
strip = np.asarray(art)[:top].astype(np.float32)[::-1]
mean = strip[-12:].mean(axis=(0,1))
u = np.linspace(1,0,top)[:,None,None]
sky = strip + u*(mean-strip.mean(axis=1,keepdims=True)-[8,5,2])
bg.paste(Image.fromarray(np.clip(sky.round(),0,255).astype('uint8')))

box = (135,540,710,1460)
def cel(name):
    im = Image.open(LAYERS/name).convert("RGBA").resize(plate.size)
    return im.crop(box).convert("RGBa")

a,b = cel("waiter.png"),cel("waiter_b.png")
poses = a,Image.blend(a,b,.5),b
rng = np.random.default_rng(281)
angles = np.arange(3)*2*pi/3 + rng.uniform(-.28,.28,3)
boil = np.stack([np.cos(angles),np.sin(angles)],1)*rng.uniform(.32,.58,(3,1))

def lettering(words,file,size):
    font = ImageFont.truetype("C:/Windows/Fonts/"+file,size*3)
    l,t,r,d = font.getbbox(words)
    mask = Image.new("L",(r-l,d-t))
    ImageDraw.Draw(mask).text((-l,-t),words,font=font,fill=255)
    return mask.resize((round(mask.width/3),round(mask.height/3)), Image.Resampling.LANCZOS)

mask = lettering("WHY THE HOLE?","ariblk.ttf",92)
mask = mask.resize((round(mask.width*.84),mask.height),Image.Resampling.LANCZOS)
title = Image.new("RGBA",(mask.width+32,mask.height+32))
title.paste((31,46,54,155),(16,18),mask.filter(ImageFilter.GaussianBlur(2)))
# Blur with padding so shadow also extends outside letter bounds.
alpha = Image.new("L",title.size)
alpha.paste(mask,(16,18))
title.putalpha(alpha.filter(ImageFilter.GaussianBlur(2)).point(lambda x:x*.62))
title.paste("white",(16,16,16+mask.width,16+mask.height),mask)
mask = lettering("it's not decoration.","georgiaz.ttf",64)
label = Image.new("RGB",(mask.width+56,mask.height+30),"#F4D03F")
label.paste("black",(28,15,28+mask.width,15+mask.height),mask)

def clamp(x):
    return min(1,max(0,x))

def render(i):
    t = i/FPS
    z = 1+.015*(1-cos(pi*i/119))
    cx,cy = 565,1120
    frame = bg.transform((W,H),Image.Transform.AFFINE,
        (1/z,0,cx*(1-1/z),0,1/z,cy*(1-1/z)),Image.Resampling.BICUBIC)
    # A and B holds flank one two-frame mixed exposure in the 12 Hz change.
    tick = (i-36)//2
    pose = poses[0 if tick<5 else 1 if tick==5 else 2]
    dx,dy = boil[(i//3)%3]
    dy += 4*sin(pi*clamp((t-2.6)/.3))**2
    breath = 1+.004*sin(2*pi*t/2.5)
    sx,sy = s*z,s*z*breath
    x = cx+(box[0]*s-cx)*z+dx
    y = cy+(top+1434*s-cy)*z+(box[1]-1434)*sy+dy
    # Fixed destination bounds keep the transform subpixel accurate.
    fg = pose.transform((680,1060),Image.Transform.AFFINE,
        (1/sx,0,(110-x)/sx,0,1/sy,(720-y)/sy),Image.Resampling.BICUBIC).convert("RGBA")
    frame.paste(fg,(110,720),fg)
    if t>=.2:
        k = clamp((t-.2)/.25)-1
        scale = 1+.1*(3.4*k**3+2.4*k**2)
        text = title.resize(tuple(round(v*scale) for v in title.size),Image.Resampling.LANCZOS)
        frame.paste(text,((W-text.width)//2,260-text.height//2),text)
    if t>=.5:
        target = (W-label.width)//2
        frame.paste(label,(round(target-(target+label.width)*(1-clamp((t-.5)/.3))**3),325))
    light = .015*sin(2*pi*.3*t)
    lut = [round(min(255,j*(1+light*w))) for w in (1.1,1,.7) for j in range(256)]
    rgb = np.asarray(frame.point(lut),dtype=np.int16)
    noise = rng.standard_normal((H,W),dtype=np.float32)
    rgb += np.rint(noise*3.825).astype(np.int16)[:,:,None]
    return rgb.clip(0,255).astype(np.uint8).tobytes()

if __name__ == "__main__":
    movie = OUT/"test.mp4"
    cmd = ["ffmpeg","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24",
           "-s","1080x1920","-r","24","-i","-","-an","-c:v","libx264","-crf","18",
           "-pix_fmt","yuv420p","-movflags","+faststart",str(movie)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for i in range(120):
            proc.stdin.write(render(i))
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError("Encoding failed")
    indices = [round(t*FPS) for t in (0,1,1.75,2.25,3,4.9)]
    select = "+".join(f"eq(n\\,{n})" for n in indices)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",str(movie),"-vf",
        f"select={select},scale=270:480:flags=lanczos,tile=6x1","-frames:v","1",
        "-q:v","2",str(OUT/"frames.jpg")],check=True)
