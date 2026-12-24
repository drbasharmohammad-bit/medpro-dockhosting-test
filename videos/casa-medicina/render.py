#!/usr/bin/env python3
"""LA CASA DE MEDICINA - animated poster storming scene, rendered on GitHub Actions.
Layered parallax: clean plate + cut-out red figures walking into the lit entrance."""
import math, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from scipy import ndimage

W,H,FPS,DUR=1080,1920,30,14.0
SRC=Image.open('start-frame.jpg').convert('RGB')
SW,SH=SRC.size
a=np.asarray(SRC).astype(int); R,G,B=a[:,:,0],a[:,:,1],a[:,:,2]
red=(R>50)&(R>G*1.35)&(R>B*1.25); dark=(R<55)&(G<55)&(B<65)

def sprite(box,poly):
    x0,y0,x1,y1=box
    pm=Image.new('L',(x1-x0,y1-y0),0); ImageDraw.Draw(pm).polygon(poly,fill=255)
    pm=np.asarray(pm)>0
    m=pm&(red[y0:y1,x0:x1]|dark[y0:y1,x0:x1])
    m=ndimage.binary_closing(m,structure=np.ones((7,7)))
    m=ndimage.binary_fill_holes(m)&pm
    lab,n=ndimage.label(m); sizes=ndimage.sum(m,lab,range(1,n+1))
    m=np.isin(lab,np.argsort(sizes)[::-1][:3]+1)
    out=SRC.crop(box).convert('RGBA')
    out.putalpha(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0)))
    return out

BIG=sprite((440,660,760,1446),[(170,10),(218,55),(228,118),(288,165),(302,335),(288,475),(272,770),(202,770),(186,515),(148,770),(72,770),(58,475),(32,335),(42,168),(112,118),(128,52)])
SMALL=sprite((730,720,1010,1446),[(140,8),(182,48),(192,105),(248,150),(262,320),(250,455),(238,715),(172,715),(158,490),(122,715),(52,715),(40,455),(16,320),(24,152),(88,105),(102,45)])

def make_plate():
    plate=SRC.copy()
    plate.paste(SRC.crop((300,540,880,650)).resize((570,110)),(440,640))
    plate.paste(SRC.crop((1030,790,1280,1045)).resize((570,255)),(440,790))
    plate.paste(SRC.crop((0,1040,460,1446)).resize((570,406)),(440,1040))
    plate.paste(SRC.crop((300,650,560,790)).resize((200,140)),(440,650))
    plate.paste(SRC.crop((1010,738,1280,782)).resize((370,44)),(640,738))
    d=ImageDraw.Draw(plate,'RGBA')
    d.rectangle([640,782,1010,794],fill=(255,176,92,120))
    for i in range(30):
        d.rectangle([640,794+i,1010,795+i],fill=(255,180,90,int(60*(1-i/30))))
    d.rectangle([440,1094,1010,1110],fill=(205,205,195,120))
    for x in range(460,1010,92):
        d.rectangle([x,1094,x+46,1110],fill=(18,68,48,160))
    return plate
PLATE=make_plate()

# logo from poster bottom, screen-blended via luminance mask
poster=Image.open('poster.webp').convert('RGB')
logo=poster.crop((320,1395,960,1705))
lm=np.asarray(logo).max(axis=2).astype(np.uint8)
LOGO=logo.convert('RGBA'); LOGO.putalpha(Image.fromarray(lm))

def clamp(v,lo=0.0,hi=1.0): return max(lo,min(hi,v))
def ease(t): t=clamp(t); return t*t*(3-2*t)
def lerp(u,v,t): return u+(v-u)*t

# walkers: sprite, start feet, start height, t0, t1, phase, flip
DOOR=(860,1048)
walkers=[
 dict(img=BIG,  start=(610,1432), h0=786, t0=1.4, t1=6.2, ph=0.0, flip=False),
 dict(img=SMALL,start=(872,1438), h0=726, t0=1.7, t1=6.6, ph=2.1, flip=False),
 dict(img=SMALL,start=(500,1570), h0=760, t0=5.4, t1=10.2,ph=1.0, flip=True),
 dict(img=BIG,  start=(760,1600), h0=820, t0=6.6, t1=11.2,ph=3.4, flip=False),
 dict(img=SMALL,start=(560,1585), h0=750, t0=7.8, t1=12.0,ph=5.1, flip=False),
 dict(img=BIG,  start=(720,1610), h0=800, t0=9.0, t1=12.8,ph=0.7, flip=True),
]
for w in walkers:
    if w['flip']: w['img']=w['img'].transpose(Image.FLIP_LEFT_RIGHT)

# vignette + grain seeds
yy,xx=np.mgrid[0:H,0:W]
dist=np.sqrt(((xx-W/2)/(W*0.72))**2+((yy-H/2)/(H*0.62))**2)
VIG=np.clip(1-0.42*np.clip(dist-0.55,0,1)**1.5,0.55,1)[...,None]
rng=np.random.default_rng(7)

def frame(t):
    # camera push-in toward entrance
    ct=ease(t/DUR)
    view_w=lerp(830,665,ct); cx=lerp(695,792,ct); cy=lerp(745,715,ct)
    scale=W/view_w; view_h=H/scale
    x0=cx-view_w/2; y0=cy-view_h/2
    def T(px,py): return ((px-x0)*scale,(py-y0)*scale)
    # plate with slight parallax lag
    px0=x0+14*math.sin(t*0.5); py0=y0+8*math.sin(t*0.37+1)
    plate=PLATE.crop((int(px0),int(py0),int(px0+view_w),int(py0+view_h))).resize((W,H),Image.LANCZOS)
    img=plate.convert('RGBA')
    d=ImageDraw.Draw(img,'RGBA')
    # door glow grows as they approach, doors open
    glow=0.25+0.75*ease((t-3.5)/3.0)
    flick=0.94+0.06*math.sin(t*23)+0.03*math.sin(t*57)
    dx0,dy0=T(760,815); dx1,dy1=T(960,1045)
    # light spill on wet ground
    spill=[T(775,1045),T(945,1045),T(1030,1240),T(690,1240)]
    ov=Image.new('RGBA',(W,H),(0,0,0,0)); od=ImageDraw.Draw(ov)
    od.polygon(spill,fill=(255,176,92,int(46*glow*flick)))
    img.alpha_composite(ov.filter(ImageFilter.GaussianBlur(18))); d=ImageDraw.Draw(img,'RGBA')
    # door interior + sliding panels
    open_t=ease((t-4.2)/2.2)
    for i in range(24):
        yy0=dy0+(dy1-dy0)*i/24; yy1=dy0+(dy1-dy0)*(i+1)/24
        d.rectangle([dx0,yy0,dx1,yy1],fill=(int((52+38*glow)*(0.55+0.45*i/24)),int((36+24*glow)*(0.55+0.45*i/24)),int((22+12*glow)*(0.55+0.45*i/24)),255))
    pw=(dx1-dx0)/2*(1-open_t*0.92)
    for sx in (dx0,dx1-pw):
        d.rectangle([sx,dy0,sx+pw,dy1],fill=(12,14,18,255))
        for i in range(1,4):
            lx=sx+pw*i/4; d.line([lx,dy0,lx,dy1],fill=(84,70,52,170),width=max(2,int(3*scale)))
    d.rectangle([dx0,dy0,dx1,dy1],outline=(255,196,120,150),width=max(2,int(3*scale)))
    # walkers far-to-near
    states=[]
    for w in walkers:
        p=ease((t-w['t0'])/(w['t1']-w['t0']))
        if t<w['t0']-0.01 and w['t0']>3: continue
        feet=(lerp(w['start'][0],DOOR[0],p),lerp(w['start'][1],DOOR[1],p))
        h=lerp(w['h0'],235,p)
        alpha=1.0
        if p>0.9: alpha=clamp((1-p)/0.1)
        if w['t0']>3 and t<w['t0']+0.5: alpha*=clamp((t-w['t0'])/0.5+0.2)
        states.append((h,feet,alpha,w,p))
    for h,feet,alpha,w,p in sorted(states,key=lambda s:s[0]):
        if alpha<=0.01: continue
        walking=0<p<1
        bob=abs(math.sin(t*5.2+w['ph']))*10*(h/786) if walking else 0
        sway=math.sin(t*5.2+w['ph'])*1.6 if walking else 0
        fx,fy=T(feet[0],feet[1])
        fh=h*scale; fw=fh*w['img'].size[0]/w['img'].size[1]
        spr=w['img'].resize((max(2,int(fw)),max(2,int(fh))),Image.LANCZOS)
        if sway: spr=spr.rotate(sway,resample=Image.BILINEAR,expand=False)
        al=spr.getchannel('A').point(lambda v:int(v*alpha))
        spr.putalpha(al)
        # shadow + wet reflection
        d.ellipse([fx-fw*0.42,fy-8,fy and fx+fw*0.42,fy+16],fill=(0,0,0,int(120*alpha)))
        refl=spr.transpose(Image.FLIP_TOP_BOTTOM).resize((spr.size[0],max(2,int(spr.size[1]*0.32))),Image.BILINEAR)
        ra=refl.getchannel('A').point(lambda v:int(v*0.30))
        refl.putalpha(ra.filter(ImageFilter.GaussianBlur(3)))
        img.alpha_composite(refl,(int(fx-fw/2),int(fy+4)))
        img.alpha_composite(spr,(int(fx-fw/2),int(fy-fh-bob*scale)))
        d=ImageDraw.Draw(img,'RGBA')
    # logo reveal at end
    la=ease((t-11.8)/1.4)
    if la>0:
        lw=880; lh=int(lw*LOGO.size[1]/LOGO.size[0])
        lg=LOGO.resize((lw,lh),Image.LANCZOS)
        lg.putalpha(lg.getchannel('A').point(lambda v:int(v*la)))
        img.alpha_composite(lg,((W-lw)//2,H-lh-70))
    # grade: vignette + grain + fade in/out
    arr=np.asarray(img.convert('RGB')).astype(float)*VIG
    arr+=rng.normal(0,3.0,(H,W,1))
    fade=clamp(t/0.7)*clamp((DUR-t)/0.9)
    arr*= (0.15+0.85*fade)
    return np.clip(arr,0,255).astype(np.uint8)

def make_audio(path):
    sr=48000; n=int(sr*DUR); tt=np.arange(n)/sr
    audio=np.zeros(n)
    # tense low pulse (original synth, no copyrighted music)
    for beat in np.arange(0.4,DUR,0.92):
        i0=int(beat*sr); L=int(0.34*sr); env=np.exp(-np.arange(L)/(0.11*sr))
        audio[i0:i0+L]+=0.5*env*np.sin(2*np.pi*55*np.arange(L)/sr)
        audio[i0:i0+L]+=0.22*env*np.sin(2*np.pi*110*np.arange(L)/sr)
    # rising string-like swell
    swell=0.05*np.sin(2*np.pi*220*tt)+0.035*np.sin(2*np.pi*261.6*tt)+0.03*np.sin(2*np.pi*329.6*tt)
    audio+=swell*np.clip((tt-2)/9,0,1)*np.clip((DUR-tt)/1.5,0,1)
    # footsteps on wet ground while walking
    r=np.random.default_rng(3)
    for w in walkers:
        step=w['t0']+0.2
        while step<w['t1']-0.2:
            i0=int(step*sr); L=int(0.09*sr)
            if i0+L<n:
                noise=r.normal(0,1,L)*np.exp(-np.arange(L)/(0.03*sr))
                audio[i0:i0+L]+=0.16*noise
            step+=0.58
    audio*=0.85/max(1e-6,np.abs(audio).max())
    pcm=(audio*32767).astype('<i2')
    stereo=np.repeat(pcm[:,None],2,axis=1)
    stereo.tofile(path)

make_audio('audio.raw')
cmd=['ffmpeg','-y','-loglevel','error',
 '-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
 '-f','s16le','-ar','48000','-ac','2','-i','audio.raw',
 '-c:v','libx264','-profile:v','high','-level','4.2','-preset','medium','-crf','20',
 '-pix_fmt','yuv420p','-r',str(FPS),'-c:a','aac','-b:a','192k','-shortest',
 '-movflags','+faststart','out.mp4']
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i in range(int(FPS*DUR)):
    proc.stdin.write(frame(i/FPS).tobytes())
    if i%60==0: print('frame',i,flush=True)
proc.stdin.close(); proc.wait()
print('ffmpeg rc',proc.returncode)
sys.exit(proc.returncode)
