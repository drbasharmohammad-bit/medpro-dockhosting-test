#!/usr/bin/env python3
"""Public-audience reels: per-segment drawn scene matching the spoken line.
720x1280, 30fps, H.264 yuv420p faststart, Thmanyah, maroon/gold.
Camera push/pan with easing, focal warm light, depth layers, whoosh transitions."""
import argparse, concurrent.futures, hashlib, json, math, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT=os.environ.get("MEDPRO_ROOT",os.path.expanduser("~/workspace/youtube-ai-shortcut/public-videos-20261221"))
FB=os.environ.get("THMANYAH_BOLD",os.path.expanduser("~/workspace/medpro-watani/repo/app/src/main/res/font/thmanyahsans_bold.otf"))
FR=os.environ.get("THMANYAH_REGULAR",os.path.expanduser("~/workspace/medpro-watani/repo/app/src/main/res/font/thmanyahsans_regular.otf"))
W,H=720,1280; FPS_IN=int(os.environ.get("FPS_IN","12"))
MAROON=(96,20,36); MAR2=(150,36,58); GOLD=(216,164,65); PAPER=(252,247,235)
INK=(42,26,24); RED=(205,52,58); TEAL=(38,138,138); PINK=(238,150,150)
FLESH=(247,205,190); ACID=(240,160,40); BLUE=(70,120,200); GREEN=(70,160,90)
PURPLE=(120,80,170); BROWN=(150,100,60); GREY=(120,120,125); SKY=(170,215,235)
OUTRO="اشْتَرِكُوا بِالْقَنَاةِ، لَا تَنْسَوْا تَشْتَرِكُوا بِالْقَنَاةِ، وَتَابِعُوا قَنَاةَ مِيدْ بْرُو."
_F={}
def F(s,b=True):
 k=(s,b)
 if k not in _F:_F[k]=ImageFont.truetype(FB if b else FR,s)
 return _F[k]
def clean(s):return re.sub(r'[\u064b-\u0652]','',str(s))
def txt(d,xy,s,size,color=INK):
 d.text(xy,clean(s),font=F(size),fill=color,anchor="mm",direction="rtl",language="ar")
def wrap(d,s,size,maxw):
 lines=[];cur=""
 for w in clean(s).split():
  t=(cur+" "+w).strip()
  if d.textlength(t,font=F(size))<=maxw or not cur:cur=t
  else:lines.append(cur);cur=w
 if cur:lines.append(cur)
 return lines
def dur(p):return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
def ease(x):return x*x*(3-2*x)
def label(d,x,y,s,color=MAROON,size=25):
 s=clean(s)[:30]; w=int(d.textlength(s,font=F(size)))+36
 x=max(w/2+10,min(W-w/2-10,x))
 d.rounded_rectangle([x-w/2,y-26,x+w/2,y+26],radius=16,fill=(255,255,255),outline=GOLD,width=3)
 txt(d,(x,y),s,size,color)
def arrow(d,x1,y1,x2,y2,color=RED,width=9):
 d.line([x1,y1,x2,y2],fill=color,width=width)
 a=math.atan2(y2-y1,x2-x1)
 for da in (2.6,-2.6):d.line([x2,y2,x2+26*math.cos(a+da),y2+26*math.sin(a+da)],fill=color,width=width)
def particles(d,t,pts,color=GOLD,n=7,speed=0.25,r=9):
 segs=[];tot=0
 for a,b in zip(pts,pts[1:]):
  L=math.hypot(b[0]-a[0],b[1]-a[1]);segs.append((a,b,L));tot+=L
 for i in range(n):
  dist=((t*speed+i/n)%1)*tot
  for a,b,L in segs:
   if dist<=L:
    x=a[0]+(b[0]-a[0])*dist/L;y=a[1]+(b[1]-a[1])*dist/L;break
   dist-=L
  d.ellipse([x-r,y-r,x+r,y+r],fill=color,outline=(255,255,255),width=2)
def person(d,cx,cy,s=1.0,shirt=TEAL,skin=FLESH,arm=0.0,leg=0.0,head_tilt=0):
 # simple friendly figure, articulated arms/legs
 hx,hy=cx+head_tilt,cy-150*s
 d.ellipse([hx-42*s,hy-42*s,hx+42*s,hy+42*s],fill=skin,outline=BROWN,width=max(2,int(4*s)))
 d.arc([hx-42*s,hy-46*s,hx+42*s,hy+20*s],180,360,fill=BROWN,width=max(3,int(10*s)))
 d.ellipse([hx-16*s,hy-6*s,hx-6*s,hy+4*s],fill=INK);d.ellipse([hx+8*s,hy-6*s,hx+18*s,hy+4*s],fill=INK)
 d.arc([hx-16*s,hy+2*s,hx+16*s,hy+26*s],15,165,fill=MAROON,width=max(2,int(4*s)))
 d.rounded_rectangle([cx-52*s,cy-105*s,cx+52*s,cy+55*s],radius=int(30*s),fill=shirt)
 for sgn in(-1,1):
  ax=cx+sgn*52*s;ay=cy-85*s
  ex=ax+sgn*(55+30*math.sin(arm))*s;ey=ay+(70+35*math.cos(arm*1.3))*s
  d.line([ax,ay,ex,ey],fill=shirt,width=max(4,int(20*s)))
  d.ellipse([ex-13*s,ey-13*s,ex+13*s,ey+13*s],fill=skin)
 for sgn in(-1,1):
  lx=cx+sgn*28*s;ly=cy+55*s
  fx=lx+sgn*18*s+math.sin(leg+ (0 if sgn<0 else math.pi))*34*s;fy=cy+185*s-abs(math.cos(leg+(0 if sgn<0 else math.pi)))*16*s
  d.line([lx,ly,(lx+fx)/2,cy+125*s],fill=(60,60,90),width=max(4,int(22*s)))
  d.line([(lx+fx)/2,cy+125*s,fx,fy],fill=(60,60,90),width=max(4,int(20*s)))
  d.ellipse([fx-18*s,fy-8*s,fx+22*s,fy+10*s],fill=MAROON)
def heart_shape(d,cx,cy,s,pulse,col=MAR2):
 pts=[]
 for i in range(72):
  a=i/72*2*math.pi
  x=16*math.sin(a)**3;y=13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a)
  pts.append((cx+x*s*(1+0.04*pulse),cy-y*s*(1+0.04*pulse)))
 d.polygon(pts,fill=col,outline=MAROON)
def brain(d,cx,cy,s,col=PINK):
 d.ellipse([cx-95*s,cy-70*s,cx+95*s,cy+70*s],fill=col,outline=MAR2,width=max(2,int(5*s)))
 for i in range(7):
  x=cx-70*s+i*23*s
  d.arc([x,cy-48*s,x+42*s,cy+5*s],200,340,fill=MAR2,width=max(2,int(4*s)))
  d.arc([x,cy-5*s,x+42*s,cy+48*s],20,160,fill=MAR2,width=max(2,int(4*s)))
 d.line([cx,cy-68*s,cx,cy+68*s],fill=MAR2,width=max(2,int(4*s)))
def lungs(d,cx,cy,s,t):
 br=1+0.05*math.sin(t*2.4)
 for sgn in(-1,1):
  x=cx+sgn*95*s
  d.ellipse([x-82*s*br,cy-105*s,x+82*s*br,cy+125*s],fill=PINK,outline=MAR2,width=max(2,int(5*s)))
 d.line([cx,cy-165*s,cx,cy-40*s],fill=TEAL,width=max(4,int(26*s)))
 d.line([cx,cy-40*s,cx-80*s,cy+35*s],fill=TEAL,width=max(3,int(16*s)))
 d.line([cx,cy-40*s,cx+80*s,cy+35*s],fill=TEAL,width=max(3,int(16*s)))
def sun(d,cx,cy,r,t):
 for i in range(12):
  a=i/12*2*math.pi+t*0.15
  d.line([cx+math.cos(a)*(r+12),cy+math.sin(a)*(r+12),cx+math.cos(a)*(r+38),cy+math.sin(a)*(r+38)],fill=GOLD,width=8)
 d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,205,70),outline=ACID,width=5)
def moon(d,cx,cy,r):
 d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(255,225,140))
 d.ellipse([cx-r*0.25,cy-r*1.05,cx+r*1.35,cy+r*0.75],fill=PAPER)
def check(d,cx,cy,s,col=GREEN):
 d.ellipse([cx-70*s,cy-70*s,cx+70*s,cy+70*s],outline=col,width=max(4,int(12*s)))
 d.line([cx-38*s,cy,cx-10*s,cy+34*s],fill=col,width=max(4,int(14*s)))
 d.line([cx-10*s,cy+34*s,cx+44*s,cy-38*s],fill=col,width=max(4,int(14*s)))
def cross(d,cx,cy,s,col=RED):
 d.ellipse([cx-70*s,cy-70*s,cx+70*s,cy+70*s],outline=col,width=max(4,int(12*s)))
 d.line([cx-34*s,cy-34*s,cx+34*s,cy+34*s],fill=col,width=max(4,int(14*s)))
 d.line([cx+34*s,cy-34*s,cx-34*s,cy+34*s],fill=col,width=max(4,int(14*s)))
def warn(d,cx,cy,s):
 d.polygon([(cx,cy-80*s),(cx-78*s,cy+62*s),(cx+78*s,cy+62*s)],fill=(255,190,60),outline=RED)
 txt(d,(cx,cy+18*s),"!",int(72*s),RED)
def ground(d,y=860):
 d.ellipse([90,y,630,y+70],fill=(238,222,190))

# ---------- scenes: each draws the spoken mechanism/action ----------
def sc_sleep_bed(d,t,seg,row):
 moon(d,565,330,52);ground(d,790)
 d.rounded_rectangle([105,640,615,760],radius=28,fill=(120,90,160))
 d.rounded_rectangle([105,560,225,760],radius=24,fill=BROWN)
 d.rounded_rectangle([130,585,300,665],radius=30,fill=(255,255,255))
 d.ellipse([190,585,275,670],fill=FLESH,outline=BROWN,width=4)
 d.arc([190,578,275,650],180,360,fill=BROWN,width=10)
 d.ellipse([222,620,232,630],fill=INK)
 d.rounded_rectangle([260,620,615,760],radius=30,fill=TEAL)
 d.rounded_rectangle([260,620,615,685],radius=30,fill=(90,110,190))
 for i in range(3):
  y=470-((t*34+i*52)%150);x=300+i*70+16*math.sin(t*2+i)
  txt(d,(x,y),"Z",34+i*8,PURPLE)
 label(d,360,855,"نوم عميق يصلّح الجسم",PURPLE)
def sc_phone_night(d,t,seg,row):
 d.rectangle([80,250,640,900],fill=(38,36,70))
 moon(d,150,340,42)
 person(d,285,650,0.95,shirt=(90,110,190),arm=1.2)
 d.rounded_rectangle([420,470,545,720],radius=24,fill=(20,20,30),outline=GOLD,width=4)
 glow=0.5+0.5*math.sin(t*4)
 d.rounded_rectangle([438,492,527,675],radius=14,fill=(int(190+50*glow),225,255))
 for i in range(4):d.rounded_rectangle([455,520+i*38,512,540+i*38],radius=8,fill=BLUE)
 arrow(d,420,560,350,560,GOLD,8)
 label(d,360,855,"ضوء الهاتف يؤخر النعاس",PURPLE)
def sc_brain_battery(d,t,seg,row):
 brain(d,330,540,1.25);ground(d)
 lvl=0.35+0.55*((t*0.16)%1)
 d.rounded_rectangle([500,430,610,660],radius=22,outline=INK,width=7)
 d.rectangle([535,405,575,432],fill=INK)
 d.rounded_rectangle([515,650-205*lvl,595,645],radius=14,fill=GREEN if lvl>0.55 else ACID)
 particles(d,t,[(470,540),(520,540)],GOLD,4,0.5,8)
 label(d,360,855,"الدماغ يشحن أثناء النوم",PURPLE)
def sc_alarm_clock(d,t,seg,row):
 sun(d,150,330,46,t)
 d.ellipse([235,390,545,700],fill=(255,255,255),outline=MAROON,width=10)
 for i in range(12):
  a=i/12*2*math.pi;d.ellipse([390+math.cos(a)*128-7,545+math.sin(a)*128-7,390+math.cos(a)*128+7,545+math.sin(a)*128+7],fill=MAROON)
 a=-math.pi/2+t*0.9;d.line([390,545,390+math.cos(a)*95,545+math.sin(a)*95],fill=RED,width=10)
 a2=-math.pi/2+t*0.12;d.line([390,545,390+math.cos(a2)*70,545+math.sin(a2)*70],fill=INK,width=13)
 d.ellipse([225,330,320,425],fill=GOLD,outline=MAROON,width=5);d.ellipse([460,330,555,425],fill=GOLD,outline=MAROON,width=5)
 wig=8*math.sin(t*18);d.line([300+wig,700,260,790],fill=MAROON,width=12);d.line([480-wig,700,520,790],fill=MAROON,width=12)
 label(d,360,855,"وقت ثابت للنوم والاستيقاظ",MAROON)
def sc_coffee_cup(d,t,seg,row):
 d.rounded_rectangle([225,500,495,760],radius=34,fill=(255,255,255),outline=MAROON,width=7)
 d.arc([455,545,590,705],-80,80,fill=MAROON,width=18)
 d.ellipse([245,485,475,545],fill=BROWN)
 for i in range(3):
  x=290+i*70;pts=[(x+18*math.sin(t*3+j*0.8+i),470-j*26) for j in range(6)]
  d.line(pts,fill=GREY,width=7)
 heart_shape(d,360,650,3.4,math.sin(t*6))
 label(d,360,855,"كافيين أكثر يعني تنبيهاً أطول",BROWN)
def sc_snoring_airway(d,t,seg,row):
 person(d,250,620,1.0,shirt=(90,110,190))
 d.rounded_rectangle([360,430,620,760],radius=90,fill=(250,205,195),outline=MAR2,width=6)
 narrow=34+22*math.sin(t*2.2)
 d.rounded_rectangle([490-narrow,455,490+narrow,735],radius=40,fill=(255,250,240),outline=RED,width=5)
 particles(d,t,[(490,470),(490,720)],BLUE,6,0.4,8)
 txt(d,",".join([]) or (545,360),"شخير",34,PURPLE)
 label(d,360,855,"مجرى هواء ضيق أثناء النوم",PURPLE)
def sc_nap_chair(d,t,seg,row):
 sun(d,565,330,48,t);ground(d,800)
 d.rounded_rectangle([180,520,560,700],radius=46,fill=TEAL)
 d.rounded_rectangle([150,400,300,700],radius=46,fill=(30,115,115))
 person(d,390,600,0.85,shirt=GOLD,arm=t*0.3,head_tilt=14)
 label(d,360,855,"قيلولة قصيرة لا تعوّض الليل",TEAL)
def sc_heart_beat(d,t,seg,row):
 d.arc([285,285,490,500],180,360,fill=RED,width=34);d.line([462,375,462,545],fill=RED,width=28)
 d.line([300,350,300,500],fill=BLUE,width=24)
 heart_shape(d,355,590,12,math.sin(t*5.2))
 particles(d,t,[(462,545),(462,330),(385,285)],(255,215,130),5,0.3)
 pts=[]
 for x in range(90,631,6):
  ph=((x/90)+t*1.3)%1;y=845-(64 if 0.45<ph<0.52 else -22 if 0.52<=ph<0.58 else 7*math.sin(ph*20));pts.append((x,y))
 d.line(pts,fill=TEAL,width=6)
 label(d,360,915,"قلب يضخ الدم لكل الجسم",MAR2)
def sc_vessel_pressure(d,t,seg,row):
 d.rounded_rectangle([90,430,630,690],radius=120,fill=(250,205,195),outline=MAR2,width=7)
 d.rounded_rectangle([120,490,600,630],radius=70,fill=(255,235,225))
 for i in range(12):
  x=150+((i*83+int(t*130))%440);y=525+(i*37)%75
  d.ellipse([x-30,y-20,x+30,y+20],fill=RED,outline=MAROON,width=3)
 for x in (210,360,510):
  arrow(d,x,455,x,500,RED,8);arrow(d,x,665,x,620,RED,8)
 label(d,360,800,"ضغط الدم قوة الدم على الجدار",MAR2)
def sc_salt_shaker(d,t,seg,row):
 d.rounded_rectangle([285,390,435,720],radius=34,fill=(255,255,255),outline=GREY,width=6)
 d.rounded_rectangle([300,320,420,405],radius=20,fill=GREY)
 for i in range(5):d.ellipse([322+i*20,350,336+i*20,364],fill=INK)
 for i in range(16):
  x=300+(i*37)%120;y=735+((t*90+i*29)%110);d.ellipse([x-6,y-6,x+6,y+6],fill=(210,210,215),outline=GREY)
 txt(d,(360,560),"ملح",52,MAROON)
 label(d,360,895,"ملح أقل يساعد الضغط",MAROON)
def sc_bp_cuff(d,t,seg,row):
 person(d,270,620,1.0,shirt=TEAL,arm=0.6)
 d.rounded_rectangle([390,470,540,620],radius=30,fill=MAROON)
 d.rounded_rectangle([545,500,650,660],radius=20,fill=(255,255,255),outline=INK,width=5)
 txt(d,(597,565),"ضغط",30,MAROON);txt(d,(597,610),"يقاس",26,INK)
 d.line([540,580,565,580],fill=INK,width=7)
 pulse=1+0.08*math.sin(t*5);d.ellipse([430,515,500,585],outline=GOLD,width=6)
 label(d,360,855,"القياس الصحيح يبدأ بالهدوء",MAROON)
def sc_chest_pain(d,t,seg,row):
 person(d,320,620,1.15,shirt=MAR2,arm=2.2,head_tilt=8)
 heart_shape(d,320,560,5.2,math.sin(t*7))
 for i in range(3):
  r=70+i*34+10*math.sin(t*5);d.arc([320-r,560-r,320+r,560+r],-50,50,fill=RED,width=7)
 warn(d,555,380,0.9)
 label(d,360,880,"ألم صدر جديد لا يُنتظر عليه",RED)
def sc_stairs_breath(d,t,seg,row):
 for i in range(5):d.rectangle([110+i*95,790-i*82,215+i*95,830-i*82],fill=(220,200,170),outline=BROWN,width=3)
 person(d,300+40*math.sin(t*1.4),560-30*abs(math.sin(t*2.8)),0.92,shirt=TEAL,leg=t*5)
 lungs(d,545,420,0.62,t)
 label(d,360,895,"ضيق نفس مع الجهد علامة مهمة",TEAL)
def sc_walk_park(d,t,seg,row):
 sun(d,140,330,46,t);ground(d,820)
 for x in (150,575):
  d.rectangle([x-14,560,x+14,800],fill=BROWN);d.ellipse([x-85,390,x+85,590],fill=GREEN)
 person(d,360,620,1.05,shirt=TEAL,leg=t*5.2,arm=t*5.2)
 label(d,360,905,"المشي يحرك القلب والعضلات",GREEN)
def sc_plate_food(d,t,seg,row):
 d.ellipse([130,400,590,820],fill=(255,255,255),outline=GOLD,width=8)
 d.pieslice([165,435,555,785],180,300,fill=GREEN)
 d.pieslice([165,435,555,785],300,30,fill=(245,220,170))
 d.pieslice([165,435,555,785],30,180,fill=PINK)
 for i in range(8):
  x=215+(i*43)%150;y=520+(i*61)%130;d.ellipse([x-24,y-16,x+24,y+16],fill=(40,140,70))
 txt(d,(300,610),"خضار",34,(255,255,255));txt(d,(455,560),"بروتين",30,MAROON);txt(d,(430,700),"نشويات",30,BROWN)
 bob=6*math.sin(t*3);d.ellipse([330,300+bob,390,360+bob],fill=RED);d.line([360,300+bob,375,275+bob],fill=BROWN,width=7)
 label(d,360,885,"طبق متوازن بلا حرمان قاسٍ",GREEN)
def sc_water_glass(d,t,seg,row):
 d.polygon([(255,360),(465,360),(435,800),(285,800)],fill=(220,240,250),outline=BLUE)
 lvl=0.45+0.4*((t*0.14)%1);y=800-400*lvl
 d.polygon([(270,y),(450,y),(435,800),(285,800)],fill=(90,175,230))
 for i in range(9):
  x=300+(i*29)%120;yy=780-((t*55+i*47)%330);d.ellipse([x-9,yy-9,x+9,yy+9],outline=(255,255,255),width=3)
 drop_y=300+((t*120)%70);d.polygon([(360,drop_y-34),(335,drop_y+18),(385,drop_y+18)],fill=BLUE)
 label(d,360,880,"الماء يساعد الدم والكلى",BLUE)
def sc_scale_weight(d,t,seg,row):
 person(d,360,540,1.0,shirt=PURPLE)
 d.rounded_rectangle([225,760,495,850],radius=24,fill=(255,255,255),outline=INK,width=6)
 d.ellipse([315,775,405,835],outline=MAROON,width=5)
 a=-2.4+0.9*math.sin(t*1.6);d.line([360,805,360+math.cos(a)*34,805+math.sin(a)*34],fill=RED,width=6)
 label(d,360,915,"الوزن رقم واحد لا يحكي كل شيء",PURPLE)
def sc_sugar_blood(d,t,seg,row):
 d.rounded_rectangle([85,450,635,700],radius=120,fill=(250,205,195),outline=MAR2,width=7)
 d.rounded_rectangle([115,510,605,640],radius=65,fill=(255,235,225))
 for i in range(10):
  x=145+((i*91+int(t*105))%450);y=540+(i*29)%65
  d.ellipse([x-28,y-19,x+28,y+19],fill=RED,outline=MAROON,width=3)
 for i in range(12):
  x=150+((i*73+int(t*80))%440);y=520+(i*41)%95
  d.polygon([(x,y-16),(x+15,y),(x,y+16),(x-15,y)],fill=GOLD,outline=BROWN)
 label(d,360,800,"السكر وقود يمشي بالدم",ACID)
def sc_stomach_acid(d,t,seg,row):
 pts=[]
 for i in range(80):
  a=i/80*2*math.pi
  r=185+55*math.sin(a+0.7)
  pts.append((385+math.cos(a)*r*0.82,575+math.sin(a)*r))
 d.polygon(pts,fill=PINK,outline=MAR2)
 d.ellipse([300,500,520,740],fill=(250,195,185))
 lvl=650-35*math.sin(t*2.5);d.rectangle([275,lvl,505,725],fill=ACID)
 for i in range(10):
  x=310+(i*37)%170;y=710-((t*45+i*31)%120);d.ellipse([x-11,y-11,x+11,y+11],outline=(255,255,255),width=3)
 d.rounded_rectangle([330,300,400,470],radius=30,fill=PINK,outline=MAR2,width=5)
 arrow(d,365,455,365,345,RED,9)
 label(d,360,860,"حمض المعدة قد يصعد للمريء",MAR2)
def sc_colon_gut(d,t,seg,row):
 pts=[(215,760),(215,430),(505,430),(505,650),(420,650),(420,540),(300,540),(300,700),(420,700)]
 d.line(pts,fill=PINK,width=72,joint="curve");d.line(pts,fill=(250,205,195),width=46,joint="curve")
 particles(d,t,pts,BROWN,8,0.18,13)
 for i in range(7):
  x=245+i*42;y=790+12*math.sin(t*3+i);d.ellipse([x-17,y-17,x+17,y+17],fill=GREEN)
 label(d,360,885,"القولون يمتص الماء ويحرّك الفضلات",MAR2)
def sc_toilet_strain(d,t,seg,row):
 d.rounded_rectangle([250,430,470,620],radius=30,fill=(255,255,255),outline=GREY,width=6)
 d.ellipse([225,600,520,730],fill=(255,255,255),outline=GREY,width=6)
 d.rounded_rectangle([300,720,445,840],radius=24,fill=(235,240,245),outline=GREY,width=5)
 person(d,360,520,0.82,shirt=TEAL,head_tilt=10)
 cross(d,565,380,0.75)
 label(d,360,905,"الشدّ القوي يؤذي أكثر مما ينفع",TEAL)
def sc_back_posture(d,t,seg,row):
 person(d,255,620,1.05,shirt=TEAL)
 pts=[(330,455),(330,560),(330,670)]
 d.line(pts,fill=GOLD,width=14)
 for y in range(470,665,32):d.rounded_rectangle([303,y,357,y+20],radius=8,fill=(255,240,200),outline=BROWN,width=3)
 person(d,500,640,1.0,shirt=MAR2,head_tilt=42)
 d.line([(575,475),(610,575),(585,675)],fill=RED,width=12)
 check(d,255,330,0.62);cross(d,500,330,0.62)
 label(d,360,880,"ظهر مستقيم أخف على العضلات",TEAL)
def sc_neck_phone(d,t,seg,row):
 person(d,330,650,1.12,shirt=PURPLE,head_tilt=46,arm=1.5)
 d.rounded_rectangle([455,565,545,715],radius=18,fill=(25,25,35),outline=GOLD,width=4)
 d.rounded_rectangle([468,585,532,680],radius=10,fill=SKY)
 for i in range(3):
  r=58+i*30;d.arc([375-r,500-r,375+r,500+r],-35,65,fill=RED,width=7)
 label(d,360,895,"رأس منحني يعني حملاً أكبر",PURPLE)
def sc_stretch_mat(d,t,seg,row):
 ground(d,820);d.rounded_rectangle([130,790,590,845],radius=24,fill=PURPLE)
 person(d,360,610,1.05,shirt=GREEN,arm=t*2.2,leg=t*1.2)
 sun(d,565,350,44,t)
 label(d,360,910,"حركة لطيفة تفكّ التيبّس",GREEN)
def sc_child_thermometer(d,t,seg,row):
 person(d,285,650,0.78,shirt=GOLD)
 d.rounded_rectangle([430,390,490,730],radius=28,fill=(255,255,255),outline=GREY,width=6)
 lvl=0.45+0.4*(0.5+0.5*math.sin(t*1.8));d.rounded_rectangle([448,720-290*lvl,472,720],radius=12,fill=RED)
 d.ellipse([425,700,495,770],fill=RED)
 for i in range(5):d.line([490,460+i*55,525,460+i*55],fill=INK,width=5)
 label(d,360,870,"الحرارة علامة وليست مرضاً وحده",RED)
def sc_baby_cry(d,t,seg,row):
 ground(d,810)
 d.ellipse([215,470,505,760],fill=(255,235,220),outline=BROWN,width=6)
 d.ellipse([285,380,435,530],fill=FLESH,outline=BROWN,width=5)
 d.arc([300,360,420,470],180,360,fill=BROWN,width=12)
 d.ellipse([325,445,340,460],fill=INK);d.ellipse([380,445,395,460],fill=INK)
 d.ellipse([340,485,380,520],fill=MAROON)
 for sgn in(-1,1):
  for i in range(3):
   x=360+sgn*(62+i*8);y=470+((t*80+i*36)%95);d.polygon([(x,y-18),(x-10,y+12),(x+10,y+12)],fill=BLUE)
 d.rounded_rectangle([250,620,470,790],radius=50,fill=SKY)
 label(d,360,880,"بكاء الطفل رسالة تحتاج فهماً",BLUE)
def sc_pregnancy_belly(d,t,seg,row):
 person(d,340,620,1.12,shirt=PINK,arm=1.1)
 d.ellipse([285,530,475,740],fill=(250,205,200),outline=MAR2,width=6)
 heart_shape(d,380,635,2.5,math.sin(t*6))
 for i in range(5):
  a=t*0.8+i*1.26;x=380+math.cos(a)*125;y=635+math.sin(a)*105
  d.ellipse([x-10,y-10,x+10,y+10],fill=GOLD)
 label(d,360,880,"متابعة الحمل تحمي الأم والجنين",MAR2)
def sc_anxiety_breath(d,t,seg,row):
 person(d,300,640,1.05,shirt=PURPLE,arm=t*0.7)
 lungs(d,520,520,0.72,t)
 for i in range(3):
  r=55+i*38+18*math.sin(t*1.8);d.arc([520-r,520-r,520+r,520+r],-70,70,fill=TEAL,width=6)
 label(d,360,880,"تنفس أبطأ يهدّئ إنذار الجسم",PURPLE)
def sc_memory_keys(d,t,seg,row):
 brain(d,330,500,1.2)
 for i,(x,y) in enumerate([(520,650),(590,760),(455,790)]):
  bob=10*math.sin(t*3+i);d.ellipse([x-34,y-34+bob,x+34,y+34+bob],outline=GOLD,width=10)
  d.line([x+25,y+25+bob,x+78,y+78+bob],fill=GOLD,width=12)
  d.line([x+58,y+58+bob,x+82,y+42+bob],fill=GOLD,width=9)
 label(d,360,900,"النوم والانتباه يثبّتان الذاكرة",PURPLE)
def sc_headache_head(d,t,seg,row):
 person(d,360,640,1.18,shirt=MAR2,head_tilt=10)
 for i in range(3):
  r=82+i*38+12*math.sin(t*6);d.arc([370-r,490-r,370+r,490+r],-120,120,fill=RED,width=8)
 for a in (0.4,1.4,2.5,3.8,5.1):
  x=370+math.cos(a+t*0.4)*150;y=490+math.sin(a+t*0.4)*130
  d.line([x,y,x+math.cos(a)*34,y+math.sin(a)*34],fill=ACID,width=8)
 label(d,360,895,"ليس كل صداع له السبب نفسه",RED)
def sc_antibiotic_bacteria(d,t,seg,row):
 for i in range(9):
  x=170+(i*67)%380;y=430+(i*83)%330;r=42+8*math.sin(t*4+i)
  d.ellipse([x-r,y-r*0.65,x+r,y+r*0.65],fill=GREEN,outline=(35,110,60),width=4)
  for a in range(0,360,45):
   d.line([x+math.cos(math.radians(a))*r,y+math.sin(math.radians(a))*r*0.65,
           x+math.cos(math.radians(a))*(r+22),y+math.sin(math.radians(a))*(r*0.65+18)],fill=GREEN,width=6)
 d.rounded_rectangle([500,330,610,560],radius=45,fill=(255,255,255),outline=MAROON,width=6)
 d.rectangle([500,430,610,560],fill=MAROON);d.line([500,445,610,445],fill=GOLD,width=8)
 label(d,360,880,"المضاد للبكتيريا لا للفيروس",GREEN)
def sc_vitamin_sun(d,t,seg,row):
 sun(d,360,470,105,t);ground(d,820)
 person(d,360,700,0.82,shirt=GOLD)
 particles(d,t,[(300,540),(335,640)],GOLD,5,0.4,8)
 particles(d,t,[(425,540),(390,640)],GOLD,5,0.4,8)
 label(d,360,910,"الشمس والغذاء قبل الحبوب",ACID)
def sc_pill_bottle(d,t,seg,row):
 d.rounded_rectangle([255,420,465,800],radius=34,fill=(255,250,240),outline=MAROON,width=7)
 d.rounded_rectangle([280,345,440,435],radius=20,fill=MAROON)
 d.rounded_rectangle([285,540,435,690],radius=18,fill=(255,255,255),outline=GOLD,width=4)
 txt(d,(360,590),"دواء",42,MAROON);txt(d,(360,645),"بوصفة",30,INK)
 for i,(x,y) in enumerate([(520,650),(575,740),(500,790)]):
  bob=8*math.sin(t*3+i);d.rounded_rectangle([x-42,y-20+bob,x+42,y+20+bob],radius=20,fill=(255,255,255),outline=MAR2,width=5)
  d.rectangle([x,y-20+bob,x+42,y+20+bob],fill=MAR2)
 label(d,360,885,"الدواء الصحيح بوقته الصحيح",MAROON)
def sc_hand_wash(d,t,seg,row):
 for sgn in(-1,1):
  cx=360+sgn*105;d.ellipse([cx-78,520,cx+78,720],fill=FLESH,outline=BROWN,width=5)
  for i in range(4):
   x=cx-52+i*35;d.rounded_rectangle([x,420,x+26,545],radius=13,fill=FLESH,outline=BROWN,width=4)
 for i in range(18):
  x=180+(i*41)%360;y=430+((t*65+i*53)%330);r=13+(i%4)*6
  d.ellipse([x-r,y-r,x+r,y+r],outline=BLUE,width=4)
 arrow(d,250,800,470,800,TEAL,9)
 label(d,360,880,"غسل اليدين يقطع طريق العدوى",TEAL)
def sc_burn_hand(d,t,seg,row):
 d.ellipse([250,520,470,760],fill=(250,190,170),outline=BROWN,width=6)
 for i in range(4):
  x=275+i*48;d.rounded_rectangle([x,405,x+34,545],radius=17,fill=(250,190,170),outline=BROWN,width=4)
 d.ellipse([310,590,420,700],fill=RED)
 for i in range(8):
  x=270+i*28;y=390-((t*70+i*24)%95);d.polygon([(x,y-26),(x-13,y+16),(x+13,y+16)],fill=BLUE)
 label(d,360,860,"ماء جارٍ فاتر يبرّد الحرق",BLUE)
def sc_choking_throat(d,t,seg,row):
 person(d,330,650,1.12,shirt=RED,arm=2.4)
 d.rounded_rectangle([300,430,365,620],radius=30,fill=(250,205,195),outline=MAR2,width=5)
 d.ellipse([315,505,355,545],fill=BROWN)
 cross(d,545,405,0.8);warn(d,560,650,0.85)
 label(d,360,900,"اختناق كامل يعني طوارئ فوراً",RED)
def sc_bleeding_press(d,t,seg,row):
 d.rounded_rectangle([150,520,570,690],radius=80,fill=FLESH,outline=BROWN,width=6)
 d.ellipse([300,565,430,660],fill=RED)
 d.rounded_rectangle([285,500,450,650],radius=28,fill=(255,255,255),outline=GREY,width=5)
 arrow(d,367,400,367,495,MAROON,12)
 for i in range(4):
  y=690+((t*60+i*30)%80);d.polygon([(360,y-20),(345,y+14),(375,y+14)],fill=RED)
 label(d,360,860,"اضغط بقوة ولا ترفع القماش",RED)
def sc_fall_person(d,t,seg,row):
 ground(d,800)
 person(d,360,690,1.0,shirt=MAR2,arm=2.6,head_tilt=18)
 for a in (0.3,1.2,2.2,3.4,4.6,5.6):
  x=360+math.cos(a)*190;y=620+math.sin(a)*120
  d.line([x,y,x+math.cos(a)*36,y+math.sin(a)*36],fill=ACID,width=8)
 warn(d,565,360,0.85)
 label(d,360,900,"بعد السقوط لا تستعجل الوقوف",RED)
def sc_tooth_brush(d,t,seg,row):
 d.polygon([(285,360),(435,360),(455,610),(405,820),(360,650),(315,820),(265,610)],fill=(255,255,255),outline=GREY)
 d.ellipse([300,430,420,560],fill=(240,248,255))
 x=360+95*math.sin(t*5)
 d.rounded_rectangle([x-110,520,x+110,565],radius=20,fill=TEAL)
 for i in range(7):d.line([x-85+i*28,520,x-85+i*28,485],fill=(255,255,255),width=9)
 for i in range(10):
  xx=250+(i*37)%220;yy=470+((t*50+i*29)%180);d.ellipse([xx-10,yy-10,xx+10,yy+10],outline=BLUE,width=3)
 label(d,360,900,"فرشاة لطيفة تحمي اللثة والمينا",TEAL)
def sc_eye_screen(d,t,seg,row):
 d.ellipse([140,430,580,740],fill=(255,255,255),outline=INK,width=7)
 d.ellipse([285,480,435,690],fill=BROWN);d.ellipse([325,520,395,650],fill=INK)
 d.ellipse([345,545,375,575],fill=(255,255,255))
 blink=0.5+0.5*math.sin(t*2.2)
 if blink>0.92:d.rectangle([140,430,580,560],fill=FLESH)
 d.rounded_rectangle([520,300,630,470],radius=18,fill=(25,25,35),outline=GOLD,width=4)
 d.rounded_rectangle([535,320,615,430],radius=10,fill=SKY)
 label(d,360,840,"العين ترتاح حين ترمش وتبتعد",BROWN)
def sc_skin_sun(d,t,seg,row):
 sun(d,150,340,55,t)
 layers=[((247,205,190),430,540),((238,160,145),540,680),((240,215,170),680,790)]
 for col,y1,y2 in layers:d.rectangle([170,y1,610,y2],fill=col)
 particles(d,t,[(190,380),(300,500)],GOLD,6,0.35,8)
 d.rounded_rectangle([455,300,565,520],radius=28,fill=(255,250,240),outline=MAROON,width=6)
 txt(d,(510,410),"واقي",34,MAROON)
 label(d,360,880,"الجلد يتذكر شمس كل يوم",ACID)
def sc_allergy_pollen(d,t,seg,row):
 person(d,300,650,1.05,shirt=GREEN,arm=2.0)
 for i in range(22):
  x=120+(i*53+int(t*35))%500;y=330+(i*71)%360;r=8+(i%3)*5
  d.ellipse([x-r,y-r,x+r,y+r],fill=GOLD,outline=ACID,width=2)
 d.ellipse([430,560,610,760],fill=PINK,outline=MAR2,width=5)
 txt(d,(520,660),"أنف",36,MAROON)
 label(d,360,880,"حبوب اللقاح تثير جهاز المناعة",GREEN)
def sc_asthma_inhaler(d,t,seg,row):
 lungs(d,320,560,1.05,t)
 d.rounded_rectangle([520,430,610,650],radius=24,fill=TEAL,outline=INK,width=5)
 d.rectangle([545,385,590,435],fill=GREY);d.rounded_rectangle([495,610,610,680],radius=18,fill=(255,255,255),outline=INK,width=5)
 particles(d,t,[(510,645),(430,600),(360,560)],SKY,7,0.45,8)
 label(d,360,860,"البخاخ يفتح مجرى الهواء الضيق",TEAL)
def sc_smoking_lungs(d,t,seg,row):
 lungs(d,360,570,1.15,t)
 for i in range(12):
  x=230+(i*37)%260;y=470+(i*53)%220;d.ellipse([x-28,y-18,x+28,y+18],fill=(80,75,75))
 d.rounded_rectangle([500,330,640,365],radius=16,fill=(255,255,255),outline=GREY,width=4)
 d.rectangle([600,330,640,365],fill=ACID)
 for i in range(3):
  pts=[(520+i*38+16*math.sin(t*3+j+i),320-j*28) for j in range(6)];d.line(pts,fill=GREY,width=7)
 cross(d,155,360,0.7)
 label(d,360,870,"الدخان يجرح الرئة بصمت",GREY)
def sc_kidney_filter(d,t,seg,row):
 for cx in (255,465):
  d.pieslice([cx-95,400,cx+95,730],-70,250,fill=MAR2,outline=MAROON,width=6)
  d.ellipse([cx-35,520,cx+55,640],fill=(250,205,195))
 particles(d,t,[(255,430),(255,650)],RED,6,0.3,9);particles(d,t,[(465,430),(465,650)],RED,6,0.3,9)
 d.line([300,680,345,800],fill=TEAL,width=16);d.line([420,680,375,800],fill=TEAL,width=16)
 d.ellipse([300,780,420,880],fill=(190,225,235),outline=TEAL,width=5)
 label(d,360,925,"الكليتان تنقّيان الدم من الفضلات",MAR2)
def sc_thyroid_neck(d,t,seg,row):
 person(d,360,660,1.12,shirt=TEAL)
 d.ellipse([275,500,360,610],fill=PINK,outline=MAR2,width=5)
 d.ellipse([360,500,445,610],fill=PINK,outline=MAR2,width=5)
 particles(d,t,[(320,600),(250,760)],GOLD,5,0.35,8)
 particles(d,t,[(400,600),(470,760)],GOLD,5,0.35,8)
 label(d,360,900,"غدة صغيرة تنظّم سرعة الجسم",MAR2)
def sc_blood_cells(d,t,seg,row):
 d.rounded_rectangle([85,440,635,710],radius=130,fill=(250,205,195),outline=MAR2,width=7)
 d.rounded_rectangle([115,505,605,645],radius=70,fill=(255,235,225))
 for i in range(13):
  x=145+((i*79+int(t*110))%450);y=535+(i*31)%75
  d.ellipse([x-32,y-22,x+32,y+22],fill=RED,outline=MAROON,width=3)
  d.ellipse([x-14,y-9,x+14,y+9],fill=(250,170,160))
 for i in range(5):
  x=190+i*90;y=575+20*math.sin(t*3+i);d.ellipse([x-13,y-13,x+13,y+13],fill=GOLD)
 label(d,360,810,"كريات حمراء تحمل الأكسجين",RED)
def sc_vaccine_arm(d,t,seg,row):
 person(d,300,650,1.05,shirt=TEAL,arm=0.8)
 d.rounded_rectangle([455,455,620,505],radius=20,fill=(220,240,250),outline=BLUE,width=5)
 d.line([455,480,400,505],fill=GREY,width=6)
 for i in range(5):d.line([500+i*24,455,500+i*24,478],fill=BLUE,width=4)
 shield=[(545,600),(625,635),(610,745),(545,800),(480,745),(465,635)]
 d.polygon(shield,fill=(190,225,235),outline=TEAL)
 check(d,545,695,0.62,TEAL)
 label(d,360,895,"اللقاح يدرّب المناعة قبل الخطر",TEAL)
def sc_fever_body(d,t,seg,row):
 person(d,360,640,1.12,shirt=RED)
 for i in range(4):
  x=205+i*105;pts=[(x+16*math.sin(t*4+j),430-j*30) for j in range(6)];d.line(pts,fill=ACID,width=8)
 d.rounded_rectangle([520,500,575,760],radius=26,fill=(255,255,255),outline=GREY,width=5)
 d.rounded_rectangle([538,590,557,745],radius=10,fill=RED);d.ellipse([515,725,580,790],fill=RED)
 label(d,360,900,"الحرارة إنذار أن الجسم يقاوم",RED)
def sc_doctor_visit(d,t,seg,row):
 person(d,285,640,1.05,shirt=(255,255,255))
 d.rounded_rectangle([235,520,335,760],radius=26,outline=TEAL,width=7)
 d.arc([255,545,330,650],0,180,fill=INK,width=7);d.ellipse([292,640,338,686],fill=GREY,outline=INK,width=4)
 person(d,510,660,0.92,shirt=GOLD,arm=t*0.5)
 label(d,360,900,"الطبيب يربط العرض بسببه",TEAL)
def sc_danger_sign(d,t,seg,row):
 warn(d,360,560,1.7);ground(d)
 label(d,360,830,"علامة خطر لا تنتظر",RED)
def sc_check_mark(d,t,seg,row):
 check(d,360,570,1.8);ground(d)
 label(d,360,830,"خطوة بسيطة تصنع فرقاً",GREEN)
def sc_myth_cross(d,t,seg,row):
 d.rounded_rectangle([150,420,570,700],radius=34,fill=(255,255,255),outline=GREY,width=6)
 txt(d,(360,525),"خرافة",64,MAROON);txt(d,(360,615),"منتشرة",44,INK)
 cross(d,545,390,0.9)
 label(d,360,820,"نسمعها كثيراً لكنها غير صحيحة",RED)
def sc_sun_day(d,t,seg,row):
 sun(d,360,500,110,t);ground(d,820);person(d,360,700,0.85,shirt=GOLD)
 label(d,360,910,"ضوء النهار يضبط ساعة الجسم",ACID)
def sc_food_fiber(d,t,seg,row):
 d.ellipse([140,470,580,800],fill=(255,255,255),outline=GOLD,width=8)
 for i in range(14):
  x=205+(i*53)%320;y=545+(i*67)%180
  d.ellipse([x-34,y-22,x+34,y+22],fill=GREEN if i%3 else ACID,outline=BROWN,width=3)
 arrow(d,220,420,500,420,GREEN,9)
 label(d,360,880,"الألياف تطعم القولون وتبطئ السكر",GREEN)
def sc_muscle_leg(d,t,seg,row):
 person(d,320,610,1.08,shirt=TEAL,leg=t*4.5,arm=t*4.5)
 d.ellipse([455,560,575,730],fill=PINK,outline=MAR2,width=6)
 for i in range(5):d.arc([470,575+i*28,560,635+i*28],-70,70,fill=MAR2,width=5)
 label(d,360,895,"العضلة تقوى حين تعمل وتتعافى",MAR2)
def sc_joint_knee(d,t,seg,row):
 d.rounded_rectangle([270,300,450,560],radius=70,fill=(250,240,220),outline=BROWN,width=6)
 bend=28*math.sin(t*2.4)
 d.rounded_rectangle([270+bend,625,450+bend,885],radius=70,fill=(250,240,220),outline=BROWN,width=6)
 d.ellipse([285,535,435,650],fill=SKY,outline=TEAL,width=6)
 label(d,360,940,"غضروف أملس يجعل الحركة أسهل",BROWN)
def sc_ear_nose(d,t,seg,row):
 person(d,300,640,1.08,shirt=GOLD)
 d.arc([430,450,610,680],-80,80,fill=TEAL,width=9)
 d.arc([470,490,610,640],-80,80,fill=TEAL,width=7)
 d.polygon([(500,610),(560,700),(490,700)],fill=PINK,outline=MAR2)
 label(d,360,890,"الأذن والأنف بوابتان للعالم",TEAL)
def sc_cough_lungs(d,t,seg,row):
 lungs(d,320,570,1.05,t)
 for i in range(3):
  r=58+i*42+16*math.sin(t*5);d.arc([520-r,500-r,520+r,500+r],-65,65,fill=GREY,width=7)
 person(d,565,700,0.72,shirt=MAR2,arm=2.1)
 label(d,360,880,"السعال يحاول تنظيف مجرى الهواء",TEAL)
def sc_diarrhea_water(d,t,seg,row):
 sc_colon_gut(d,t,seg,row)
 d.polygon([(545,300),(600,300),(590,470),(555,470)],fill=(220,240,250),outline=BLUE)
 d.polygon([(552,380),(593,380),(590,470),(555,470)],fill=BLUE)
def sc_constipation(d,t,seg,row):
 sc_colon_gut(d,t,seg,row);cross(d,565,345,0.68)
def sc_heart_food(d,t,seg,row):
 heart_shape(d,300,570,9,math.sin(t*5))
 d.ellipse([430,500,620,720],fill=(255,255,255),outline=GOLD,width=7)
 for i in range(8):
  x=470+(i*37)%110;y=550+(i*43)%110;d.ellipse([x-24,y-16,x+24,y+16],fill=GREEN if i%2 else RED)
 label(d,360,840,"غذاء متوازن يخدم القلب",MAR2)
def sc_brain_focus(d,t,seg,row):
 brain(d,360,540,1.3)
 for i in range(8):
  a=i/8*2*math.pi+t*0.5;x=360+math.cos(a)*205;y=540+math.sin(a)*155
  d.ellipse([x-13,y-13,x+13,y+13],fill=GOLD,outline=ACID,width=3)
 d.ellipse([335,515,385,565],fill=GOLD)
 label(d,360,845,"التركيز يحتاج نوماً وهدوءاً",PURPLE)
def sc_stress_shoulders(d,t,seg,row):
 person(d,360,650,1.12,shirt=PURPLE,head_tilt=8)
 for sgn in(-1,1):
  d.ellipse([360+sgn*105-58,500,360+sgn*105+58,590],fill=RED)
  arrow(d,360+sgn*105,430,360+sgn*105,495,RED,9)
 label(d,360,900,"التوتر يشدّ عضلات الرقبة والكتف",PURPLE)

SCENES={k[3:]:v for k,v in list(globals().items()) if k.startswith("sc_")}
def base(row,seg,total_segs):
 img=Image.new("RGB",(W,H),PAPER);d=ImageDraw.Draw(img,"RGBA")
 for y in range(0,H,4):
  c=tuple(int(PAPER[i]+(236-PAPER[i])*y/H) for i in range(3));d.line([0,y,W,y],fill=c)
 # slow depth layer
 for i,(x,y,r) in enumerate([(90,300,120),(650,520,150),(120,760,100),(620,900,90)]):
  d.ellipse([x-r,y-r,x+r,y+r],fill=(240,222,190,90))
 accent=[GOLD,TEAL,PURPLE,GREEN,RED,MAROON][min(seg,5)] if seg<total_segs else MAROON
 d.rounded_rectangle([40,34,680,150],radius=28,fill=MAROON)
 title=row["title"] if seg<total_segs else "تابع قناة ميد برو"
 lines=wrap(d,title,37,590)[:2]
 for i,l in enumerate(lines):txt(d,(360,92+(i-(len(lines)-1)/2)*44),l,37,(255,255,255))
 d.rounded_rectangle([44,150,680,160],radius=5,fill=accent)
 # chips
 label(d,612,198,"ميد برو",MAROON,22)
 label(d,150,198,clean(row.get("folder_ar","للـعامة"))[:24],MAROON,20)
 if seg<total_segs:
  sl=row.get("screen_lines",[[]]*total_segs)[seg]
  lines=[]
  for s in sl[:3]:lines+=wrap(d,s,34,580)
  lines=lines[:3];bh=54+len(lines)*50
  d.rounded_rectangle([42,1085-bh//2,678,1085+bh//2],radius=26,fill=(255,255,255),outline=accent,width=4)
  for i,l in enumerate(lines):txt(d,(360,1085-bh//2+50+i*50),l,34,INK)
 else:
  d.rounded_rectangle([76,330,644,650],radius=34,fill=(255,255,255),outline=GOLD,width=4)
  txt(d,(360,395),"المصدر",36,MAROON)
  for i,l in enumerate(wrap(d,row.get("source_name",""),28,510)[:3]):txt(d,(360,470+i*44),l,28,INK)
  txt(d,(360,735),"اشتركوا بالقناة",56,MAROON)
  txt(d,(360,815),"تابع قناة ميد برو",46,MAR2)
  d.rounded_rectangle([42,1015,678,1135],radius=26,fill=(255,255,255),outline=GOLD,width=3)
  txt(d,(360,1055),"اشتركوا بالقناة، لا تنسوا تشتركوا بالقناة",30,INK)
  txt(d,(360,1102),"وتابعوا قناة ميد برو",30,MAROON)
 d.rounded_rectangle([70,1212,650,1226],radius=7,fill=(225,210,180))
 d.rectangle([70,1212,70+580*(seg+1)/(total_segs+1),1226],fill=GOLD)
 return img
def audio_path(row):
 script=" ".join(row["segments"])+" "+OUTRO
 h=hashlib.sha256(script.encode()).hexdigest()[:12]
 return os.path.join(ROOT,"audio",row["folder"],f"{row['id']}-{h}.mp3")
def render_one(args):
 row=args
 if row.get("status")!="approved":return (row["id"],"skipped-not-approved")
 vdir=os.path.join(ROOT,"videos",row["folder"]);os.makedirs(vdir,exist_ok=True)
 out=os.path.join(vdir,f"{row['id']}.mp4")
 if os.path.exists(out) and os.path.getsize(out)>200000:return (row["id"],"exists")
 audio=audio_path(row)
 if not os.path.exists(audio):raise RuntimeError(f"missing audio {row['id']}")
 total=dur(audio)/1.18
 nseg=len(row["segments"])
 words=[len(s.split()) for s in row["segments"]];ow=len(OUTRO.split())
 outro=max(2.6,total*ow/(sum(words)+ow));body=total-outro
 starts=[0.0]
 for w in words:starts.append(starts[-1]+body*w/sum(words))
 starts.append(total)
 bases=[base(row,i,nseg) for i in range(nseg+1)]
 tmp=out+".tmp.mp4"
 # whoosh at each segment change: filtered noise bursts, low volume, no music
 fc="[1:a]atempo=1.18[voice]"
 mix_inputs="[voice]";nw=0
 for i,st in enumerate(starts[1:-1]):
  fc+=f";[2:a]atrim=0:0.45,asetpts=PTS-STARTPTS,bandpass=f=900:w=700,volume=0.10,adelay={int(st*1000)}|{int(st*1000)}[w{i}]"
  mix_inputs+=f"[w{i}]";nw+=1
 fc+=f";{mix_inputs}amix=inputs={nw+1}:duration=first:dropout_transition=0[aout]"
 cmd=["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS_IN),"-i","-",
      "-i",audio,"-f","lavfi","-i","anoisesrc=color=pink:duration=2:sample_rate=44100",
      "-filter_complex",fc,"-map","0:v","-map","[aout]",
      "-t",f"{total:.3f}","-c:v","libx264","-preset",os.environ.get("X264_PRESET","veryfast"),
      "-crf",os.environ.get("X264_CRF","21"),"-threads","1","-pix_fmt","yuv420p",
      "-profile:v","high","-level","4.1","-r","30","-c:a","aac","-b:a","128k",
      "-movflags","+faststart",tmp]
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stderr=subprocess.PIPE)
 frames=int(total*FPS_IN)
 try:
  for fr in range(frames):
   t=fr/FPS_IN;seg=min(nseg,next(i for i in range(nseg+1) if t<starts[i+1]))
   img=bases[seg].copy()
   if seg<nseg:
    code=row["scenes"][seg];fn=SCENES.get(code,sc_check_mark)
    seg_t=t-starts[seg];seg_dur=max(0.1,starts[seg+1]-starts[seg]);prog=min(1,seg_t/seg_dur)
    # scene layer with camera push/pan + anticipation settle
    layer=Image.new("RGBA",(W,H),(0,0,0,0));ld=ImageDraw.Draw(layer,"RGBA")
    # focal warm light (brightest point) behind subject
    lx=360+90*math.sin(seg*1.7);ly=580
    for r,a in [(300,36),(220,52),(150,70)]:
     ld.ellipse([lx-r,ly-r,lx+r,ly+r],fill=(255,214,130,a))
    fn(ld,t,seg,row)
    scale=1.0+0.055*ease(prog)
    nw2,nh2=int(W*scale),int(H*scale)
    layer=layer.resize((nw2,nh2),Image.LANCZOS)
    panx=int((nw2-W)/2+16*math.sin(prog*math.pi)*(1 if seg%2 else -1))
    pany=int((nh2-H)/2)
    img.paste(layer,(-panx,-pany),layer)
    # foreground depth bokeh, fast + blurred
    fg=Image.new("RGBA",(W,H),(0,0,0,0));fd=ImageDraw.Draw(fg,"RGBA")
    for i in range(5):
     x=(i*173+int(t*46))%820-50;y=260+((i*211)%620);r=26+i*9
     fd.ellipse([x-r,y-r,x+r,y+r],fill=(255,226,170,42))
    img.paste(fg.filter(ImageFilter.GaussianBlur(9)),(0,0),fg.filter(ImageFilter.GaussianBlur(9)))
    # keyword chip (specific to this segment)
    d=ImageDraw.Draw(img,"RGBA")
    kw=row.get("keywords",[[]]*nseg)[seg]
    if kw:label(d,360,252,clean(kw[0]),MAROON,24)
   p.stdin.write(img.tobytes())
  p.stdin.close()
 except BrokenPipeError:
  pass
 err=p.stderr.read().decode(errors="ignore");p.wait()
 if p.returncode:raise RuntimeError(f"ffmpeg {row['id']}: {err[-600:]}")
 os.replace(tmp,out)
 return (row["id"],"rendered")
def main():
 ap=argparse.ArgumentParser();ap.add_argument("folder");ap.add_argument("--start",type=int,default=0)
 ap.add_argument("--count",type=int,default=10);ap.add_argument("--jobs",type=int,default=4)
 a=ap.parse_args()
 path=os.path.join(ROOT,"content",a.folder+".jsonl")
 rows=[json.loads(l) for l in open(path) if l.strip()][a.start:a.start+a.count]
 done=0;failed=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=a.jobs) as ex:
  futs={ex.submit(render_one,r):r["id"] for r in rows}
  for fut in concurrent.futures.as_completed(futs):
   try:
    rid,st=fut.result();done+=1;print(done,"/",len(rows),rid,st,flush=True)
   except Exception as e:
    failed.append(str(e));print("FAIL",e,flush=True)
 print("DONE",done,"FAILED",len(failed),flush=True)
 if failed:sys.exit(2)
if __name__=="__main__":main()
