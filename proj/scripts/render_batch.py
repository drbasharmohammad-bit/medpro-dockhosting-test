#!/usr/bin/env python3
"""Render approved JSONL content into reels.
Gate: only status=approved rows; caller must have run independent review.
Audio: approved girl voice via /opt/hatch/bin/tts speed 128, one call/video,
cached by script hash. Visual: one of 90 scene loops + per-segment overlays
(title, keyword chips, caption, source card on outro). 720x1280@30 H264."""
import argparse, concurrent.futures, hashlib, json, os, re, subprocess, sys, threading
from PIL import Image, ImageDraw, ImageFont

ROOT=os.environ.get("MEDPRO_ROOT",os.path.expanduser("~/workspace/youtube-ai-shortcut/2000-videos-20261219"))
FB=os.environ.get("THMANYAH_BOLD",os.path.expanduser("~/workspace/medpro-watani/repo/app/src/main/res/font/thmanyahsans_bold.otf"))
FR=os.environ.get("THMANYAH_REGULAR",os.path.expanduser("~/workspace/medpro-watani/repo/app/src/main/res/font/thmanyahsans_regular.otf"))
W,H=720,1280
MAROON=(96,20,36); MAR2=(140,32,52); GOLD=(216,164,65); PAPER=(252,247,235)
INK=(42,26,24); RED=(205,52,58); TEAL=(42,140,140)
OUTRO="اشْتَرِكُوا بِالْقَنَاةِ، لَا تَنْسَوْا تَشْتَرِكُوا بِالْقَنَاةِ، وَتَابِعُوا قَنَاةَ مِيدْ بْرُو."
_F={}
def F(s,b=True):
    k=(s,b)
    if k not in _F:_F[k]=ImageFont.truetype(FB if b else FR,s)
    return _F[k]
def clean(s): return re.sub(r'[\u064b-\u0652]','',s)
def txt(d,xy,s,size,color=INK,anchor="mm"):
    d.text(xy,s,font=F(size),fill=color,anchor=anchor,direction="rtl",language="ar")
def wrap(d,s,size,maxw):
    lines=[];cur=""
    for w in s.split():
        t=(cur+" "+w).strip()
        if d.textlength(t,font=F(size))<=maxw or not cur:cur=t
        else:lines.append(cur);cur=w
    if cur:lines.append(cur)
    return lines
def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries",
        "format=duration","-of","csv=p=0",p]))
TOOLS=("Remotion MotionCanvas Revideo GSAP Three Babylon Pixi Matter Phaser ECharts "
"D3 Lottie Rive Tone Manim MoviePy OpenCV Whisper yt-dlp Anime Motion Framer Popmotion "
"ReactSpring Theatre Lenis Splitting Confetti Mojs Vivus RoughNotation ReactThreeFiber Drei "
"p5 Konva Fabric Paper Two Zdog RoughJS SVGjs Raphael Kaplay Chart Vega VegaLite Plot "
"DeckGL Leaflet MapLibre XYFlow Howler WaveSurfer html2canvas domToImage mediabunny mp4box "
"ffmpegWasm recordrtc gifjs puppeteer PyAV SceneDetect edgeTTS Piper Pedalboard pydub "
"SoundFile CairoSVG scikitImage Plotly Bokeh Altair Seaborn NetworkX ReportLab fpdf2 qrcode "
"svgwrite arabicReshaper bidi fontTools uharfbuzz pygame ModernGL").split()

def overlay(row,seg_idx,total_segs,path):
    img=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(img,"RGBA")
    title=row["title"] if seg_idx<4 else "تابع قناة ميد برو"
    # header
    d.rounded_rectangle([56,46,664,150],radius=26,fill=MAROON+(245,))
    lines=wrap(d,clean(title),38,560)[:2]
    for i,line in enumerate(lines):
        txt(d,(360,98+(i-(len(lines)-1)/2)*44),line,38,(255,255,255))
    d.rounded_rectangle([548,162,664,202],radius=12,fill=PAPER+(245,),outline=GOLD,width=3)
    txt(d,(606,182),"ميد برو",23,MAROON)
    d.rounded_rectangle([56,162,250,202],radius=12,fill=PAPER+(235,),outline=GOLD,width=2)
    txt(d,(153,182),clean(row.get("subject_ar",""))[:22],21,MAROON)
    if seg_idx<4:
        # keyword chips (specific content) across scene top/bottom
        kws=[clean(k) for k in row["keywords"][seg_idx]][:3]
        positions=[(150,255),(570,255),(360,815)]
        for (x,y),kw in zip(positions,kws):
            wdt=max(150,min(300,int(d.textlength(kw,font=F(29)))+44))
            d.rounded_rectangle([x-wdt/2,y-34,x+wdt/2,y+34],radius=20,
                fill=PAPER+(242,),outline=GOLD,width=3)
            txt(d,(x,y),kw,29,MAROON)
        d.rounded_rectangle([286,858,434,894],radius=12,fill=PAPER+(220,),outline=GOLD,width=2)
        txt(d,(360,876),"مشهد توضيحي",20,MAROON)
        cap=clean(row["segments"][seg_idx])
    else:
        # source card + subscribe
        d.rounded_rectangle([76,300,644,610],radius=34,fill=PAPER+(248,),outline=GOLD,width=4)
        txt(d,(360,360),"المصدر",34,MAROON)
        src=clean(row.get("source_name",""))
        for i,line in enumerate(wrap(d,src,27,500)[:4]):
            txt(d,(360,425+i*42),line,27,INK)
        txt(d,(360,690),"اشتركوا بالقناة",54,MAROON)
        txt(d,(360,765),"تابع قناة ميد برو",44,MAR2)
        cap="اشتركوا بالقناة، لا تنسوا تشتركوا بالقناة، وتابعوا قناة ميد برو."
    # caption card
    lines=wrap(d,cap,34,560); bh=44+len(lines)*50
    d.rounded_rectangle([44,1045-bh//2,676,1045+bh//2],radius=26,
        fill=PAPER+(248,),outline=(220,200,165),width=3)
    for i,line in enumerate(lines):
        txt(d,(360,1045-bh//2+46+i*50),line,34,INK)
    # progress
    d.rounded_rectangle([70,1200,650,1213],radius=6,fill=(225,210,180,220))
    frac=(seg_idx+1)/total_segs
    d.rectangle([70,1200,70+580*frac,1213],fill=GOLD+(255,))
    img.save(path)

stop_event=threading.Event()
def synth(row,subject):
    script=" ".join(row["segments"])+" "+OUTRO
    h=hashlib.sha256(script.encode()).hexdigest()[:12]
    adir=os.path.join(ROOT,"audio",subject); os.makedirs(adir,exist_ok=True)
    p=os.path.join(adir,f"{row['id']}-{h}.mp3")
    if os.path.exists(p) and os.path.getsize(p)>20000: return p
    if stop_event.is_set(): raise RuntimeError("stopped after provider limit")
    r=subprocess.run(["/opt/hatch/bin/tts","speak","--language","ar","--speed","128",
        "--output",p,"--text-stdin"],input=script.encode(),
        stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if r.returncode!=0:
        msg=(r.stdout+r.stderr).decode(errors="ignore")[-500:]
        if "429" in msg or "rate" in msg.lower() or "limit" in msg.lower() or "overloaded" in msg.lower() or "over capacity" in msg.lower():
            stop_event.set()
        raise RuntimeError(f"tts {row['id']}: {msg}")
    return p

def render_one(args):
    row,subject,global_idx=args
    if row.get("status")!="approved":
        return (row["id"],"skipped-not-approved",None)
    vdir=os.path.join(ROOT,"videos",subject); os.makedirs(vdir,exist_ok=True)
    out=os.path.join(vdir,f"{row['id']}.mp4")
    if os.path.exists(out) and os.path.getsize(out)>200000:
        return (row["id"],"exists",out)
    audio=synth(row,subject); total=dur(audio)/1.18
    words=[len(s.split()) for s in row["segments"]]; ow=len(OUTRO.split())
    outro_t=max(2.4,total*ow/(sum(words)+ow)); body=total-outro_t
    starts=[0.0]
    for w in words: starts.append(starts[-1]+body*w/sum(words))
    starts.append(total)
    odir=os.path.join(ROOT,"overlays",subject,row["id"]); os.makedirs(odir,exist_ok=True)
    ovs=[]
    for i in range(5):
        p=os.path.join(odir,f"{i}.png"); overlay(row,i,5,p); ovs.append(p)
    scene=os.path.join(ROOT,"scenes",f"scene-{global_idx%90:02d}.mp4")
    inputs=["-stream_loop","-1","-i",scene]
    for p in ovs: inputs+=["-loop","1","-i",p]
    inputs+=["-i",audio]
    fc="[0:v]null[base]"
    cur="base"
    for i in range(5):
        fc+=f";[{cur}][{i+1}:v]overlay=0:0:enable='between(t,{starts[i]:.3f},{starts[i+1]:.3f})'[v{i}]"
        cur=f"v{i}"
    fc+=";[6:a]atempo=1.18[aout]"
    cmd=["ffmpeg","-y","-v","error"]+inputs+[
        "-filter_complex",fc,"-map",f"[{cur}]","-map","[aout]","-t",f"{total:.3f}",
        "-c:v","libx264","-preset","veryfast","-crf","21","-pix_fmt","yuv420p","-r","30",
        "-c:a","aac","-b:a","128k","-movflags","+faststart",out]
    r=subprocess.run(cmd,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if r.returncode!=0:
        raise RuntimeError(f"ffmpeg {row['id']}: {r.stderr.decode(errors='ignore')[-500:]}")
    meta=dict(id=row["id"],subject=subject,title=row["title"],tool_slot=TOOLS[global_idx%len(TOOLS)],
        scene=global_idx%90,duration=round(total,2),source_name=row.get("source_name"),
        source_topic=row.get("source_topic"),file=out)
    with open(os.path.join(vdir,f"{row['id']}.json"),"w") as f:
        json.dump(meta,f,ensure_ascii=False,indent=1)
    return (row["id"],"rendered",out)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("subject"); ap.add_argument("--start",type=int,default=0)
    ap.add_argument("--count",type=int,default=100)
    ap.add_argument("--offset",type=int,default=0,help="global index offset for tool/scene rotation")
    ap.add_argument("--jobs",type=int,default=3)
    a=ap.parse_args()
    path=os.path.join(ROOT,"content",a.subject+".jsonl")
    rows=[json.loads(l) for l in open(path) if l.strip()]
    rows=rows[a.start:a.start+a.count]
    tasks=[(r,a.subject,a.offset+a.start+i) for i,r in enumerate(rows)]
    done=0; failed=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.jobs) as ex:
        futs={ex.submit(render_one,t):t[0]["id"] for t in tasks}
        for fut in concurrent.futures.as_completed(futs):
            try:
                rid,status,out=fut.result(); done+=1
                print(done,"/",len(tasks),rid,status,flush=True)
            except Exception as e:
                failed.append(str(e)); print("FAIL",e,flush=True)
                if stop_event.is_set(): break
    print("DONE",done,"FAILED",len(failed))
    if failed: sys.exit(2)
if __name__=="__main__": main()
