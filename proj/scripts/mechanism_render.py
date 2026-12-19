#!/usr/bin/env python3
"""Mechanism renderer for 2000 videos: drawn organ + animated mechanism per subject,
labels from each segment's own keywords. 720x1280, 30fps output, Thmanyah."""
import argparse, concurrent.futures, hashlib, json, math, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT=os.environ.get("MEDPRO_ROOT",os.path.expanduser("~/workspace/youtube-ai-shortcut/2000-videos-20261219"))
FB=os.environ.get("THMANYAH_BOLD",os.path.expanduser("~/workspace/medpro-watani/repo/app/src/main/res/font/thmanyahsans_bold.otf"))
FR=os.environ.get("THMANYAH_REGULAR",os.path.expanduser("~/workspace/medpro-watani/repo/app/src/main/res/font/thmanyahsans_regular.otf"))
W,H=720,1280; FPS_IN=int(os.environ.get("FPS_IN","12"))
MAROON=(96,20,36); MAR2=(150,36,58); GOLD=(216,164,65); PAPER=(252,247,235)
INK=(42,26,24); RED=(205,52,58); TEAL=(38,138,138); PINK=(238,150,150)
FLESH=(247,205,190); ACID=(240,160,40); BLUE=(70,120,200); GREEN=(70,160,90)
PURPLE=(120,80,170); BROWN=(150,100,60); GREY=(120,120,125)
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
def label(d,x,y,s,color=MAROON,size=26):
 s=clean(s)[:34]; w=int(d.textlength(s,font=F(size)))+34
 x=max(w/2+8,min(W-w/2-8,x))
 d.rounded_rectangle([x-w/2,y-25,x+w/2,y+25],radius=15,fill=(255,255,255),outline=GOLD,width=3)
 txt(d,(x,y),s,size,color)
def arrow(d,x1,y1,x2,y2,color=RED,width=9):
 d.line([x1,y1,x2,y2],fill=color,width=width)
 a=math.atan2(y2-y1,x2-x1)
 for da in (2.6,-2.6):
  d.line([x2,y2,x2+26*math.cos(a+da),y2+26*math.sin(a+da)],fill=color,width=width)
def dur(p):return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
def particles(d,t,pts,color=GOLD,n=7,speed=0.25,r=9):
 # pts: polyline; move dots along it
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

def base(row,seg):
 img=Image.new("RGB",(W,H),PAPER);d=ImageDraw.Draw(img,"RGBA")
 for y in range(0,H,4):
  c=tuple(int(PAPER[i]+(238-PAPER[i])*y/H) for i in range(3));d.line([0,y,W,y],fill=c)
 d.rounded_rectangle([44,38,676,148],radius=28,fill=MAROON)
 lines=wrap(d,row["title"],36,580)[:2]
 for i,l in enumerate(lines):txt(d,(360,93+(i-(len(lines)-1)/2)*43),l,36,(255,255,255))
 label(d,606,184,"ميد برو",MAROON,23)
 label(d,160,184,clean(row["subject_ar"]).split("—")[0].strip()[:22],MAROON,20)
 cap=row["segments"][seg] if seg<4 else "اشتركوا بالقناة، لا تنسوا تشتركوا بالقناة، وتابعوا قناة ميد برو."
 lines=wrap(d,cap,32,580);bh=42+len(lines)*47
 d.rounded_rectangle([40,1058-bh//2,680,1058+bh//2],radius=26,fill=(255,255,255),outline=(220,200,165),width=3)
 for i,l in enumerate(lines):txt(d,(360,1058-bh//2+42+i*47),l,32,INK)
 d.rounded_rectangle([70,1214,650,1227],radius=6,fill=(225,210,180))
 d.rectangle([70,1214,70+580*(seg+1)/5,1227],fill=GOLD)
 return img,d

# ---------- organ drawings (center ~360,560) ----------
def heart_shape(d,cx,cy,s,pulse,col=MAR2):
 pts=[]
 for i in range(72):
  a=i/72*2*math.pi
  x=16*math.sin(a)**3;y=13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a)
  pts.append((cx+x*s*(1+0.035*pulse),cy-y*s*(1+0.035*pulse)))
 d.polygon(pts,fill=col,outline=MAROON)
def sc_heart(d,t,seg,row):
 pulse=math.sin(t*5)
 d.arc([290,240,480,470],180,360,fill=RED,width=36);d.line([462,355,462,520],fill=RED,width=30)
 d.line([300,330,300,470],fill=BLUE,width=26)
 heart_shape(d,350,570,11.5,pulse)
 d.ellipse([360,500,510,700],fill=(250,205,195),outline=GOLD,width=5)
 particles(d,t,[(462,520),(462,300),(380,255)],(255,215,130),5,0.3)
 # ECG trace
 pts=[]
 for x in range(90,631,6):
  ph=((x/90)+t*1.4)%1
  y=860-(70 if 0.45<ph<0.52 else -25 if 0.52<=ph<0.58 else 8*math.sin(ph*20))
  pts.append((x,y))
 d.line(pts,fill=TEAL,width=6)
def bronchus(d,x,y,a,length,width,depth,col):
 if depth==0 or width<3:return
 x2=x+length*math.cos(a);y2=y+length*math.sin(a)
 d.line([x,y,x2,y2],fill=col,width=int(width))
 bronchus(d,x2,y2,a-0.45,length*0.72,width*0.68,depth-1,col)
 bronchus(d,x2,y2,a+0.45,length*0.72,width*0.68,depth-1,col)
def sc_lungs(d,t,seg,row):
 breathe=1+0.04*math.sin(t*2.2)
 for cx,sgn in [(255,-1),(465,1)]:
  w2,h2=150*breathe,215*breathe
  d.ellipse([cx-w2,360-h2/2,cx+w2,360+h2*1.25],fill=PINK,outline=MAR2,width=5)
  d.ellipse([cx-w2*0.7,430,cx+w2*0.7,720],fill=(250,195,185))
 d.line([360,245,360,430],fill=TEAL,width=42)
 bronchus(d,360,430,math.pi/2-0.55,145,28,4,TEAL);bronchus(d,360,430,math.pi/2+0.55,145,28,4,TEAL)
 particles(d,t,[(360,260),(360,430),(275,560)],BLUE,6,0.35,8)
 particles(d,t,[(360,260),(360,430),(450,560)],BLUE,6,0.35,8)
 # airway inset
 cx,cy=360,830;wall=30 if seg==1 else 14;lumen=88-wall
 d.ellipse([cx-105,cy-105,cx+105,cy+105],fill=PINK,outline=MAR2,width=5)
 d.ellipse([cx-lumen,cy-lumen,cx+lumen,cy+lumen],fill=(255,252,245),outline=MAR2,width=4)
 if seg==1:
  for i in range(9):
   a=i/9*2*math.pi+0.3;x=cx+math.cos(a)*(lumen-4);y=cy+math.sin(a)*(lumen-4)
   d.ellipse([x-18,y-14,x+18,y+14],fill=(240,210,90))
def sc_skin(d,t,seg,row):
 layers=[((247,205,190),300,380),((238,160,145),380,540),((240,215,170),540,680),((250,225,120),680,800)]
 for col,y1,y2 in layers:d.rectangle([110,y1,610,y2],fill=col)
 for y in (380,540,680):d.line([110,y,610,y],fill=MAROON,width=3)
 # hair + follicle + sweat gland
 d.line([250,300,215,215],fill=BROWN,width=10);d.line([250,380,285,560],fill=BROWN,width=14)
 d.ellipse([262,540,308,600],fill=MAROON)
 for i in range(3):d.arc([430,560+i*8,540,680-i*8],0,300,fill=TEAL,width=7)
 d.line([485,575,485,300],fill=TEAL,width=8)
 particles(d,t,[(485,650),(485,320)],BLUE,4,0.2,7)
 # rash spots / immune cells rising
 for i in range(12):
  x=140+(i*83)%460;y=330+(i*47)%40+int(6*math.sin(t*3+i))
  d.ellipse([x-16,y-10,x+16,y+10],fill=RED)
 for i in range(6):
  x=160+i*80;y=760-((t*45+i*55)%330)
  d.ellipse([x-17,y-17,x+17,y+17],fill=PURPLE,outline=(255,255,255),width=3)
def sc_emergency(d,t,seg,row):
 d.rounded_rectangle([95,265,625,610],radius=30,fill=(35,40,48),outline=INK,width=5)
 pts=[]
 for x in range(125,596,5):
  ph=((x/95)+t*1.6)%1
  if seg in (0,1) and 'رجفان' in clean(row['title']): y=440+55*math.sin(x/9+t*22)*math.sin(x/31)
  else: y=440-(95 if 0.45<ph<0.52 else -35 if 0.52<=ph<0.58 else 10*math.sin(ph*20))
  pts.append((x,y))
 d.line(pts,fill=(90,230,140),width=7)
 label(d,360,320,"مراقبة القلب والنبض",TEAL,24)
 heart_shape(d,250,760,7,math.sin(t*5))
 # lungs + O2
 for cx in (430,545):d.ellipse([cx-62,665,cx+62,855],fill=PINK,outline=MAR2,width=4)
 d.line([487,640,487,740],fill=TEAL,width=22)
 particles(d,t,[(487,650),(487,760)],BLUE,5,0.4,8)
 label(d,487,900,"أكسجين وتهوية",TEAL,24)
 if seg==3:
  d.rounded_rectangle([130,855,300,925],radius=20,fill=GOLD,outline=MAROON,width=4)
  txt(d,(215,890),"صدمة/علاج",28,MAROON);arrow(d,300,875,270,800,GOLD,9)
def gland(d,cx,cy):
 d.ellipse([cx-95,cy-70,cx+95,cy+70],fill=(250,190,170),outline=MAR2,width=5)
 for i in range(14):
  a=i/14*2*math.pi;x=cx+math.cos(a)*55;y=cy+math.sin(a)*38
  d.ellipse([x-16,y-16,x+16,y+16],fill=PINK,outline=MAR2,width=2)
def sc_endocrine(d,t,seg,row):
 gland(d,215,430);label(d,215,545,"غدة صماء",MAROON,25)
 # target organ (pancreas-ish / cell)
 d.rounded_rectangle([420,360,620,500],radius=55,fill=(250,215,160),outline=BROWN,width=5)
 for i in range(8):
  x=450+(i%4)*45;y=395+(i//4)*55;d.ellipse([x-15,y-15,x+15,y+15],fill=ACID)
 label(d,520,545,"عضو هدف",BROWN,25)
 particles(d,t,[(310,430),(420,430)],GOLD,7,0.3,10)
 d.line([310,430,420,430],fill=RED,width=10)
 # feedback loop
 d.arc([180,520,560,800],15,165,fill=TEAL,width=8)
 arrow(d,205,640,215,560,TEAL,9);label(d,370,800,"تغذية راجعة تضبط الإفراز",TEAL,24)
 # glucose dots level
 lvl=0.75 if seg in (0,1) else 0.45
 d.rounded_rectangle([110,845,610,895],radius=18,outline=INK,width=4)
 d.rectangle([118,853,118+484*lvl,887],fill=ACID if lvl>0.6 else GREEN)
 label(d,360,935,"مستوى الهرمون/السكر بالدم",INK,23)
def sc_ent(d,t,seg,row):
 txtall=clean(row['title'])
 if any(k in txtall for k in ["أنف","جيوب","رعاف","شم","زكام"]):
  # nose + sinuses
  d.polygon([(360,300),(285,620),(360,660),(435,620)],fill=FLESH,outline=MAR2)
  for cx in (235,485):d.ellipse([cx-85,420,cx+85,580],fill=(190,225,235),outline=TEAL,width=5)
  particles(d,t,[(360,640),(360,430),(300,380)],BLUE,6,0.3,8)
  label(d,235,640,"جيوب أنفية",TEAL,24);label(d,485,640,"مجرى هواء",TEAL,24)
 elif any(k in txtall for k in ["حنجرة","صوت","بلع","لوز","حلق"]):
  d.rounded_rectangle([315,270,405,700],radius=36,fill=FLESH,outline=MAR2,width=5)
  d.line([330,470,390,500],fill=RED,width=12);d.line([390,470,330,500],fill=RED,width=12)
  label(d,360,760,"حبال صوتية وحنجرة",MAROON,25)
  particles(d,t,[(360,290),(360,680)],BLUE,6,0.35,8)
  for cx in (215,505):d.ellipse([cx-60,520,cx+60,660],fill=PINK,outline=MAR2,width=4)
  label(d,215,700,"لوزتان",MAR2,23)
 else:
  # ear: outer, canal, drum, cochlea
  d.arc([120,300,380,640],90,290,fill=FLESH,width=42)
  d.line([300,470,470,470],fill=BROWN,width=34)
  d.ellipse([455,395,505,545],fill=(250,225,170),outline=BROWN,width=5)
  pts=[]
  for i in range(90):
   a=i/90*math.pi*5;r=75*(1-i/130);pts.append((565+math.cos(a)*r,560+math.sin(a)*r))
  d.line(pts,fill=PURPLE,width=13)
  d.line([565,560,640,760],fill=PURPLE,width=10)
  particles(d,t,[(210,470),(470,470)],GOLD,6,0.35,8)
  label(d,210,660,"قناة الأذن",BROWN,24);label(d,480,350,"طبلة",BROWN,24);label(d,565,700,"قوقعة وعصب سمعي",PURPLE,23)
def sc_gi(d,t,seg,row):
 title=clean(row['title']);txtall=title+" "+clean(' '.join(row['segments']))
 if any(k in title for k in ["كبد","تشمع","يرقان","مرارة","حصاة مرارية","التهاب كبد"]) or (not any(k in title for k in ["مريء","بلع","حرقة","باريت","معدة","قرحة","قولون","أمعاء","إسهال","كرون","قيء","لقمة","طعام","حليب","براز","جراثيم","التهاب ويخترق","أعراض تخف"]) and any(k in txtall for k in ["تشمع الكبد","التهاب الكبد","حصيات المرارة"])): 
  d.polygon([(150,420),(470,340),(600,470),(520,640),(230,660),(140,560)],fill=(165,60,55),outline=MAROON)
  d.ellipse([470,600,560,720],fill=GREEN,outline=(40,110,60),width=5)
  d.line([515,600,515,760],fill=GREEN,width=16)
  particles(d,t,[(180,500),(400,500),(515,650),(515,760)],(255,220,130),7,0.25,9)
  label(d,340,760,"كبد يصفّي الدم ويصنع الصفراء",MAROON,24);label(d,565,800,"مرارة",GREEN,23)
 elif any(k in title for k in ["قولون","إسهال","إمساك","أمعاء","كرون","زائدة","حليب","براز","جراثيم تستعمر","التهاب ويخترق","يخترق الجدار","أعراض تخف بترك","قرحات متعددة وإسهال"]):
  pts=[(200,330),(520,330),(520,760),(200,760),(200,470),(430,470),(430,640),(290,640)]
  d.line(pts,fill=PINK,width=58,joint="curve");d.line(pts,fill=(250,205,195),width=34,joint="curve")
  particles(d,t,pts,BROWN,8,0.12,11)
  label(d,360,845,"أمعاء: امتصاص وحركة",MAR2,25)
 else:
  d.rounded_rectangle([318,250,402,590],radius=34,fill=FLESH,outline=MAR2,width=5)
  d.rounded_rectangle([342,262,378,590],radius=16,fill=(255,235,225))
  d.arc([170,510,550,740],0,180,fill=TEAL,width=15)
  d.pieslice([245,545,565,895],-40,250,fill=PINK,outline=MAR2,width=5)
  d.ellipse([300,630,520,845],fill=(250,190,180))
  for x in range(310,521,14):
   y=755+int(10*math.sin(t*3+x/28));d.ellipse([x,y,x+20,y+20],fill=ACID)
  gap=10 if seg!=1 else 36
  d.arc([300,570,420,650],90+gap,90-gap+360,fill=MAROON,width=18)
  particles(d,t,[(360,700),(360,320)],ACID,7,0.2,9)
  label(d,180,330,"المريء",MAROON,24);label(d,545,600,"مصرة سفلية",MAROON,23);label(d,505,860,"حمض المعدة",(170,100,10),24)
def sc_guyton(d,t,seg,row):
 txtall=clean(row['title'])
 if any(k in txtall for k in ["غشاء","قناة أيونية","جهد الغشاء"]) or ("قلب" not in txtall and any(k in clean(' '.join(row['segments'])) for k in ["غشاء الخلية","قنوات الصوديوم","جهد الفعل"])):
  d.rectangle([110,430,610,475],fill=ACID);d.rectangle([110,545,610,590],fill=ACID)
  for x in range(130,601,42):
   d.ellipse([x-14,445,x+14,473],fill=GOLD);d.ellipse([x-14,547,x+14,575],fill=GOLD)
  d.rounded_rectangle([320,410,400,610],radius=24,fill=TEAL,outline=INK,width=4)
  particles(d,t,[(360,340),(360,680)],BLUE,7,0.3,10)
  label(d,360,330,"خارج الخلية",BLUE,24);label(d,360,720,"داخل الخلية",PURPLE,24);label(d,545,510,"قناة أيونية",TEAL,23)
 else:
  sc_heart(d,t,seg,row)
  # vessel narrowing inset
  d.rounded_rectangle([150,760,570,850],radius=40,fill=PINK,outline=MAR2,width=4)
  d.polygon([(300,760),(420,760),(390,805),(330,805)],fill=ACID)
  particles(d,t,[(170,805),(550,805)],RED,6,0.35,8)
def sc_katzung(d,t,seg,row):
 # synapse / receptor
 d.ellipse([150,280,430,520],fill=(250,215,200),outline=MAR2,width=5)
 for i in range(7):
  x=205+(i%4)*55;y=345+(i//4)*70;d.ellipse([x-17,y-17,x+17,y+17],fill=PURPLE)
 label(d,290,565,"نهاية عصبية/خلية",PURPLE,23)
 d.rectangle([110,620,610,665],fill=ACID)
 for x in (230,360,490):
  d.rounded_rectangle([x-34,600,x+34,730],radius=20,fill=TEAL,outline=INK,width=4)
  d.polygon([(x-20,600),(x,635),(x+20,600)],fill=PAPER)
 label(d,360,775,"مستقبلات على الخلية الهدف",TEAL,24)
 particles(d,t,[(290,520),(290,610)],PURPLE,6,0.3,9)
 # drug pill
 px=520+int(18*math.sin(t*2));py=380
 d.rounded_rectangle([px-70,py-32,px+70,py+32],radius=32,fill=(255,255,255),outline=TEAL,width=5)
 d.rectangle([px-70,py-32,px,py+32],fill=TEAL)
 label(d,520,470,"دواء يرتبط أو يحجب",TEAL,23)
 arrow(d,470,430,400,560,TEAL,8)
 if seg==3:
  d.ellipse([500,760,620,880],outline=GREEN,width=10);d.line([530,820,565,855],fill=GREEN,width=12);d.line([565,855,605,790],fill=GREEN,width=12)
def kidney_shape(d,cx,cy,s=1):
 d.pieslice([cx-125*s,cy-200*s,cx+125*s,cy+200*s],-70,250,fill=MAR2,outline=MAROON,width=6)
 d.pieslice([cx-65*s,cy-120*s,cx+105*s,cy+140*s],-60,240,fill=PINK)
 d.ellipse([cx-35*s,cy-60*s,cx+75*s,cy+80*s],fill=(250,215,200))
def sc_kidney(d,t,seg,row):
 d.line([90,430,290,500],fill=RED,width=26)
 particles(d,t,[(90,430),(300,500)],(255,215,130),6,0.3,9)
 label(d,150,360,"دم وارد",RED,24)
 kidney_shape(d,400,560)
 label(d,250,800,"كلية ترشّح",MAROON,25)
 d.line([475,690,545,825],fill=TEAL,width=18)
 d.ellipse([470,805,645,935],fill=(190,225,235),outline=TEAL,width=5)
 particles(d,t,[(475,700),(555,870)],BLUE,5,0.3,8)
 label(d,558,765,"بول للمثانة",TEAL,23)
 # nephron inset
 d.arc([120,600,250,730],0,300,fill=PURPLE,width=10);d.ellipse([160,615,215,670],fill=RED)
 label(d,185,765,"كبيبة ونفرون",PURPLE,22)
def sc_micro(d,t,seg,row):
 txtall=clean(row['title']+" "+" ".join(row['segments']))
 if any(k in txtall for k in ["فيروس","فيروسي"]):
  cx,cy=330,540;d.ellipse([cx-130,cy-130,cx+130,cy+130],fill=PURPLE,outline=INK,width=5)
  for i in range(16):
   a=i/16*2*math.pi;x2=cx+math.cos(a)*185;y2=cy+math.sin(a)*185
   d.line([cx+math.cos(a)*125,cy+math.sin(a)*125,x2,y2],fill=PURPLE,width=10)
   d.ellipse([x2-18,y2-18,x2+18,y2+18],fill=GOLD)
  pts=[(cx-70+i*14,cy+int(45*math.sin(i/2.2+t*3))) for i in range(11)];d.line(pts,fill=(255,255,255),width=9)
  label(d,330,810,"فيروس: غلاف وبروتينات سطح",PURPLE,24)
 else:
  # bacteria rods + immune cell
  for i in range(6):
   x=170+(i%3)*150;y=380+(i//3)*190+int(10*math.sin(t*2+i))
   d.rounded_rectangle([x-75,y-34,x+75,y+34],radius=34,fill=TEAL,outline=INK,width=4)
   for j in range(5):d.line([x-60+j*30,y-30,x-75+j*30,y-62],fill=TEAL,width=5)
  label(d,320,700,"جراثيم تتكاثر",TEAL,25)
 # antibody Y shapes attacking
 for i in range(5):
  x=150+i*105;y=830-int(25*math.sin(t*3+i))
  d.line([x,y,x,y-55],fill=GOLD,width=11);d.line([x,y-55,x-28,y-95],fill=GOLD,width=11);d.line([x,y-55,x+28,y-95],fill=GOLD,width=11)
 label(d,360,905,"أجسام مضادة ومناعة",BROWN,24)
def sc_neuro(d,t,seg,row):
 # brain
 d.ellipse([170,270,550,620],fill=PINK,outline=MAR2,width=6)
 for i in range(9):
  x=220+(i%3)*110;y=340+(i//3)*85
  d.arc([x-45,y-35,x+45,y+35],20,320,fill=MAR2,width=6)
 d.line([360,270,360,620],fill=MAR2,width=5)
 label(d,360,665,"دماغ",MAROON,26)
 # vessel with clot / bleed by seg
 d.line([110,760,610,760],fill=RED,width=34)
 particles(d,t,[(120,760),(600,760)],(255,215,130),7,0.3,9)
 if seg in (0,1):
  d.ellipse([330,725,410,795],fill=ACID,outline=BROWN,width=4);label(d,370,835,"جلطة تسد شرياناً",BROWN,24)
 # neuron
 d.ellipse([130,790,205,865],fill=PURPLE)
 d.line([205,828,520,828],fill=PURPLE,width=12)
 for x in (300,390,480):d.line([x,800,x,856],fill=GOLD,width=8)
 particles(d,t,[(210,828),(515,828)],GOLD,5,0.4,8)
def sc_onco(d,t,seg,row):
 # dividing tumor cells
 cells=[(250,430,95),(430,400,80),(340,590,105),(520,580,70),(190,640,65)]
 for i,(x,y,r) in enumerate(cells):
  rr=r+int(6*math.sin(t*2.5+i))
  d.ellipse([x-rr,y-rr,x+rr,y+rr],fill=(250,200,210),outline=PURPLE,width=5)
  d.ellipse([x-rr//2,y-rr//2,x+rr//2,y+rr//2],fill=PURPLE)
 label(d,360,790,"خلايا تنقسم بلا ضبط",PURPLE,25)
 # new vessels feeding
 for x2 in (250,430,520):
  d.line([110,860,x2,640],fill=RED,width=12)
 particles(d,t,[(110,860),(340,650)],(255,215,130),6,0.25,8)
 label(d,180,900,"أوعية جديدة تغذي الورم",RED,23)
 if seg==3:
  arrow(d,600,300,500,420,GREEN,11);label(d,585,270,"علاج موجه",GREEN,24)
def sc_eye(d,t,seg,row):
 cx,cy=360,560
 d.ellipse([cx-230,cy-230,cx+230,cy+230],fill=(255,252,245),outline=INK,width=6)
 d.ellipse([cx-105,cy-105,cx+105,cy+105],fill=BROWN,outline=INK,width=4)
 d.ellipse([cx-45,cy-45,cx+45,cy+45],fill=(20,20,25))
 d.ellipse([cx-205,cy-80,cx-145,cy+80],fill=(190,225,235),outline=BLUE,width=4)
 label(d,150,330,"قرنية وعدسة",BLUE,23)
 # retina + optic nerve
 d.arc([cx-225,cy-225,cx+225,cy+225],-55,55,fill=RED,width=18)
 d.line([cx+225,cy,cx+300,cy+40],fill=GOLD,width=26)
 label(d,575,330,"شبكية وعصب بصري",RED,23)
 # light rays focusing
 for dy in (-150,-60,60,150):
  d.line([70,cy+dy,cx-170,cy],fill=ACID,width=6)
  d.line([cx-170,cy,cx+205,cy+dy//3],fill=ACID,width=4)
 label(d,150,860,"ضوء يتركز على الشبكية",BROWN,24)
def sc_bone(d,t,seg,row):
 txtall=clean(row['title']+" "+" ".join(row['segments']))
 if any(k in txtall for k in ["مفصل","غضروف","ركبة","ورك","كتف"]):
  d.rounded_rectangle([250,270,470,520],radius=70,fill=(250,240,220),outline=BROWN,width=6)
  d.rounded_rectangle([250,600,470,850],radius=70,fill=(250,240,220),outline=BROWN,width=6)
  d.ellipse([255,500,465,620],fill=(190,225,235),outline=TEAL,width=5)
  label(d,360,560,"غضروف وسائل مفصلي",TEAL,23)
  d.line([250,420,150,640],fill=MAR2,width=16);d.line([470,420,570,640],fill=MAR2,width=16)
  label(d,150,700,"أربطة",MAR2,23)
 else:
  # long bone with fracture / healing callus
  d.rounded_rectangle([300,270,420,850],radius=55,fill=(250,240,220),outline=BROWN,width=6)
  d.ellipse([270,250,450,390],fill=(250,240,220),outline=BROWN,width=6)
  d.ellipse([270,730,450,870],fill=(250,240,220),outline=BROWN,width=6)
  d.line([305,560,415,520],fill=RED,width=10)
  heal=0.4+0.6*(seg/3 if seg<4 else 1)
  d.ellipse([360-95*heal,540-55*heal,360+95*heal,540+55*heal],outline=GREEN,width=12)
  label(d,545,540,"دشبذ يلتئم",GREEN,24);label(d,175,540,"كسر",RED,25)
  particles(d,t,[(360,300),(360,820)],GOLD,6,0.2,8)
def sc_psych(d,t,seg,row):
 # brain + synapse zoom
 d.ellipse([190,260,530,560],fill=PINK,outline=MAR2,width=6)
 for i in range(6):
  x=255+(i%3)*105;y=335+(i//3)*95;d.arc([x-42,y-32,x+42,y+32],20,320,fill=MAR2,width=6)
 label(d,360,600,"دماغ ودوائر مزاج وتفكير",MAROON,24)
 # synapse
 d.ellipse([150,660,360,830],fill=(250,215,200),outline=MAR2,width=5)
 d.rectangle([110,875,610,915],fill=ACID)
 for x in (230,360,490):d.rounded_rectangle([x-30,855,x+30,960],radius=16,fill=TEAL,outline=INK,width=3)
 particles(d,t,[(255,820),(255,880)],PURPLE,6,0.35,9)
 label(d,520,760,"ناقل عصبي بالمشبك",PURPLE,23)
def sc_joint(d,t,seg,row):
 d.rounded_rectangle([245,260,475,520],radius=75,fill=(250,240,220),outline=BROWN,width=6)
 d.rounded_rectangle([245,605,475,865],radius=75,fill=(250,240,220),outline=BROWN,width=6)
 # inflamed synovium pannus
 for i in range(10):
  x=270+i*20;y=560+int(18*math.sin(t*3+i))
  d.ellipse([x-22,y-30,x+22,y+30],fill=RED)
 d.ellipse([255,505,465,620],outline=RED,width=8)
 label(d,360,905,"غشاء مفصلي ملتهب يأكل الغضروف",RED,23)
 for i in range(6):
  x=140+i*88;y=760-((t*40+i*60)%420)
  d.ellipse([x-16,y-16,x+16,y+16],fill=PURPLE,outline=(255,255,255),width=3)
 label(d,150,330,"خلايا مناعة",PURPLE,23)
def sc_path(d,t,seg,row):
 # vessel cross-section, WBC migrating to tissue
 d.rounded_rectangle([110,330,610,560],radius=90,fill=(250,205,195),outline=MAR2,width=6)
 d.rounded_rectangle([140,385,580,505],radius=60,fill=(255,235,225))
 particles(d,t,[(150,445),(570,445)],RED,9,0.35,13)
 for i,x in enumerate((240,360,480)):
  y=445+((t*35+i*40)%130)
  d.ellipse([x-30,y-30,x+30,y+30],fill=PURPLE,outline=(255,255,255),width=4)
  d.ellipse([x-13,y-13,x+13,y+13],fill=(90,50,140))
 label(d,360,640,"كريات بيضاء تعبر جدار الوعاء",PURPLE,24)
 # tissue cells below, swelling
 for i in range(8):
  x=150+(i%4)*140;y=730+(i//4)*120
  r=48+int(7*math.sin(t*2.5+i));d.ellipse([x-r,y-r,x+r,y+r],fill=(250,225,190),outline=BROWN,width=4)
  d.ellipse([x-16,y-16,x+16,y+16],fill=BROWN)
 label(d,360,935,"نسيج ملتهب متورم",BROWN,24)
def sc_uro(d,t,seg,row):
 kidney_shape(d,235,470,0.85);label(d,235,700,"كلية",MAROON,24)
 d.line([320,590,430,760],fill=TEAL,width=20)
 # stone in ureter
 sx,sy=385,685
 d.polygon([(sx-34,sy),(sx-10,sy-38),(sx+30,sy-20),(sx+36,sy+25),(sx,sy+42),(sx-30,sy+25)],fill=BROWN,outline=INK)
 label(d,520,650,"حصاة تسد الحالب",BROWN,24)
 d.ellipse([390,755,610,925],fill=(190,225,235),outline=TEAL,width=5)
 label(d,500,845,"مثانة",TEAL,25)
 particles(d,t,[(300,560),(385,670)],BLUE,5,0.25,8)
 # prostate hint
 d.ellipse([455,900,545,965],fill=PINK,outline=MAR2,width=4)
def sc_blood(d,t,seg,row):
 d.rounded_rectangle([90,380,630,700],radius=150,fill=(250,205,195),outline=MAR2,width=6)
 d.rounded_rectangle([120,450,600,630],radius=90,fill=(255,225,215))
 for i in range(14):
  x=150+((i*97+int(t*90))%450);y=490+(i*53)%110
  d.ellipse([x-34,y-24,x+34,y+24],fill=RED,outline=MAROON,width=3)
  d.ellipse([x-15,y-10,x+15,y+10],fill=(250,170,160))
 for i in range(4):
  x=190+i*115;y=540+int(25*math.sin(t*3+i))
  d.ellipse([x-30,y-30,x+30,y+30],fill=PURPLE,outline=(255,255,255),width=4)
 for i in range(8):
  x=160+(i*61+int(t*60))%430;y=600+(i*29)%45
  d.ellipse([x-12,y-12,x+12,y+12],fill=GOLD)
 label(d,360,770,"كريات حمر وبيض وصفيحات بالوعاء",MAROON,24)
 # marrow bone inset
 d.rounded_rectangle([250,815,470,905],radius=40,fill=(250,240,220),outline=BROWN,width=5)
 d.ellipse([290,835,430,885],fill=RED)
 label(d,360,945,"نقي عظم يصنع خلايا الدم",BROWN,23)

SCENES={
 "cardiology":sc_heart,"chest":sc_lungs,"dermatology":sc_skin,"emergency-icu":sc_emergency,
 "endocrine":sc_endocrine,"ent":sc_ent,"gi-liver":sc_gi,"guyton-physiology":sc_guyton,
 "katzung-pharma":sc_katzung,"kidney":sc_kidney,"microbiology":sc_micro,"neurology":sc_neuro,
 "oncology":sc_onco,"ophthalmology":sc_eye,"orthopedics":sc_bone,"psychiatry":sc_psych,
 "rheumatology":sc_joint,"robbins-pathology":sc_path,"urology":sc_uro,"wintrobe-hematology":sc_blood,
}
def bake_labels(img,row,seg):
 d=ImageDraw.Draw(img,"RGBA")
 kws=[clean(k) for k in row["keywords"][seg]][:3]
 pos=[(165,255),(555,255),(360,945)]
 for (x,y),kw in zip(pos,kws):label(d,x,y,kw,MAROON,25)
def segment_overlay(d,row,seg,t):
 if seg==2:
  # diagnostic magnifier
  d.ellipse([520,700,650,830],outline=INK,width=8);d.line([630,815,690,885],fill=INK,width=14)
 elif seg==3:
  d.ellipse([55,700,165,810],outline=GREEN,width=9)
  d.line([82,758,108,785],fill=GREEN,width=11);d.line([108,785,145,725],fill=GREEN,width=11)

def audio_path(row,subject):
 script=" ".join(row["segments"])+" "+OUTRO
 h=hashlib.sha256(script.encode()).hexdigest()[:12]
 return os.path.join(ROOT,"audio",subject,f"{row['id']}-{h}.mp3")
def render_one(args):
 row,subject=args
 if row.get("status")!="approved":return (row["id"],"skipped")
 vdir=os.path.join(ROOT,"videos-mechanism",subject);os.makedirs(vdir,exist_ok=True)
 out=os.path.join(vdir,f"{row['id']}.mp4")
 if os.path.exists(out) and os.path.getsize(out)>200000:return (row["id"],"exists")
 audio=audio_path(row,subject)
 if not os.path.exists(audio):raise RuntimeError(f"missing audio {row['id']}")
 total=dur(audio)/1.18
 words=[len(s.split()) for s in row["segments"]];ow=len(OUTRO.split())
 outro=max(2.4,total*ow/(sum(words)+ow));body=total-outro
 starts=[0.0]
 for w in words:starts.append(starts[-1]+body*w/sum(words))
 starts.append(total)
 bases=[base(row,i)[0] for i in range(5)]
 overlays=[]
 for i in range(4):
  ov=Image.new('RGBA',(W,H),(0,0,0,0));bake_labels(ov,row,i);overlays.append(ov)
 _d=ImageDraw.Draw(bases[4],"RGBA")
 txt(_d,(360,400),"المصدر",36,MAROON)
 for i,l in enumerate(wrap(_d,row["source_name"],27,540)[:3]):txt(_d,(360,475+i*44),l,27,INK)
 txt(_d,(360,680),"اشتركوا بالقناة",56,MAROON);txt(_d,(360,760),"تابع قناة ميد برو",46,MAR2)
 tmp=out+".tmp.mp4"
 cmd=["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS_IN),"-i","-",
      "-i",audio,"-filter_complex","[1:a]atempo=1.18[aout]","-map","0:v","-map","[aout]",
      "-t",f"{total:.3f}","-c:v","libx264","-preset",os.environ.get("X264_PRESET","veryfast"),"-crf",os.environ.get("X264_CRF","23"),"-threads","1","-pix_fmt","yuv420p",
      "-profile:v","high","-level","4.1","-r","30","-c:a","aac","-b:a","128k","-movflags","+faststart",tmp]
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stderr=subprocess.PIPE)
 frames=int(total*FPS_IN)
 try:
  for fr in range(frames):
   t=fr/FPS_IN;seg=min(4,next(i for i in range(5) if t<starts[i+1]))
   img=bases[seg].copy();d=ImageDraw.Draw(img,"RGBA")
   if seg<4:
    SCENES[subject](d,t,seg,row);segment_overlay(d,row,seg,t);img.paste(overlays[seg],(0,0),overlays[seg])
   p.stdin.write(img.tobytes())
  p.stdin.close()
 except BrokenPipeError:
  pass
 err=p.stderr.read().decode(errors="ignore");p.wait()
 if p.returncode:raise RuntimeError(f"ffmpeg {row['id']}: {err[-500:]}")
 os.replace(tmp,out)
 return (row["id"],"rendered")
def main():
 ap=argparse.ArgumentParser();ap.add_argument("subject")
 ap.add_argument("--start",type=int,default=0);ap.add_argument("--count",type=int,default=100)
 ap.add_argument("--jobs",type=int,default=4)
 a=ap.parse_args()
 rows=[json.loads(l) for l in open(os.path.join(ROOT,"content",a.subject+".jsonl")) if l.strip()]
 rows=rows[a.start:a.start+a.count]
 done=0;failed=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=a.jobs) as ex:
  futs={ex.submit(render_one,(r,a.subject)):r["id"] for r in rows}
  for fut in concurrent.futures.as_completed(futs):
   try:
    rid,st=fut.result();done+=1;print(done,"/",len(rows),rid,st,flush=True)
   except Exception as e:
    failed.append(str(e));print("FAIL",e,flush=True)
 print("DONE",done,"FAILED",len(failed),flush=True)
 if failed:sys.exit(2)
if __name__=="__main__":main()
