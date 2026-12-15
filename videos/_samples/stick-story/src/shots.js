// g634 ACL — Stick Story sample #3 (Med Pro). 13 shots, one per dialogue line.
// Cast: دكتور ميدبرو (white coat + stethoscope), أم سامر (rose headscarf). Clinic room, night → day.
// Knee diagram: flat side-view (femur, tibia, ACL band, meniscus, fragment, tear, drawer shift).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rr, circle, ell, line } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';
const { P, GROUND, FLOOR } = K;

const BONE = '#F3E9D2', SCARF = '#C25E7A', TEAL = '#3E9C8F', BLOOD = '#D63C46';

function boneCircle(x, y, r) { circle(x, y, r, BONE); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.stroke(); }
function boneLine(x1, y1, x2, y2, w) { line([[x1, y1], [x2, y2]], P.ink, w + 18); line([[x1, y1], [x2, y2]], BONE, w); }

/** flat side-view knee at (cx, cy), scale s. o: { gold, blood, tear, fragment, drawer, menHi, colHi, t } */
function knee(cx, cy, s, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const blood = o.blood || 0, tear = o.tear || 0, frag = o.fragment || 0, dr = o.drawer || 0;
  if (blood > 0) { ell(0, 0, 138, 96, `rgba(214,60,70,${0.30 * blood})`); ell(34, -14, 82, 58, `rgba(214,60,70,${0.24 * blood})`); }
  line([[38, -58], [-18, 42]], '#3A4A6B', 17);                                   // PCL behind
  boneLine(-80, -340, -6, -70, 92); boneCircle(-4, -36, 70);                     // femur + condyle
  ell(76, -26, 25, 42, BONE); ctx.beginPath(); ctx.ellipse(76, -26, 25, 42, 0, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 7; ctx.stroke();  // patella
  if (dr > 0.05) { ctx.save(); ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.ellipse(8, 52, 104, 42, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(28,28,34,0.4)'; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }  // ghost of resting tibia
  ctx.save(); ctx.translate(dr * 88, 0);                                          // tibia (drawer shift)
  ell(8, 52, 104, 42, BONE); ctx.beginPath(); ctx.ellipse(8, 52, 104, 42, 0, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, 46); ctx.lineTo(44, 46); ctx.lineTo(28, 16); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
  boneLine(16, 66, 32, 340, 74);
  ctx.restore();
  const men = o.menHi > 0 ? P.gold : TEAL, mp = o.menHi > 0 ? 1 + 0.07 * Math.sin((o.t || 0) * 7) : 1;
  ell(64, 22, 54 * mp, 21 * mp, men); ell(-54, 22, 46 * mp, 19 * mp, men);       // meniscus wedges
  line([[94, -112], [102, 132]], o.colHi > 0.5 ? P.red : '#D9A7B0', o.colHi > 0.5 ? 24 : 14);  // collateral band
  if (o.colHi > 0.5) { circle(94, -112, 10, P.red); circle(102, 132, 10, P.red); }
  const A = [-30, -64], B = [30 + dr * 88, 40];                                   // ACL band
  const aclCol = o.gold ? P.gold : '#E8A33D';
  if (o.gold) line([A, B], 'rgba(242,178,62,0.35)', 52);
  if (tear <= 0) line([A, B], aclCol, 34);
  else {
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], ln = Math.hypot(dx, dy), g = tear * 82;
    const e1 = [mx - dx / ln * g / 2, my - dy / ln * g / 2], e2 = [mx + dx / ln * g / 2, my + dy / ln * g / 2];
    line([A, e1], aclCol, 34); line([e2, B], aclCol, 34);
    circle(e1[0], e1[1], 12, BLOOD); circle(e2[0], e2[1], 12, BLOOD);
  }
  if (frag > 0) {                                                                 // avulsed bone fragment (myth)
    ctx.save(); ctx.globalAlpha = frag;
    ctx.beginPath(); ctx.arc(B[0], B[1], 32, 0, Math.PI * 2); ctx.setLineDash([9, 8]); ctx.strokeStyle = BLOOD; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]);
    const fx = B[0] - 40 * frag, fy = B[1] - 36 * frag; ctx.beginPath(); ctx.moveTo(fx - 16, fy + 8); ctx.lineTo(fx - 6, fy - 14); ctx.lineTo(fx + 12, fy - 10); ctx.lineTo(fx + 16, fy + 10); ctx.lineTo(fx + 2, fy + 16); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  }
  if (dr > 0.05) {                                                                // drawer arrow
    line([[150, 215], [150 + dr * 95, 215]], BLOOD, 16);
    ctx.beginPath(); const ax = 150 + dr * 95; ctx.moveTo(ax + 24, 215); ctx.lineTo(ax - 6, 194); ctx.lineTo(ax - 6, 236); ctx.closePath(); ctx.fillStyle = BLOOD; ctx.fill();
  }
  ctx.restore();
}
function diagCard(x, y, w, h, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  rr(x - w / 2 + 10, y - h / 2 + 16, w, h, 36); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill();
  rr(x - w / 2, y - h / 2, w, h, 36); ctx.fillStyle = P.white; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
}
function poster(x, y, w, h, night) {
  rr(x, y, w, h, 14); ctx.fillStyle = P.white; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 7; ctx.stroke();
  rr(x, y, w, 64, 14); ctx.fillStyle = P.gold; ctx.fill();
  ctx.font = '700 42px ThmanyahSans'; ctx.fillStyle = P.navy; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('الركبة', x + w / 2, y + 36); ctx.direction = 'ltr';
  knee(x + w / 2, y + h / 2 + 86, 0.3, { gold: true });
}
function examBed(x, y) {
  rr(x - 250, y - 120, 500, 64, 20); ctx.fillStyle = '#4E8D9C'; ctx.fill();
  rr(x - 230, y - 162, 150, 52, 16); ctx.fillStyle = P.white; ctx.fill();
  rr(x - 250, y - 128, 500, 16, 8); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  rr(x - 220, y - 56, 440, 54, 10); ctx.fillStyle = P.navy; ctx.fill();
  ctx.fillStyle = P.ink; ctx.fillRect(x - 190, y - 2, 26, 82); ctx.fillRect(x + 164, y - 2, 26, 82);
}
function crossSign(x, y, r) {
  circle(x, y, r, P.white); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = P.red; ctx.fillRect(x - r * 0.18, y - r * 0.55, r * 0.36, r * 1.1); ctx.fillRect(x - r * 0.55, y - r * 0.18, r * 1.1, r * 0.36);
}
function clinic(night, open = 0) {
  const wall = night ? P.nWall : P.wall, shade = night ? P.nWallShade : P.wallShade, fl = night ? P.nFloor : P.floor, flD = night ? P.nFloorDark : P.floorDark;
  ctx.fillStyle = wall; ctx.fillRect(-300, -300, W + 600, FLOOR + 300);
  ctx.fillStyle = shade; ctx.fillRect(-300, FLOOR - 70, W + 600, 70);
  ctx.fillStyle = night ? '#4A4254' : P.base; ctx.fillRect(-300, FLOOR - 20, W + 600, 20);
  ctx.fillStyle = fl; ctx.fillRect(-300, FLOOR, W + 600, H - FLOOR + 300);
  ctx.strokeStyle = flD; ctx.lineWidth = 6; for (let y = FLOOR + 90; y < H + 300; y += 110) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  K.windowPane(90, 320, 300, 400, night);
  poster(600, 270, 320, 400, night);
  K.door(905, FLOOR + 40, '', open, night);
  crossSign(905, 740, 52);
  examBed(400, FLOOR + 130);
  rr(56, 1080, 186, 270, 14); ctx.fillStyle = night ? '#3A415A' : '#EDF2F5'; ctx.fill(); ctx.strokeStyle = night ? '#2A3048' : '#C9D2DA'; ctx.lineWidth = 6; ctx.stroke();
  crossSign(149, 1160, 34);
  K.bottle(104, 1080, 0.8); K.bottle(178, 1080, 0.62);
  rr(240, FLOOR + 230, 600, 64, 32); ctx.fillStyle = night ? '#5B3F4A' : P.rug; ctx.fill();
}
function clockProp(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 112, P.white); ctx.beginPath(); ctx.arc(0, 0, 112, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 11; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line([[Math.sin(a) * 88, -Math.cos(a) * 88], [Math.sin(a) * 100, -Math.cos(a) * 100]], P.ink, 6); }
  line([[0, 0], [Math.sin(ang * 0.5) * 56, -Math.cos(ang * 0.5) * 56]], P.ink, 11);
  line([[0, 0], [Math.sin(ang) * 84, -Math.cos(ang) * 84]], BLOOD, 8);
  circle(0, 0, 11, P.ink); ctx.restore();
}

/* cast helpers: head geometry mirrors kit.person (r = h*0.105, hy = y - h*0.77 - r*1.12) */
function headGeo(x, y, h, dir) { const r = h * 0.105; return { r, hx: x + dir * r * 0.08, hy: y - h * 0.77 - r * 1.12, shY: y - h * 0.77, hipY: y - h * 0.46 }; }
function doctor(x, y, h, o) {
  const g = headGeo(x, y, h, o.dir || 1);
  rr(x - h * 0.095, g.shY - h * 0.02, h * 0.19, h * 0.40, h * 0.045); ctx.fillStyle = P.white; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = h * 0.011; ctx.stroke();
  line([[x - h * 0.036, g.shY], [x, g.shY + h * 0.07], [x + h * 0.036, g.shY]], P.ink, h * 0.009);
  rr(x + h * 0.02, g.shY + h * 0.17, h * 0.055, h * 0.05, 6); ctx.strokeStyle = P.ink; ctx.lineWidth = h * 0.007; ctx.stroke();
  K.person({ ...o, x, y, h });
  ctx.beginPath(); ctx.arc(x, g.shY + h * 0.03, h * 0.055, Math.PI * 0.15, Math.PI * 0.85); ctx.strokeStyle = P.navy; ctx.lineWidth = h * 0.011; ctx.lineCap = 'round'; ctx.stroke();
  line([[x - h * 0.05, g.shY + h * 0.055], [x - h * 0.068, g.shY + h * 0.135]], P.navy, h * 0.009);
  circle(x - h * 0.07, g.shY + h * 0.155, h * 0.02, P.gold);
}
function patient(x, y, h, o) {
  K.person({ ...o, x, y, h });
  const g = headGeo(x, y, h, o.dir || 1), r = g.r;
  ctx.beginPath(); ctx.arc(g.hx, g.hy, r * 1.06, Math.PI * 1.02, Math.PI * 1.98); ctx.lineWidth = r * 0.36; ctx.strokeStyle = SCARF; ctx.lineCap = 'round'; ctx.stroke();
  rr(g.hx - r * 1.06, g.hy - r * 0.05, r * 0.26, r * 1.55, r * 0.13); ctx.fillStyle = SCARF; ctx.fill();
  rr(g.hx + r * 0.80, g.hy - r * 0.05, r * 0.26, r * 1.55, r * 0.13); ctx.fill();
  rr(g.hx - r * 0.82, g.hy + r * 0.80, r * 1.64, r * 0.36, r * 0.16); ctx.fill();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);
  const DX = 300, PX = 780;   // doctor / patient full-size anchors

  // S0 · night clinic: أم سامر limps in holding her knee — «الانصباب الدموي»
  { const tw = Wd('تورمت', 0), hl = Wd('هل', 0);
    add({ id: 'S00', at: 0, cam: [540, 1020], zoom: 0.04, note: 'patient limps in, knee glows, step card 1', draw(lt, d, t) {
      clinic(true);
      const walkP = eio(seg(lt, 0.3, 2.2)), px = lerp(980, PX, walkP), walking = lt < 2.2;
      const glow = seg(lt, tw, tw + 0.4);
      doctor(DX, GROUND, 840, { glow: true, dir: 1, mood: lt > hl ? 'determined' : 'calm', look: [1, 0.3], blink: blink(t), lean: lt > hl ? Math.sin(lt * 3) * 2 : 0 });
      patient(px, GROUND - (walking ? Math.abs(Math.sin(lt * 5.2)) * 7 : 0), 840, { glow: true, dir: -1, walk: walking ? lt * 5.2 : undefined, lean: 7,
        mood: lt > hl ? 'scared' : 'worried', look: lt > hl ? [-1, -0.2] : [-0.4, 0.5], blink: blink(t + 1),
        arms: walking ? undefined : { L: [-8, 12], R: [16, 8] }, legs: walking ? undefined : { L: [6, 4], R: [14, -14] } });
      if (glow > 0) { const pr = 40 + Math.sin(t * 6) * 6; ctx.save(); ctx.globalAlpha = 0.55 * glow; circle(px - 58, 1376, pr, BLOOD); ctx.restore(); ctx.beginPath(); ctx.arc(px - 58, 1376, pr + 14, 0, Math.PI * 2); ctx.strokeStyle = BLOOD; ctx.lineWidth = 6; ctx.globalAlpha = 0.8 * glow; ctx.stroke(); ctx.globalAlpha = 1; }
      K.stepCard(1, 'الانصباب الدموي', 540, 300, eob(seg(lt, tw, tw + 0.25)));
    } });
    cue(0.2, 'pop', { gain: 0.5 }); cue(tw, 'pop'); cue(tw, 'thud', { gain: 0.45 }); }

  // S1 · doctor introduces the ACL diagram (gold), blood appears
  { const st = cut(1), mt = Wd('المتصالب', 1) - st, bl = Wd('انصبابا', 1) - st;
    add({ id: 'S01', at: st, cam: [540, 1000], zoom: 0.04, note: 'knee diagram card, ACL gold, effusion', draw(lt, d, t) {
      clinic(true);
      diagCard(540, 690, 520, 540, seg(lt, 0.1, 0.5));
      knee(540, 690, 0.58, { gold: lt > mt, blood: seg(lt, bl, bl + 0.5), t });
      doctor(215, GROUND, 640, { glow: true, dir: 1, mood: 'determined', look: lt > mt ? [1, -0.5] : [1, 0], blink: blink(t), arms: lt > mt ? { L: [-8, 12], R: [80, 8] } : { L: [-8, 12], R: [40, 30] } });
      patient(865, GROUND, 640, { glow: true, dir: -1, mood: 'worried', look: lt > mt ? [-1, -0.5] : [-1, 0], blink: blink(t + 1) });
      if (lt > mt) K.counterPill('المتصالب الأمامي', 540, 1000, eob(seg(lt, mt + 0.15, mt + 0.4)) * 0.85);
    } });
    cue(st, 'whoosh'); cue(st + mt, 'pop'); cue(st + bl, 'plop', { gain: 0.6 }); }

  // S2 · patient thought bubble: bone fragment + ؟
  { const st = cut(2), tq = Wd('تنقلع', 2) - st, zm = Wd('عظم', 2) - st;
    add({ id: 'S02', at: st, cam: [540, 1020], zoom: 0.04, note: 'thought bubble with fragment and question mark', draw(lt, d, t) {
      clinic(true);
      doctor(DX, GROUND, 840, { glow: true, dir: 1, mood: lt > zm ? 'determined' : 'calm', look: [1, -0.2], blink: blink(t) });
      patient(PX, GROUND, 840, { glow: true, dir: -1, mood: 'worried', look: lt > tq ? [-0.3, -1] : [-1, 0], blink: blink(t + 1), arms: { L: [40, 50], R: [55, 35] } });
      if (lt > tq) { const bp = eob(seg(lt, tq, tq + 0.25));
        ctx.save(); circle(745, 712, 13 * bp, P.white); ctx.beginPath(); ctx.arc(745, 712, 13 * bp, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke();
        circle(700, 610, 21 * bp, P.white); ctx.beginPath(); ctx.arc(700, 610, 21 * bp, 0, Math.PI * 2); ctx.stroke();
        ctx.translate(640, 420); ctx.scale(bp, bp);
        for (const [dx, dy, r] of [[-95, 12, 82], [0, -32, 102], [98, 6, 86], [0, 46, 90]]) circle(dx, dy, r, P.white);
        ctx.beginPath(); ctx.ellipse(2, 4, 182, 134, 0, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 7; ctx.stroke();
        ell(-58, 52, 52, 20, BONE); ctx.beginPath(); ctx.ellipse(-58, 52, 52, 20, 0, 0, Math.PI * 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
        boneLine(-52, 66, -44, 108, 34);
        ctx.beginPath(); ctx.arc(-62, -6, 40, 0, Math.PI * 2); ctx.setLineDash([8, 7]); ctx.strokeStyle = BLOOD; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(-78, 2); ctx.lineTo(-68, -20); ctx.lineTo(-48, -16); ctx.lineTo(-44, 4); ctx.lineTo(-58, 12); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.stroke();
        ctx.font = '700 132px ThmanyahSans'; ctx.fillStyle = BLOOD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('؟', 66, 0);
        ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + tq, 'pop', { gain: 0.7 }); }

  // S3 · diagram: ACL tear splits in the body — step card «تمزّق الجسم»
  { const st = cut(3), tm = Wd('التمزق', 3) - st, js = Wd('جسم', 3) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.04, note: 'ACL tear splits, insertion intact, step card 2', draw(lt, d, t) {
      clinic(true);
      diagCard(540, 690, 520, 540, seg(lt, 0.05, 0.4));
      knee(540, 690, 0.58, { gold: true, tear: eio(seg(lt, tm, tm + 0.7)), t });
      if (lt > js) K.check(652, 782, eob(seg(lt, js, js + 0.25)) * 0.4);
      doctor(215, GROUND, 640, { glow: true, dir: 1, mood: 'determined', look: [1, -0.5], blink: blink(t), arms: { L: [-8, 12], R: [80, 8] } });
      patient(865, GROUND, 640, { glow: true, dir: -1, mood: lt > tm && lt < tm + 1.1 ? 'scared' : 'worried', look: [-1, -0.5], blink: lt > tm && lt < tm + 1.1 ? 0 : blink(t + 1) });
      K.stepCard(2, 'تمزّق الجسم', 540, 285, eob(seg(lt, js, js + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + tm, 'thud', { gain: 0.55 }); cue(st + js, 'pop'); }

  // S4 · patient repeats the myth — pill «دائمًا»
  { const st = cut(4), da = Wd('دائما', 4) - st;
    add({ id: 'S04', at: st, cam: [540, 1020], zoom: 0.04, note: 'patient asserts the myth, big pill', draw(lt, d, t) {
      clinic(true);
      doctor(DX, GROUND, 840, { glow: true, dir: 1, mood: 'calm', look: [1, -0.1], blink: blink(t), arms: { L: [16, 118], R: [16, 118] } });
      patient(PX, GROUND, 840, { glow: true, dir: -1, mood: 'determined', look: [-1, 0], blink: blink(t + 1), arms: { L: [55, 25], R: [65, 30] }, lean: 4 });
      K.counterPill('دائمًا', 650, 350, eob(seg(lt, da, da + 0.25)) * 1.5);
    } });
    cue(st, 'whoosh'); cue(st + da, 'pop'); }

  // S5 · red cross on the pill; diagram morphs: fragment reattaches, ACL tears
  { const st = cut(5), kh = Wd('خاطئة', 5) - st, gh = Wd('غير', 5) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.04, note: 'cross on pill, fragment morphs to tear', draw(lt, d, t) {
      clinic(true);
      K.counterPill('دائمًا', 540, 300, eob(seg(lt, 0.1, 0.35)) * 1.35);
      if (lt > kh) K.cross(672, 242, eob(seg(lt, kh, kh + 0.25)) * 0.8);
      diagCard(540, 690, 520, 540, seg(lt, 0.05, 0.4));
      knee(540, 690, 0.58, { gold: true, fragment: 1 - seg(lt, gh, gh + 0.6), tear: eio(seg(lt, gh, gh + 0.7)), t });
      doctor(215, GROUND, 640, { glow: true, dir: 1, mood: 'determined', look: lt > gh ? [1, -0.5] : [1, -0.6], blink: blink(t), arms: { L: [-8, 12], R: [80, 8] } });
      patient(865, GROUND, 640, { glow: true, dir: -1, mood: lt > kh && lt < kh + 1 ? 'scared' : 'worried', look: lt > gh ? [-1, -0.5] : [0, -1], blink: blink(t + 1) });
    } });
    cue(st, 'whoosh'); cue(st + kh, 'boing', { gain: 0.6 }); cue(st + gh, 'pop'); }

  // S6 · clock prop: what do I do right now?
  { const st = cut(6), fr = Wd('فورا', 6) - st;
    add({ id: 'S06', at: st, cam: [540, 1020], zoom: 0.04, note: 'spinning clock, patient asks urgently', draw(lt, d, t) {
      clinic(true);
      clockProp(495, 400, eob(seg(lt, 0.15, 0.4)) * 1.05, eio(seg(lt, 0.2, fr)) * Math.PI * 4);
      doctor(DX, GROUND, 840, { glow: true, dir: 1, mood: 'calm', look: lt > fr ? [1, 0] : [0.4, -0.8], blink: blink(t), arms: lt > fr ? { L: [-8, 12], R: [50, 40] } : undefined });
      patient(PX, GROUND, 840, { glow: true, dir: -1, mood: lt > fr - 0.3 ? 'scared' : 'worried', look: lt > fr ? [-1, 0] : [-0.4, -0.9], blink: lt > fr ? 0 : blink(t + 1),
        arms: lt > fr ? { L: [110, 25], R: [110, 25] } : { L: [40, 50], R: [55, 35] } });
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock'); cue(st + fr, 'tock'); cue(st + fr + 0.15, 'pop', { gain: 0.6 }); }

  // S7 · daylight: doctor gestures to the clinic door — step card «راجع الطبيب»
  { const st = cut(7), rj = Wd('راجع', 7) - st;
    add({ id: 'S07', at: st, cam: [540, 1020], zoom: 0.04, note: 'day, door opens, step card 3', draw(lt, d, t) {
      clinic(false, eio(seg(lt, 0.3, 1.2)));
      const px = lerp(PX, 852, eio(seg(lt, 1.4, 2.8))), moving = lt > 1.4 && lt < 2.8;
      doctor(DX, GROUND, 840, { dir: 1, mood: 'determined', look: [1, -0.2], blink: blink(t), arms: { L: [-8, 12], R: [82, 6] } });
      patient(px, GROUND, 840, { dir: -1, walk: moving ? lt * 5 : undefined, mood: lt > 2.8 ? 'calm' : 'worried', look: [1, -0.2], blink: blink(t + 1) });
      K.stepCard(3, 'راجع الطبيب', 540, 300, eob(seg(lt, rj, rj + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + rj, 'pop'); cue(st + 0.4, 'sparkle', { dur: 0.7 }); }

  // S8 · drawer test acted: tibia slides forward, arrow, doctor pulls
  { const st = cut(8), jw = Wd('الجارور', 8) - st, th = Wd('ثبات', 8) - st;
    add({ id: 'S08', at: st, cam: [540, 980], zoom: 0.05, note: 'drawer shift with arrow, doctor pulling gesture', draw(lt, d, t) {
      clinic(false);
      diagCard(540, 690, 520, 540, seg(lt, 0.05, 0.4));
      const dr = eio(seg(lt, jw, th));
      knee(540, 690, 0.58, { gold: true, drawer: dr, t });
      doctor(215, GROUND, 640, { dir: 1, mood: 'determined', look: [1, -0.5], blink: blink(t), lean: 9,
        arms: { L: [-8, 12], R: [68 + (lt > jw ? Math.sin(lt * 6) * 9 * dr : 0), 22] } });
      patient(865, GROUND, 640, { dir: -1, mood: lt > th - 0.2 ? 'scared' : 'worried', look: [-1, -0.5], blink: lt > th - 0.2 ? 0 : blink(t + 1), legs: { L: [6, 4], R: [26, 24] } });
      if (lt > jw) K.counterPill('علامة الجارور', 540, 1000, eob(seg(lt, jw, jw + 0.25)) * 0.9);
    } });
    cue(st, 'whoosh'); cue(st + jw, 'pop'); cue(st + th, 'thud', { gain: 0.5 }); }

  // S9 · diagram: meniscus highlight, then collateral highlight
  { const st = cut(9), hl = Wd('هلالية', 9) - st, jb = Wd('جانبية', 9) - st;
    add({ id: 'S09', at: st, cam: [540, 980], zoom: 0.05, note: 'meniscus then collateral highlights', draw(lt, d, t) {
      clinic(false);
      diagCard(540, 690, 520, 540, seg(lt, 0.05, 0.4));
      knee(540, 690, 0.58, { gold: true, tear: 0.85, menHi: seg(lt, hl, hl + 0.3), colHi: seg(lt, jb, jb + 0.3), t });
      doctor(215, GROUND, 640, { dir: 1, mood: 'determined', look: [1, -0.5], blink: blink(t), arms: { L: [-8, 12], R: lt > jb ? [95, 4] : [75, 15] } });
      patient(865, GROUND, 640, { dir: -1, mood: 'worried', look: [-1, -0.5], blink: blink(t + 1) });
      if (lt > hl && lt <= jb) K.counterPill('الغضروف الهلالي', 540, 1000, eob(seg(lt, hl, hl + 0.25)) * 0.85);
      if (lt > jb) K.counterPill('الأربطة الجانبية', 540, 1000, eob(seg(lt, jb, jb + 0.25)) * 0.85);
    } });
    cue(st, 'whoosh'); cue(st + hl, 'pop'); cue(st + jb, 'pop'); }

  // S10 · patient relieved: crossed myth pill, then green check
  { const st = cut(10), tn = Wd('تنخدع', 10) - st, yt = Wd('يتمزق', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 1020], zoom: 0.04, note: 'myth pill crossed, relieved patient, green check', draw(lt, d, t) {
      clinic(false);
      K.counterPill('دائمًا', 450, 330, eob(seg(lt, tn, tn + 0.25)) * 1.05);
      if (lt > tn + 0.3) K.cross(568, 282, eob(seg(lt, tn + 0.3, tn + 0.55)) * 0.62);
      if (lt > yt) K.check(540, 560, eob(seg(lt, yt, yt + 0.3)) * 1.35);
      doctor(DX, GROUND, 840, { dir: 1, mood: 'happy', look: [1, 0], blink: blink(t), arms: lt > yt ? { L: [-8, 12], R: [125, 20] } : undefined });
      patient(PX, GROUND, 840, { dir: -1, mood: lt > yt ? 'happy' : 'determined', look: lt > yt ? [0, 0] : [-1, 0], blink: blink(t + 1),
        arms: lt > yt ? { L: [130, 20], R: [130, 20] } : { L: [50, 30], R: [60, 25] } });
    } });
    cue(st, 'whoosh'); cue(st + tn + 0.3, 'boing', { gain: 0.5 }); cue(st + yt, 'sparkle', { dur: 0.9 }); }

  // S11 · four gold step cards recap
  { const st = cut(11), ys = Wd('يستدعي', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 1000], zoom: 0.04, note: 'four step cards recap', draw(lt, d, t) {
      clinic(false);
      const cards = ['الانصباب الدموي', 'تمزّق الجسم', 'راجع الطبيب', 'قيّم الرباط'], times = [0.3, 1.1, 1.9, ys];
      cards.forEach((c, i) => K.stepCard(i + 1, c, 540, 250 + i * 155, eob(seg(lt, times[i], times[i] + 0.25)) * 0.82));
      doctor(215, GROUND, 640, { dir: 1, mood: 'happy', look: [0.6, -0.6], blink: blink(t) });
      patient(865, GROUND, 640, { dir: -1, mood: 'happy', look: [-0.6, -0.6], blink: blink(t + 1) });
    } });
    cue(st, 'whoosh'); [0.3, 1.1, 1.9].forEach((x) => cue(st + x, 'pop', { gain: 0.7 })); cue(st + ys, 'pop'); }

  // S12 · brand end
  { const st = cut(12), sh = Wd('اشتركوا', 12) - st, tb = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 1020], zoom: 0.04, note: 'brand end: subscribe + Med Pro app', draw(lt, d, t) {
      clinic(false);
      K.counterPill('اشتركوا بالقناة', 540, 320, eob(seg(lt, sh, sh + 0.25)) * 1.3);
      K.counterPill('تطبيق ميد برو', 540, 490, eob(seg(lt, tb, tb + 0.25)) * 1.3);
      if (lt > tb + 0.4) K.check(540, 650, eob(seg(lt, tb + 0.4, tb + 0.65)) * 1.1);
      doctor(360, GROUND, 760, { dir: 1, mood: 'happy', look: [0, 0], blink: blink(t), arms: { L: [-8, 12], R: [150 + Math.sin(t * 5) * 9, 15] } });
      patient(720, GROUND, 760, { dir: -1, mood: 'happy', look: [0, 0], blink: blink(t + 1), arms: { L: [150 + Math.sin(t * 5 + 1) * 9, 15], R: [-8, 12] } });
    } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); cue(st + tb, 'pop'); cue(st + tb + 0.4, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
