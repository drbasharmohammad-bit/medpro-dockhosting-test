#!/usr/bin/env python3
"""على نبضك — الحلقة الأولى، أول 5 دقائق، كرتون animation بالكامل.
Deterministic 2D cartoon renderer: articulated characters (two-segment arms),
talking mouths, blinking, gestures, idle breathing, animated ECG/heart model.
Renders 1280x720 frames piped to ffmpeg -> 1920x1080 master + 720p sample.
Usage: render_cartoon.py [dialogue.m4a] [out1080.mp4] [out720.mp4]
       render_cartoon.py --stills  (write QA stills only)
"""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, features

BASE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1280, 720, 30
RAQM = features.check("raqm")
if not RAQM:
    import arabic_reshaper
    from bidi.algorithm import get_display

def ar(s):
    return s if RAQM else get_display(arabic_reshaper.reshape(s))

def font(size, bold=False, medium=False):
    name = "thmanyahsans_bold.otf" if bold else (
        "thmanyahsans_medium.otf" if medium else "thmanyahsans_regular.otf")
    return ImageFont.truetype(os.path.join(BASE, "assets", name), size)

def text(d, xy, s, f, fill, anchor="mm"):
    kw = {"direction": "rtl", "language": "ar"} if RAQM else {}
    d.text(xy, ar(s), font=f, fill=fill, anchor=anchor, **kw)

def text_w(d, s, f):
    kw = {"direction": "rtl", "language": "ar"} if RAQM else {}
    return d.textlength(ar(s), font=f, **kw)

# palette — maroon / gold / ivory identity
MAROON = (107, 18, 41); MAROON_D = (66, 10, 26); GOLD = (201, 162, 75)
IVORY = (247, 241, 227); CREAM = (252, 248, 238); INK = (36, 16, 22)
SKIN = (243, 198, 160); SKIN2 = (232, 178, 138)

DATA = json.load(open(os.path.join(BASE, "lines.json"), encoding="utf-8"))
INTRO, LINES, TOTAL = DATA["intro"], DATA["lines"], DATA["total"]

CHARS = {
    "خالد منصور": dict(skin=SKIN2, hair=(70, 62, 58), style="khaled",
                       top=(214, 205, 188), bottom=(52, 48, 58), accent=(90, 84, 96)),
    "يوسف ناصر": dict(skin=SKIN, hair=(38, 28, 24), style="yusuf",
                      top=(46, 94, 140), bottom=(70, 70, 78), accent=GOLD),
    "رنا خليل": dict(skin=SKIN, hair=(247, 241, 227), style="rana",
                     top=(247, 241, 227), bottom=(36, 16, 22), accent=MAROON),
    "د. ليلى حداد": dict(skin=SKIN, hair=(44, 30, 26), style="layla",
                         top=MAROON, bottom=(36, 16, 22), accent=GOLD),
    "هالة منصور": dict(skin=SKIN, hair=(128, 30, 52), style="hala",
                       top=(150, 52, 74), bottom=(96, 28, 46), accent=GOLD),
}
# clinic floor positions (x, feet_y, scale, facing +1 right / -1 left)
POS = {"خالد منصور": (215, 648, 0.92, 1), "يوسف ناصر": (470, 660, 1.0, -1),
       "رنا خليل": (735, 656, 0.97, -1), "د. ليلى حداد": (1010, 662, 1.0, -1)}
POS_PHONE = {"خالد منصور": (170, 648, 0.88, 1), "يوسف ناصر": (395, 660, 0.95, -1),
             "رنا خليل": (600, 656, 0.92, -1), "د. ليلى حداد": (800, 662, 0.95, -1)}

def lerp(a, b, k): return a + (b - a) * k
def clamp01(x): return max(0.0, min(1.0, x))
def smooth(x): x = clamp01(x); return x * x * (3 - 2 * x)

# ---------------- backgrounds ----------------
def clinic_bg():
    img = Image.new("RGB", (W, H), (243, 232, 210)); d = ImageDraw.Draw(img, "RGBA")
    for y in range(0, 520, 4):  # warm wall gradient
        k = y / 520
        d.rectangle([0, y, W, y + 4], fill=(int(lerp(250, 238, k)), int(lerp(242, 222, k)), int(lerp(224, 196, k))))
    d.rectangle([0, 500, W, 528], fill=MAROON)                     # wainscot band
    d.rectangle([0, 528, W, H], fill=(222, 199, 168))              # floor
    for i in range(-6, 14):                                        # floor boards perspective
        d.line([640 + i * 60, 528, 640 + i * 150, H], fill=(205, 180, 146), width=3)
    d.line([0, 600, W, 600], fill=(205, 180, 146), width=3)
    d.ellipse([300, 585, 980, 705], fill=(150, 44, 62))            # rug
    d.ellipse([340, 600, 940, 692], outline=GOLD, width=4)
    # arched window with morning sky + rooftops
    d.rounded_rectangle([70, 60, 330, 400], 90, fill=(188, 222, 235), outline=(120, 84, 60), width=10)
    d.ellipse([225, 95, 290, 160], fill=(250, 214, 120))
    for x, h, c in [(85, 120, (214, 170, 140)), (150, 170, (196, 150, 128)), (225, 105, (222, 184, 150))]:
        d.rectangle([x, 400 - h, x + 75, 400], fill=c)
        d.polygon([(x - 4, 400 - h), (x + 38, 400 - h - 26), (x + 79, 400 - h)], fill=(150, 84, 70))
    d.line([200, 66, 200, 400], fill=(120, 84, 60), width=7)
    d.line([76, 235, 324, 235], fill=(120, 84, 60), width=7)
    # poster: cartoon heart + title
    d.rounded_rectangle([520, 55, 770, 330], 18, fill=CREAM, outline=GOLD, width=5)
    text(d, (645, 92), "قلبك مدينة", font(34, bold=True), MAROON)
    draw_heart(d, 645, 215, 72, (196, 40, 64))
    # door right
    d.rounded_rectangle([1105, 90, 1245, 528], 14, fill=(146, 96, 66), outline=(110, 70, 46), width=6)
    d.rounded_rectangle([1125, 120, 1225, 300], 10, outline=(110, 70, 46), width=4)
    d.ellipse([1118, 320, 1140, 342], fill=GOLD)
    # clinic sign
    d.rounded_rectangle([845, 62, 1075, 128], 16, fill=MAROON)
    text(d, (960, 95), "عيادة القلب", font(34, bold=True), IVORY)
    # shelf with books + plant pot left of poster
    d.rectangle([380, 300, 500, 312], fill=(120, 84, 60))
    for i, c in enumerate([(150, 44, 62), (46, 94, 140), GOLD, (70, 130, 110), MAROON]):
        d.rounded_rectangle([390 + i * 22, 252, 408 + i * 22, 300], 3, fill=c)
    # desk with heart model stand (model drawn animated later at 905,470)
    d.rounded_rectangle([820, 500, 1060, 522], 8, fill=(122, 82, 56))
    d.rectangle([845, 522, 865, 640], fill=(100, 66, 44)); d.rectangle([1015, 522, 1035, 640], fill=(100, 66, 44))
    d.rounded_rectangle([845, 470, 930, 500], 6, fill=(255, 255, 255), outline=(200, 190, 170), width=2)  # papers
    # chairs
    for cx in (215, 1085):
        d.rounded_rectangle([cx - 84, 455, cx + 84, 560], 22, fill=(150, 44, 62))
        d.rounded_rectangle([cx - 88, 545, cx + 88, 578], 12, fill=(128, 34, 52))
        d.rectangle([cx - 58, 575, cx - 44, 650], fill=(90, 60, 44)); d.rectangle([cx + 44, 575, cx + 58, 650], fill=(90, 60, 44))
    # ECG monitor shell (trace animated later)
    d.rounded_rectangle([892, 142, 1072, 262], 14, fill=(30, 34, 44), outline=(70, 78, 92), width=4)
    return img

def home_bg():
    img = Image.new("RGB", (W, H), (238, 220, 198)); d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 520, W, H], fill=(214, 188, 156))
    d.rounded_rectangle([880, 70, 1150, 360], 80, fill=(196, 226, 238), outline=(120, 84, 60), width=9)
    d.ellipse([1060, 105, 1120, 165], fill=(250, 214, 120))
    d.rectangle([880, 300, 1150, 360], fill=(170, 150, 128))
    # family photo frame (cartoon hearts, no faces)
    d.rounded_rectangle([120, 90, 330, 270], 12, fill=CREAM, outline=GOLD, width=5)
    draw_heart(d, 190, 175, 34, (196, 40, 64)); draw_heart(d, 262, 185, 26, (150, 44, 62))
    text(d, (225, 242), "بيتنا", font(26, bold=True), MAROON)
    # sofa + lamp + plant
    d.rounded_rectangle([90, 440, 520, 600], 36, fill=(128, 34, 52))
    d.rounded_rectangle([70, 520, 540, 640], 30, fill=(150, 44, 62))
    d.rectangle([1080, 330, 1092, 640], fill=(90, 60, 44))
    d.polygon([(1035, 330), (1137, 330), (1112, 250), (1060, 250)], fill=(250, 224, 160))
    d.polygon([(640, 640), (700, 640), (688, 565), (652, 565)], fill=(170, 90, 60))
    for ang in (-50, -25, 0, 25, 50):
        x2 = 670 + 85 * math.sin(math.radians(ang)); y2 = 565 - 105 * math.cos(math.radians(ang))
        d.line([670, 565, x2, y2], fill=(70, 130, 90), width=9)
        d.ellipse([x2 - 20, y2 - 14, x2 + 20, y2 + 14], fill=(86, 150, 104))
    return img

def draw_heart(d, cx, cy, s, color, outline=None):
    pts = []
    for i in range(61):
        t = i / 60 * 2 * math.pi
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((cx + x * s / 17, cy - y * s / 17))
    d.polygon(pts, fill=color, outline=outline, width=4 if outline else 1)
    d.ellipse([cx - s * .52, cy - s * .62, cx - s * .18, cy - s * .3], fill=(255, 255, 255, 90))

CLINIC = clinic_bg(); HOME = home_bg()

# ---------------- character rig ----------------
def limb(d, p0, p1, p2, width, color):
    d.line([p0, p1], fill=color, width=width); d.line([p1, p2], fill=color, width=max(8, width - 5))
    d.ellipse([p1[0] - width/2, p1[1] - width/2, p1[0] + width/2, p1[1] + width/2], fill=color)

def hand(d, p, r, skin, fingers=True):
    d.ellipse([p[0]-r, p[1]-r, p[0]+r, p[1]+r], fill=skin, outline=(196, 140, 100), width=2)
    if fingers:
        for a in (-0.7, -0.25, 0.2, 0.65):
            d.line([p, (p[0] + math.sin(a) * r * 1.5, p[1] + math.cos(a) * r * 1.5)],
                   fill=skin, width=max(4, int(r * .42)))

def draw_char(d, name, x, feet, scale, facing, t, speaking, look=0.0, phone=False,
              seated=False, gesture_seed=0):
    c = CHARS[name]; s = scale
    bob = math.sin(t * 2.1 + gesture_seed) * 3 * s
    if speaking: bob += abs(math.sin(t * 5.2 + gesture_seed)) * 3.5 * s
    hip_y = feet - (150 if seated else 205) * s + bob * .4
    shoulder_y = hip_y - 138 * s + bob
    head_cy = shoulder_y - 78 * s + bob
    head_r = 54 * s
    lean = (6 * s if speaking else 0) * facing + math.sin(t * 1.3 + gesture_seed) * 2.5 * s
    hx = x + lean
    # shadow
    d.ellipse([x - 78*s, feet - 14*s, x + 78*s, feet + 8*s], fill=(0, 0, 0, 42))
    # legs
    if seated:
        for dx in (-30, 30):
            knee = (x + dx*s + 34*s*facing, hip_y + 52*s); foot = (knee[0] + 6*s, feet - 6*s)
            limb(d, (x + dx*s, hip_y), knee, foot, int(30*s), c["bottom"])
            d.rounded_rectangle([foot[0]-8*s, feet-16*s, foot[0]+34*s*facing if facing>0 else foot[0]+8*s, feet-2*s], 7, fill=(40, 32, 34))
    else:
        sway = math.sin(t * 2.1 + gesture_seed) * 4 * s
        for dx, ph in ((-26, 0), (26, math.pi)):
            foot = (x + dx*s + math.sin(t*2.1+gesture_seed+ph)*3*s, feet - 4*s)
            knee = ((x + dx*s + foot[0]) / 2 + sway*.3, (hip_y + feet) / 2)
            limb(d, (x + dx*s, hip_y), knee, foot, int(30*s), c["bottom"])
            d.rounded_rectangle([foot[0]-16*s, feet-15*s, foot[0]+26*s, feet-2*s], 7, fill=(40, 32, 34))
    # torso (dress for Hala, coat for doctors)
    tw = 62*s if c["style"] != "khaled" else 72*s
    if c["style"] == "hala":
        d.polygon([(hx-tw, shoulder_y), (hx+tw, shoulder_y), (x+88*s, feet-70*s), (x-88*s, feet-70*s)], fill=c["top"])
        d.line([hx-tw+8*s, shoulder_y+95*s, hx+tw-8*s, shoulder_y+95*s], fill=GOLD, width=int(5*s))
    else:
        d.rounded_rectangle([hx-tw, shoulder_y-8*s, hx+tw, hip_y+26*s], int(30*s), fill=c["top"])
        if c["style"] in ("layla", "yusuf"):  # white coat open over shirt
            d.polygon([(hx-tw-6*s, shoulder_y-10*s), (hx-14*s, shoulder_y-4*s), (hx-20*s, hip_y+58*s), (hx-tw-10*s, hip_y+58*s)], fill=(255,255,255))
            d.polygon([(hx+tw+6*s, shoulder_y-10*s), (hx+14*s, shoulder_y-4*s), (hx+20*s, hip_y+58*s), (hx+tw+10*s, hip_y+58*s)], fill=(255,255,255))
            d.line([hx-tw-6*s, shoulder_y-10*s, hx-tw-10*s, hip_y+58*s], fill=(205,205,210), width=3)
            d.line([hx+tw+6*s, shoulder_y-10*s, hx+tw+10*s, hip_y+58*s], fill=(205,205,210), width=3)
        if c["style"] == "khaled":  # belly + buttons
            d.ellipse([hx-52*s, shoulder_y+52*s, hx+52*s, hip_y+34*s], fill=c["top"])
            for i in range(3):
                d.ellipse([hx-4*s, shoulder_y+(38+i*34)*s, hx+4*s, shoulder_y+(46+i*34)*s], fill=(90,84,96))
        if c["style"] == "rana":
            d.rectangle([hx+18*s, shoulder_y+42*s, hx+52*s, shoulder_y+58*s], fill=MAROON)
    # arms: speaker gestures with front arm; phone arm to ear; else relaxed sway
    sh_l = (hx - tw + 6*s, shoulder_y + 14*s); sh_r = (hx + tw - 6*s, shoulder_y + 14*s)
    def arm(sh, side, mode):
        if mode == "phone":
            elbow = (sh[0] + side*52*s, sh[1] + 78*s); wrist = (hx + side*(head_r-4*s), head_cy + 16*s)
        elif mode == "gesture":
            ph = t * 3.4 + gesture_seed
            elbow = (sh[0] + side*46*s, sh[1] + 74*s + math.sin(ph)*8*s)
            wrist = (elbow[0] + side*(38 + 22*math.sin(ph*1.3))*s, elbow[1] - (52 + 26*math.sin(ph))*s)
        elif mode == "hold":  # holding clipboard/notebook/cup at waist
            elbow = (sh[0] + side*44*s, sh[1] + 80*s); wrist = (hx + side*30*s, hip_y - 18*s)
        else:
            elbow = (sh[0] + side*34*s, sh[1] + 82*s)
            wrist = (elbow[0] + side*8*s + math.sin(t*2.1+gesture_seed+side)*5*s, elbow[1] + 72*s)
        sleeve = (255,255,255) if c["style"] in ("layla","yusuf") else c["top"]
        limb(d, sh, elbow, wrist, int(26*s), sleeve)
        hand(d, wrist, 13*s, c["skin"], fingers=(mode == "gesture"))
        return wrist
    front = 1 if facing > 0 else -1
    back_mode = "relax"; front_mode = "relax"
    if phone: front_mode = "phone"
    elif speaking: front_mode = "gesture"
    if c["style"] in ("rana", "yusuf") and not phone: back_mode = "hold"
    if c["style"] == "khaled" and not phone and not speaking: front_mode = "hold"
    w_back = arm(sh_l if front > 0 else sh_r, -front, back_mode)
    # props in back hand
    if c["style"] == "rana" and back_mode == "hold":
        d.rounded_rectangle([w_back[0]-34*s, w_back[1]-58*s, w_back[0]+34*s, w_back[1]+22*s], max(2,int(6*s)), fill=MAROON)
        d.rounded_rectangle([w_back[0]-27*s, w_back[1]-50*s, w_back[0]+27*s, w_back[1]+15*s], max(2,int(4*s)), fill=(255,255,255))
        for i in range(4):
            d.line([w_back[0]-20*s, w_back[1]+(-36+i*13)*s, w_back[0]+20*s, w_back[1]+(-36+i*13)*s], fill=(170,170,180), width=3)
    if c["style"] == "yusuf" and back_mode == "hold":
        d.rounded_rectangle([w_back[0]-30*s, w_back[1]-46*s, w_back[0]+30*s, w_back[1]+20*s], max(2,int(6*s)), fill=GOLD)
        d.line([w_back[0], w_back[1]-46*s, w_back[0], w_back[1]+20*s], fill=(160,124,52), width=3)
    w_front = arm(sh_r if front > 0 else sh_l, front, front_mode)
    if c["style"] == "khaled" and front_mode == "hold":  # coffee cup
        d.rounded_rectangle([w_front[0]-13*s, w_front[1]-20*s, w_front[0]+15*s, w_front[1]+8*s], max(2,int(5*s)), fill=(255,255,255), outline=(190,170,150), width=2)
        d.arc([w_front[0]+10*s, w_front[1]-16*s, w_front[0]+26*s, w_front[1]+2*s], -80, 80, fill=(190,170,150), width=3)
        for i in (-6, 4):
            d.arc([w_front[0]+(i-5)*s, w_front[1]-38*s+math.sin(t*3+i)*3*s, w_front[0]+(i+5)*s, w_front[1]-22*s], 180, 360, fill=(180,180,185,160), width=3)
    # neck + head
    d.rectangle([hx-13*s, shoulder_y-26*s, hx+13*s, shoulder_y+2*s], fill=c["skin"])
    if c["style"] in ("rana", "hala"):  # hijab drape behind head/shoulders
        d.ellipse([hx-head_r-13*s, head_cy-head_r-15*s, hx+head_r+13*s, head_cy+head_r+34*s], fill=c["hair"], outline=(206,182,150), width=3)
        d.polygon([(hx-head_r-10*s, head_cy+30*s), (hx+head_r+10*s, head_cy+30*s),
                   (hx+tw+8*s, shoulder_y+52*s), (hx-tw-8*s, shoulder_y+52*s)], fill=c["hair"])
    if c["style"] == "layla":  # low ponytail
        d.line([(hx-40*s, head_cy-6*s), (hx-58*s, head_cy+92*s+math.sin(t*2.4)*4*s)], fill=c["hair"], width=int(24*s))
    d.ellipse([hx-head_r, head_cy-head_r, hx+head_r, head_cy+head_r], fill=c["skin"])
    d.ellipse([hx-head_r-7*s, head_cy-6*s, hx-head_r+7*s, head_cy+14*s], fill=c["skin"])  # ears
    d.ellipse([hx+head_r-7*s, head_cy-6*s, hx+head_r+7*s, head_cy+14*s], fill=c["skin"])
    # hair / hijab top
    if c["style"] in ("rana", "hala"):
        d.pieslice([hx-head_r-4*s, head_cy-head_r-8*s, hx+head_r+4*s, head_cy+head_r-6*s], 165, 375, fill=c["hair"])
        d.arc([hx-head_r+6*s, head_cy-head_r+8*s, hx+head_r-6*s, head_cy+head_r-16*s], 180, 360, fill=(0,0,0,36), width=int(5*s))
    elif c["style"] == "layla":
        d.pieslice([hx-head_r-2*s, head_cy-head_r-6*s, hx+head_r+2*s, head_cy+head_r-18*s], 170, 370, fill=c["hair"])
        d.ellipse([hx-head_r, head_cy-head_r-4*s, hx+head_r, head_cy-head_r+26*s], fill=c["hair"])
    elif c["style"] == "yusuf":
        d.pieslice([hx-head_r-2*s, head_cy-head_r-8*s, hx+head_r+2*s, head_cy+head_r-26*s], 175, 365, fill=c["hair"])
    else:  # khaled: receding + grey temples + moustache
        d.arc([hx-head_r, head_cy-head_r, hx+head_r, head_cy+head_r-14*s], 185, 355, fill=c["hair"], width=int(13*s))
        d.ellipse([hx-head_r-2*s, head_cy-30*s, hx-head_r+16*s, head_cy+2*s], fill=(168,162,156))
        d.ellipse([hx+head_r-16*s, head_cy-30*s, hx+head_r+2*s, head_cy+2*s], fill=(168,162,156))
    # face
    blink = (t * 0.31 + gesture_seed * 0.37) % 1.0
    eye_open = 0.12 if blink < 0.035 else 1.0
    look_x = max(-1, min(1, look)) * 5 * s
    for dx in (-21, 21):
        ex, ey = hx + dx*s + look_x, head_cy - 2*s
        d.ellipse([ex-11*s, ey-12*s*eye_open-2*s, ex+11*s, ey+12*s*eye_open+2*s], fill=(255,255,255))
        if eye_open > .5:
            d.ellipse([ex-6.5*s, ey-7*s, ex+6.5*s, ey+7*s], fill=(74,44,30))
            d.ellipse([ex-3*s, ey-3.5*s, ex+3*s, ey+3.5*s], fill=(20,14,12))
            d.ellipse([ex+1*s, ey-5*s, ex+5*s, ey-1*s], fill=(255,255,255))
        brow_y = ey - 20*s - (4*s if speaking else 0)
        d.line([ex-11*s, brow_y+2*s, ex+11*s, brow_y-2*s], fill=(60,42,34), width=max(3, int(4.5*s)))
    d.line([hx+look_x, head_cy+6*s, hx-3*s+look_x, head_cy+17*s], fill=(206,150,110), width=max(3,int(4*s)))  # nose
    for dx in (-34, 34):  # cheeks
        d.ellipse([hx+(dx-10)*s, head_cy+14*s, hx+(dx+10)*s, head_cy+28*s], fill=(240,150,130,90))
    my = head_cy + 30*s
    if c["style"] == "khaled":
        d.pieslice([hx-24*s, my-22*s, hx+24*s, my+8*s], 15, 165, fill=(96,88,84))
    if speaking:
        open_k = 0.35 + 0.65 * abs(math.sin(t * 7.3 + gesture_seed * 2) * math.sin(t * 2.9 + 1))
        mh = (6 + 15 * open_k) * s
        d.ellipse([hx-13*s, my-mh/2, hx+13*s, my+mh/2], fill=(122,36,44))
        d.ellipse([hx-8*s, my+mh/2-7*s, hx+8*s, my+mh/2+1*s], fill=(214,110,118))
        d.rectangle([hx-11*s, my-mh/2, hx+11*s, my-mh/2+5*s], fill=(255,255,255))
    else:
        d.arc([hx-15*s, my-11*s, hx+15*s, my+13*s], 15, 165, fill=(150,70,66), width=max(3, int(4.5*s)))
    # stethoscope for Layla / Yusuf
    if c["style"] in ("layla", "yusuf"):
        d.arc([hx-30*s, shoulder_y-24*s, hx+30*s, shoulder_y+44*s], 20, 160, fill=(44,44,52), width=int(6*s))
        d.line([hx+26*s, shoulder_y+34*s, hx+38*s, shoulder_y+82*s], fill=(44,44,52), width=int(6*s))
        d.ellipse([hx+27*s, shoulder_y+78*s, hx+49*s, shoulder_y+100*s], fill=GOLD, outline=(150,116,44), width=3)
    if phone:
        d.rounded_rectangle([w_front[0]-10*s, w_front[1]-32*s, w_front[0]+12*s, w_front[1]+18*s], max(2,int(6*s)), fill=(30,34,44), outline=GOLD, width=2)
        d.rounded_rectangle([w_front[0]-5*s, w_front[1]-25*s, w_front[0]+7*s, w_front[1]+9*s], max(1,int(3*s)), fill=(140,200,225))
        hand(d, (w_front[0], w_front[1]+14*s), 11*s, c["skin"], fingers=False)
    return hx, head_cy - head_r

# ---------------- animated props ----------------
def ecg_trace(d, box, t, color=(90, 230, 160), bg=True):
    x0, y0, x1, y1 = box; mid = (y0 + y1) / 2; amp = (y1 - y0) * .38
    if bg: d.rounded_rectangle(box, 8, fill=(16, 26, 30))
    if bg:
        for gx in range(int(x0)+18, int(x1), 26): d.line([gx, y0+4, gx, y1-4], fill=(30, 52, 56), width=1)
    pts = []
    for i in range(121):
        x = x0 + 8 + i * (x1 - x0 - 16) / 120
        ph = ((x - x0) / 130.0 - t * 0.9) % 1.0
        if ph < .12: y = mid - amp * .18 * math.sin(ph / .12 * math.pi)
        elif ph < .17: y = mid + amp * .22
        elif ph < .22: y = mid - amp
        elif ph < .27: y = mid + amp * .3
        elif ph < .45: y = mid - amp * .3 * math.sin((ph - .27) / .18 * math.pi)
        else: y = mid
        pts.append((x, y))
    d.line(pts, fill=color, width=4, joint="curve")
    d.ellipse([pts[-1][0]-5, pts[-1][1]-5, pts[-1][0]+5, pts[-1][1]+5], fill=(190,255,220))

def heart_model(d, cx, cy, t):
    beat = 1 + 0.09 * max(0, math.sin(t * 2 * math.pi * 1.15)) ** 3
    d.rectangle([cx-5, cy+52, cx+5, cy+96], fill=(90,60,44))
    d.ellipse([cx-42, cy+92, cx+42, cy+108], fill=(90,60,44))
    # aorta arch + vessels
    d.arc([cx-34, cy-92, cx+40, cy-18], 180, 360, fill=(196,40,64), width=17)
    for dx, col in ((-26,(90,120,200)), (8,(196,40,64)), (34,(90,120,200))):
        d.line([cx+dx, cy-58, cx+dx, cy-96], fill=col, width=13)
    draw_heart(d, cx, cy, 62 * beat, (205, 48, 72), outline=(150, 28, 50))
    d.arc([cx-40, cy-34, cx+6, cy+40], 100, 250, fill=(150,28,50), width=5)  # chamber curve
    d.arc([cx-2, cy-38, cx+44, cy+36], 290, 80, fill=(240,150,150), width=5)

def stairs_inset(d, t):
    box = [36, 36, 356, 252]
    d.rounded_rectangle(box, 20, fill=(250, 240, 220), outline=GOLD, width=5)
    for i in range(6):
        x = 56 + i * 46; y = 222 - i * 27
        d.rectangle([x, y, x + 52, y + 14], fill=(196, 160, 120))
        d.rectangle([x, y + 14, x + 14, 236], fill=(222, 196, 160))
    # mini Khaled climbing (loop), breath puffs
    ph = (t * 0.16) % 1.0; step = ph * 5
    mx = 82 + step * 46; my = 222 - step * 27 - 6 + abs(math.sin(t * 5)) * -4
    d.ellipse([mx-15, my-58, mx+15, my-28], fill=SKIN2)
    d.arc([mx-15, my-58, mx+15, my-34], 185, 355, fill=(70,62,58), width=7)
    d.line([mx, my-30, mx-4, my+8], fill=(214,205,188), width=17)
    sw = math.sin(t * 5) * 14
    d.line([mx-4, my+8, mx-12+sw, my+34], fill=(52,48,58), width=10)
    d.line([mx-4, my+8, mx+8-sw, my+34], fill=(52,48,58), width=10)
    d.line([mx, my-22, mx+20, my-6+sw*.4], fill=(214,205,188), width=9)
    for i in range(3):
        bx = mx + 22 + i * 16 + (t * 30 + i * 9) % 14; by = my - 44 - i * 7
        d.ellipse([bx-7, by-5, bx+7, by+5], outline=(160,180,195), width=3)
    text(d, (140, 62), "الدرج ما بيكذب", font(25, bold=True), MAROON)

# ---------------- captions ----------------
def wrap(d, s, f, maxw):
    words, rows, cur = s.split(), [], ""
    for w_ in words:
        trial = (cur + " " + w_).strip()
        if text_w(d, trial, f) <= maxw or not cur: cur = trial
        else: rows.append(cur); cur = w_
    if cur: rows.append(cur)
    return rows[:2]

CAP_CACHE = {}
def caption(line):
    idx = line["index"]
    if idx in CAP_CACHE: return CAP_CACHE[idx]
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    f = font(31, medium=True); rows = wrap(d, line["text"], f, 880)
    bh = 78 + len(rows) * 42
    d.rounded_rectangle([90, H-bh-18, W-90, H-18], 22, fill=(42, 8, 20, 218), outline=(201,162,75,255), width=2)
    # speaker chip (right side, RTL start)
    name = line["character"]; nf = font(27, bold=True); nw = text_w(d, name, nf) + 36
    d.rounded_rectangle([W-90-nw-14, H-bh-4, W-104, H-bh+42], 14, fill=GOLD)
    text(d, (W-90-nw/2-14, H-bh+19), name, nf, MAROON_D)
    for i, r in enumerate(rows):
        text(d, (W/2 - 30, H-bh+80+i*42), r, f, (255, 250, 240))
    CAP_CACHE[idx] = img
    return img

# ---------------- scenes ----------------
def intro_frame(t):
    img = Image.new("RGB", (W, H), MAROON_D); d = ImageDraw.Draw(img, "RGBA")
    for y in range(0, H, 4):
        k = y / H
        d.rectangle([0, y, W, y+4], fill=(int(lerp(84,44,k)), int(lerp(14,8,k)), int(lerp(34,20,k))))
    # gold ECG sweep
    ecg_trace(d, [90, 120, W-90, 215], t * 1.2, color=GOLD, bg=False)
    d.rounded_rectangle([90, 120, W-90, 215], 8, outline=(201,162,75,120), width=2)
    beat = 1 + 0.1 * max(0, math.sin(t * 2 * math.pi * 1.15)) ** 3
    draw_heart(d, W/2, 345, 92 * beat, (205, 48, 72), outline=GOLD)
    a = smooth(t / 1.2)
    if a > 0:
        text(d, (W/2, 478), "على نبضك", font(88, bold=True), IVORY)
    if t > 1.4:
        text(d, (W/2, 548), "الحلقة الأولى: قلبك مو مضخة… قلبك مدينة", font(38, medium=True), (240, 214, 150))
    if t > 2.6:
        names = "د. ليلى حداد   •   يوسف ناصر   •   رنا خليل   •   خالد منصور   •   هالة منصور"
        text(d, (W/2, 618), names, font(30, medium=True), IVORY)
    if t > INTRO - 0.7:  # fade to clinic
        k = (t - (INTRO - 0.7)) / 0.7
        img = Image.blend(img, CLINIC, smooth(k))
    return img

def end_frame(t):
    img = Image.new("RGB", (W, H), MAROON_D); d = ImageDraw.Draw(img, "RGBA")
    beat = 1 + 0.1 * max(0, math.sin(t * 2 * math.pi * 1.15)) ** 3
    draw_heart(d, W/2, 300, 80 * beat, (205, 48, 72), outline=GOLD)
    text(d, (W/2, 440), "يتبع…", font(64, bold=True), IVORY)
    text(d, (W/2, 512), "على نبضك — الحلقة الأولى", font(34, medium=True), (240, 214, 150))
    return img

def clinic_frame(t, line):
    dt = t - INTRO
    phone_mode = line is not None and line["index"] >= 21
    # slide-in of home panel during first 0.9s of line 21
    slide = 1.0
    if line and line["index"] == 21:
        slide = smooth((dt - line["start"]) / 0.9)
    img = CLINIC.copy(); d = ImageDraw.Draw(img, "RGBA")
    # wall clock (animated hands)
    d.ellipse([806, 150, 876, 220], fill=CREAM, outline=GOLD, width=5)
    for ang, ln, wd in ((t * 6, 22, 4), (t * 0.5 + 130, 30, 3)):
        d.line([841, 185, 841 + ln * math.sin(math.radians(ang)), 185 - ln * math.cos(math.radians(ang))], fill=INK, width=wd)
    ecg_trace(d, [902, 152, 1062, 252], t)
    heart_model(d, 868, 402, t)
    # plant swaying, left foreground
    d.polygon([(28, 700), (92, 700), (80, 628), (40, 628)], fill=(170, 90, 60))
    for i, ang in enumerate((-42, -20, 0, 20, 42)):
        sway = math.sin(t * 1.6 + i) * 6
        x2 = 60 + 78 * math.sin(math.radians(ang)) + sway; y2 = 628 - 96 * math.cos(math.radians(ang))
        d.line([60, 628, x2, y2], fill=(70,130,90), width=8)
        d.ellipse([x2-19, y2-13, x2+19, y2+13], fill=(86,150,104))
    if line and 15 <= line["index"] <= 20:
        stairs_inset(d, t)
    speaker = line["character"] if line else None
    pos = POS_PHONE if phone_mode else POS
    order = ["خالد منصور", "رنا خليل", "يوسف ناصر", "د. ليلى حداد"]
    for nm in order:
        x, feet, sc, facing = pos[nm]
        if phone_mode and slide < 1:  # ease from wide layout
            ox, of, osc, _ = POS[nm]; x, feet, sc = lerp(ox, x, slide), lerp(of, feet, slide), lerp(osc, sc, slide)
        speaking = (nm == speaker)
        if speaking: sc *= 1.045
        look = 0.0
        if speaker and speaker in pos and nm != speaker:
            look = 1 if pos[speaker][0] > x else -1
        if speaker == "هالة منصور": look = 1
        draw_char(d, nm, x, feet, sc, facing, t, speaking, look=look,
                  phone=(phone_mode and nm == "خالد منصور"),
                  seated=(nm == "خالد منصور"),
                  gesture_seed=hash(nm) % 10)
    if phone_mode:
        # home panel slides in from the right with Hala
        pw = 400; px = int(lerp(W, W - pw, slide))
        panel = HOME.crop((W - pw - 60, 0, W - 60, H)).copy()
        pd = ImageDraw.Draw(panel, "RGBA")
        draw_char(pd, "هالة منصور", pw/2 + 10, 668, 1.02, -1, t,
                  speaking=(speaker == "هالة منصور"), look=-1, phone=True, gesture_seed=3.3)
        d.rounded_rectangle([px-6, 0, px+pw, H], 4, fill=GOLD)
        img.paste(panel, (px, 0))
        d = ImageDraw.Draw(img, "RGBA")
        # phone signal arcs between Khaled and panel
        for i in range(3):
            r = 26 + i * 22 + (t * 40 % 22)
            d.arc([880-r, 150-r, 880+r, 150+r], -50, 50, fill=(201,162,75,200-i*55), width=4)
    if line:
        img = Image.alpha_composite(img.convert("RGBA"), caption(line)).convert("RGB")
    return img

def frame_at(t):
    if t < INTRO: return intro_frame(t)
    dt = t - INTRO
    line = None
    for ln in LINES:
        if ln["start"] <= dt < ln["start"] + ln["dur"] + 0.18: line = ln; break
    if dt > DATA["dialogue_dur"] + 0.05: return end_frame(t)
    if line is None: line = LINES[-1]
    return clinic_frame(t, line)

def main():
    if "--stills" in sys.argv:
        out = os.path.join(BASE, "stills"); os.makedirs(out, exist_ok=True)
        for name, t in [("intro", 5.0), ("clinic1", INTRO+4), ("clinic2", INTRO+45),
                        ("stairs", INTRO+122), ("phone1", INTRO+170), ("phone2", INTRO+240),
                        ("end", TOTAL-1.2)]:
            frame_at(t).save(os.path.join(out, name + ".jpg"), quality=90)
            print("still", name, t)
        return
    dialogue, out1080, out720 = sys.argv[1], sys.argv[2], sys.argv[3]
    cmd = ["ffmpeg", "-y", "-v", "error", "-stats",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", dialogue,
           "-filter_complex",
           f"[0:v]scale=1920:1080:flags=lanczos,fps={FPS},format=yuv420p[v];"
           f"[1:a]aresample=48000,adelay={int(INTRO*1000)}:all=1,apad,atrim=0:{TOTAL},asetpts=PTS-STARTPTS[a]",
           "-map", "[v]", "-map", "[a]",
           "-c:v", "libx264", "-profile:v", "high", "-level", "4.2",
           "-preset", os.environ.get("PRESET", "veryfast"), "-crf", "19",
           "-pix_fmt", "yuv420p", "-r", str(FPS),
           "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
           "-movflags", "+faststart", "-t", str(TOTAL), out1080]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(TOTAL * FPS)
    for i in range(n):
        proc.stdin.write(frame_at(i / FPS).tobytes())
        if i % 900 == 0: print(f"frame {i}/{n}", flush=True)
    proc.stdin.close(); proc.wait()
    assert proc.returncode == 0, proc.returncode
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", out1080,
                    "-vf", "scale=1280:720:flags=lanczos", "-r", str(FPS),
                    "-c:v", "libx264", "-profile:v", "high", "-preset", "veryfast", "-crf", "23",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
                    "-movflags", "+faststart", out720], check=True)
    for f in (out1080, out720):
        probe = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
            "format=duration,size:stream=codec_name,width,height,r_frame_rate,channels,pix_fmt",
            "-of", "default=noprint_wrappers=1", f]).decode()
        print(f, os.path.getsize(f), "\n", probe, flush=True)
    print("CARTOON RENDER DONE")

if __name__ == "__main__":
    main()
