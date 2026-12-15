// Med Pro g634 ACL — Paper Atlas adaptation: an anatomy plate told in cut paper.
// Parchment page, cut-paper knee plate as the "map", crimson = hemarthrosis wash / drawer route / tear path,
// gold ribbons carry beat titles, wax seal for the verdict, paper figures for doctor/patient.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

const BONE = '#EFE3C8', BONE2 = '#E2D2AC', CART = '#C9D6CF', LIG = '#D9B36A', LIGD = '#B98F3E';

/** parchment page with a thin ink frame + compass corner (atlas plate feel) */
function page(seed, wash = 0) {
  K.parchment(seed);
  ctx.strokeStyle = 'rgba(62,44,30,0.5)'; ctx.lineWidth = 4; ctx.strokeRect(48, 120, W - 96, 1330);
  ctx.strokeStyle = 'rgba(62,44,30,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(64, 136, W - 128, 1298);
  K.compass(150, 240, 0.42);
  if (wash > 0) { ctx.save(); ctx.globalAlpha = wash; ctx.fillStyle = P.crimson; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
}

/** sagittal cut-paper knee plate centred at (cx,cy), scale s. */
function kneePlate(cx, cy, s, o = {}) {
  const { wash = 0, acl = 'intact', tear = 0, frag = 0, tibiaX = 0, menGlow = 0, collGlow = 0, alpha = 1 } = o;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha = alpha;
  cut(P_rr(-360, -470, 720, 940, 18), '#F3E9D2', { shadow: 0.9, edge: 5 });
  ctx.strokeStyle = 'rgba(62,44,30,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(-330, -440, 660, 880);
  // femur: shaft + two condyle bumps (top)
  const femurPath = () => { ctx.beginPath(); ctx.moveTo(-70, -440); ctx.lineTo(120, -440); ctx.lineTo(150, -180); ctx.quadraticCurveTo(195, -60, 130, 18); ctx.quadraticCurveTo(80, 62, 30, 40); ctx.quadraticCurveTo(0, 78, -40, 44); ctx.quadraticCurveTo(-95, 66, -140, 10); ctx.quadraticCurveTo(-195, -60, -140, -190); ctx.closePath(); };
  cut(femurPath, BONE, { shadow: 0.7, edge: 5 });
  femurPath(); ctx.strokeStyle = 'rgba(62,44,30,0.55)'; ctx.lineWidth = 4; ctx.stroke();
  // tibia: plateau + shaft (slides with drawer)
  ctx.save(); ctx.translate(tibiaX, 0);
  const tibiaPath = () => { ctx.beginPath(); ctx.moveTo(-190, 120); ctx.lineTo(190, 120); ctx.quadraticCurveTo(180, 200, 120, 230); ctx.lineTo(90, 440); ctx.lineTo(-60, 440); ctx.lineTo(-110, 230); ctx.quadraticCurveTo(-180, 200, -190, 120); ctx.closePath(); };
  cut(tibiaPath, BONE2, { shadow: 0.7, edge: 5 });
  tibiaPath(); ctx.strokeStyle = 'rgba(62,44,30,0.55)'; ctx.lineWidth = 4; ctx.stroke();
  const fx = -frag * 150, fy = -frag * 210;
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(-frag * 0.35);
  cut(P_poly([[-38, 122], [38, 122], [16, 62], [-14, 58]]), frag > 0.05 ? '#F7EFDC' : BONE, { shadow: 0.6, edge: 4 });
  ctx.restore();
  if (frag > 0.05) { ctx.setLineDash([10, 9]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 90); ctx.quadraticCurveTo(fx * 0.5, 90 + fy * 0.6, fx, 90 + fy); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
  // hemarthrosis wash over the joint (under patella/meniscus/ACL so they stay crisp)
  if (wash > 0.02) { ctx.save(); ctx.globalAlpha = 0.34 * wash; ell(-20, 55, 205, 140, P.crimson); ctx.globalAlpha = 0.16 * wash; ell(-20, 55, 260, 185, P.crimson); ctx.restore(); }
  // patella (anterior, left) — larger, outlined
  const patPath = () => { ctx.beginPath(); ctx.moveTo(-228, -78); ctx.quadraticCurveTo(-292, 10, -248, 122); ctx.quadraticCurveTo(-196, 148, -182, 66); ctx.quadraticCurveTo(-170, -38, -228, -78); ctx.closePath(); };
  cut(patPath, '#EAD9B4', { shadow: 0.7, edge: 5 });
  patPath(); ctx.strokeStyle = 'rgba(62,44,30,0.55)'; ctx.lineWidth = 4; ctx.stroke();
  // meniscus crescent at joint line
  const menPath = () => { ctx.beginPath(); ctx.moveTo(-158, 112); ctx.quadraticCurveTo(0, 52, 168, 108); ctx.quadraticCurveTo(70, 136, -70, 134); ctx.quadraticCurveTo(-140, 132, -158, 112); ctx.closePath(); };
  cut(menPath, menGlow > 0.05 ? P.crimson : CART, { shadow: 0.5, edge: 4 });
  menPath(); ctx.strokeStyle = 'rgba(62,44,30,0.45)'; ctx.lineWidth = 3.5; ctx.stroke();
  if (menGlow > 0.05) { ctx.save(); ctx.globalAlpha = 0.35 * menGlow; ell(0, 104, 190, 46, P.crimson); ctx.restore(); }
  // collateral band (right side, vertical)
  cut(P_rr(196, -40, 34, 220, 16), collGlow > 0.05 ? P.crimson : LIGD, { shadow: 0.5, edge: 4 });
  if (collGlow > 0.05) { ctx.save(); ctx.globalAlpha = 0.3 * collGlow; ell(213, 70, 60, 150, P.crimson); ctx.restore(); }
  // ACL band
  const aclCol = acl === 'gold' ? P.gold : LIG;
  const ax0 = 95, ay0 = -30, ax1 = -15 + tibiaX, ay1 = 105;
  if (acl === 'torn') {
    const g = 14 + tear * 46, mx = (ax0 + ax1) / 2, my = (ay0 + ay1) / 2;
    const dx = (ax1 - ax0), dy = (ay1 - ay0), len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, px = -uy * 25, py = ux * 25;
    cut(P_poly([[ax0 + px, ay0 + py], [ax0 - px, ay0 - py], [mx - ux * g - px, my - uy * g - py], [mx - ux * g + px, my - uy * g + py]]), aclCol, { shadow: 0.6, edge: 4 });
    cut(P_poly([[mx + ux * g + px, my + uy * g + py], [mx + ux * g - px, my + uy * g - py], [ax1 - px, ay1 - py], [ax1 + px, ay1 + py]]), aclCol, { shadow: 0.6, edge: 4 });
    ctx.setLineDash([8, 8]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx - ux * g, my - uy * g); ctx.lineTo(mx + ux * g, my + uy * g); ctx.stroke(); ctx.setLineDash([]);
  } else {
    const px = 25, py = 19;
    cut(P_poly([[ax0 + px, ay0 + py], [ax0 - px, ay0 - py], [ax1 - px, ay1 - py], [ax1 + px, ay1 + py]]), aclCol, { shadow: 0.6, edge: 4 });
    if (acl === 'gold') { ctx.save(); ctx.globalAlpha = 0.3; ell((ax0 + ax1) / 2, (ay0 + ay1) / 2, 90, 130, P.gold, 0.5); ctx.restore(); }
  }
  ctx.restore();
}

/** paper figure: kind 'doctor' (white coat) | 'patient' (headscarf). Stands on (x,y), height h. */
function paperFigure(x, y, h, kind, arm = 0, dir = 1) {
  const s = h / 640;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const body = kind === 'doctor' ? '#F7EFDC' : P.wine;
  for (const k of [-1, 1]) cut(P_poly([[k * 24 - 17, -240], [k * 24 + 17, -240], [k * 24 + 15, 0], [k * 24 - 15, 0]]), P.ink, { shadow: 0.6, edge: 4 });
  cut(() => { ctx.beginPath(); ctx.save(); ctx.translate(-34, -430); ctx.rotate(0.18); ctx.roundRect(-19, 0, 38, 210, 19); ctx.restore(); }, body, { shadow: 0.5, edge: 4 });
  if (kind === 'patient') cut(P_poly([[-72, -460], [72, -460], [118, -60], [-118, -60]]), body);
  else cut(P_rr(-78, -460, 156, 250, 36), body);
  if (kind === 'doctor') {
    ctx.strokeStyle = 'rgba(62,44,30,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -460); ctx.lineTo(0, -230); ctx.stroke();
    cut(P_poly([[-9, -400], [9, -400], [9, -382], [26, -382], [26, -364], [9, -364], [9, -346], [-9, -346], [-9, -364], [-26, -364], [-26, -382], [-9, -382]]), P.crimson, { shadow: 0.3, edge: 2 });
  }
  cut(P_circ(0, -528, 64), P.skin);
  if (kind === 'patient') {
    cut(() => { ctx.beginPath(); ctx.arc(0, -528, 72, Math.PI * 0.95, Math.PI * 2.05); ctx.quadraticCurveTo(60, -440, 30, -430); ctx.lineTo(-30, -430); ctx.quadraticCurveTo(-60, -440, -72, -528); ctx.closePath(); }, P.royal, { shadow: 0.5, edge: 4 });
    cut(P_circ(0, -522, 50), P.skin, { shadow: 0, edge: 0 });
  } else {
    cut(() => { ctx.beginPath(); ctx.arc(0, -540, 66, Math.PI, TAU); ctx.closePath(); }, P.ink, { shadow: 0.4, edge: 3 });
  }
  cut(() => { ctx.beginPath(); ctx.save(); ctx.translate(34, -430); ctx.rotate(-(arm || 0) * Math.PI / 180 - 0.15); ctx.roundRect(-19, 0, 38, 210, 19); ctx.restore(); }, body, { shadow: 0.5, edge: 4 });
  ctx.restore();
}

function clockProp(x, y, s, t, spin = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_circ(0, 0, 150), '#F3E9D2', { shadow: 0.8, edge: 5 });
  ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 132, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 112, Math.sin(a) * 112); ctx.lineTo(Math.cos(a) * 126, Math.sin(a) * 126); ctx.stroke(); }
  const ha = -Math.PI / 2 + t * 0.6 * spin, ma = -Math.PI / 2 + t * 3.2 * spin;
  line([[0, 0], [Math.cos(ha) * 74, Math.sin(ha) * 74]], P.ink, 12);
  line([[0, 0], [Math.cos(ma) * 108, Math.sin(ma) * 108]], P.crimson, 8);
  circle(0, 0, 13, P.crimson);
  ctx.restore();
}

function clinicSign(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-170, -130, 340, 260, 14), '#F7EFDC', { shadow: 0.8, edge: 5 });
  cut(P_poly([[-28, -92], [28, -92], [28, -28], [92, -28], [92, 28], [28, 28], [28, 92], [-28, 92], [-28, 28], [-92, 28], [-92, -28], [-28, -28]]), P.crimson, { shadow: 0.4, edge: 3 });
  ctx.restore();
}

function crimsonX(x, y, s, p) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = P.crimson; ctx.lineWidth = 26; ctx.lineCap = 'round';
  const a = 260 * clamp(p * 1.7), b = 260 * clamp(p * 1.7 - 0.7);
  ctx.beginPath(); ctx.moveTo(-130, -130); ctx.lineTo(-130 + a, -130 + a); ctx.stroke();
  if (b > 0) { ctx.beginPath(); ctx.moveTo(130, -130); ctx.lineTo(130 - b, -130 + b); ctx.stroke(); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // S0 · line 0
  { const dm = Wd('دما', 0);
    add({ id: 'S0', at: 0, cam: [540, 920], zoom: 0.05, note: 'parchment opens: title ribbon, patient figure, knee plate, crimson wash (hemarthrosis)', draw(lt, d, t) {
      page(1);
      K.ribbon('إصابة الرباط المتصالب', 540, 300, eob(seg(lt, 0.15, 0.55)), 76);
      const pa = eob(seg(lt, 0.5, 1.1));
      paperFigure(215, 1420, 500, 'patient', 8, 1);
      kneePlate(620, 920, 0.92, { wash: eo(seg(t, dm, dm + 1.2)), alpha: pa });
      if (t > dm + 0.4) K.slip('الانصباب الدموي', 620, 430, eob(seg(t, dm + 0.4, dm + 0.75)), 0.02, 48);
    } });
    cue(0.15, 'whoosh'); cue(0.55, 'pop', { gain: 0.6 }); cue(dm, 'plop', { gain: 0.7 }); }

  // S1 · line 1
  { const st = cut_(1), acl = Wd('المتصالب', 1) - st, ns = Wd('انصبابا', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 920], zoom: 0.06, note: 'doctor figure; ACL band gold-highlighted; ACL slip; hemarthrosis ribbon', draw(lt, d, t) {
      page(2);
      kneePlate(470, 920, 0.98, { wash: 0.85, acl: lt > acl ? 'gold' : 'intact' });
      paperFigure(905, 1420, 540, 'doctor', lt > acl ? 55 : 10, -1);
      if (lt > acl) K.slip('المتصالب الأمامي · ACL', 470, 420, eob(seg(lt, acl, acl + 0.35)), -0.02, 46);
      if (lt > ns) K.ribbon('الانصباب الدموي', 540, 300, eob(seg(lt, ns, ns + 0.4)), 72);
    } });
    cue(st, 'whoosh'); cue(st + acl, 'sparkle', { dur: 0.9, gain: 0.7 }); cue(st + ns, 'pop'); }

  // S2 · line 2
  { const st = cut_(2), tq = Wd('تنقلع', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 920], zoom: 0.07, note: 'bone fragment piece lifts off the plate; question slip', draw(lt, d, t) {
      page(3);
      kneePlate(540, 920, 1.0, { wash: 0.6, frag: eio(seg(lt, tq, tq + 1.1)) });
      paperFigure(200, 1420, 480, 'patient', 30, 1);
      K.slip('قطعة عظم؟', 540, 360, eob(seg(lt, tq + 0.3, tq + 0.65)), 0.03, 56);
      if (lt > tq + 0.7) K.slip('؟', 820, 560, eob(seg(lt, tq + 0.7, tq + 1.0)), 0.06, 90);
    } });
    cue(st, 'whoosh'); cue(st + tq, 'slide', { dur: 1.0, gain: 0.7 }); cue(st + tq + 0.7, 'pop'); }

  // S3 · line 3
  { const st = cut_(3), tm = Wd('التمزق', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 920], zoom: 0.07, note: 'fragment returns; ACL band tears into two paper ends', draw(lt, d, t) {
      page(4);
      const back = 1 - eio(seg(lt, 0.15, 0.9));
      const tear = eio(seg(lt, tm, tm + 1.2));
      kneePlate(540, 920, 1.0, { wash: 0.5, frag: back, acl: tear > 0.02 ? 'torn' : 'intact', tear });
      paperFigure(905, 1420, 540, 'doctor', lt > tm ? 60 : 12, -1);
      if (lt > tm) K.slip('التمزق في جسم الرباط', 540, 350, eob(seg(lt, tm, tm + 0.35)), -0.02, 50);
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.5 }); cue(st + tm, 'zip', { gain: 0.8 }); }

  // S4 · line 4
  { const st = cut_(4), da = Wd('دائما', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 920], zoom: 0.06, note: 'myth slip «دائمًا» pinned over the fragment-lift illustration', draw(lt, d, t) {
      page(5);
      kneePlate(540, 950, 0.95, { wash: 0.4, frag: eio(seg(lt, da - 0.6, da + 0.6)) });
      paperFigure(200, 1420, 480, 'patient', 20, 1);
      K.slip('العظم ينقلع', 540, 330, eob(seg(lt, 0.15, 0.5)), -0.02, 54);
      if (lt > da - 0.15) K.slip('دائمًا', 540, 470, eob(seg(lt, da - 0.15, da + 0.25)), 0.04, 96);
    } });
    cue(st, 'whoosh'); cue(st + da, 'pop', { gain: 0.8 }); }

  // S5 · line 5
  { const st = cut_(5), kh = Wd('خاطئة', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 920], zoom: 0.06, note: 'wax seal stamps, crimson X over the myth slip; plate morphs torn', draw(lt, d, t) {
      page(6);
      kneePlate(540, 980, 0.9, { wash: 0.45, acl: 'torn', tear: 0.8 });
      K.slip('دائمًا', 540, 400, 1, 0.03, 96);
      crimsonX(540, 400, 1.15, seg(lt, kh, kh + 0.5));
      if (lt > kh + 0.35) K.seal(820, 560, eob(seg(lt, kh + 0.35, kh + 0.65)) * 1.15, '✕');
      if (lt > kh + 0.6) K.slip('الانقلاع غير شائع', 540, 580, eob(seg(lt, kh + 0.6, kh + 0.95)), -0.02, 50);
      paperFigure(905, 1420, 540, 'doctor', 65, -1);
    } });
    cue(st, 'whoosh'); cue(st + kh, 'zip', { gain: 0.7 }); cue(st + kh + 0.4, 'slam', { gain: 0.8 }); }

  // S6 · line 6
  { const st = cut_(6), fw = Wd('فورا', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 920], zoom: 0.06, note: 'paper clock with spinning hands; urgency', draw(lt, d, t) {
      page(7);
      kneePlate(430, 950, 0.9, { wash: 0.75 + 0.2 * Math.sin(t * 3), acl: 'torn', tear: 0.7 });
      clockProp(830, 640, eob(seg(lt, 0.1, 0.45)), t, lt > fw - 0.3 ? 2.4 : 0.8);
      paperFigure(210, 1420, 480, 'patient', lt > fw - 0.3 ? 70 : 25, 1);
      if (lt > fw - 0.3) K.slip('شو أعمل فورًا؟', 540, 330, eob(seg(lt, fw - 0.3, fw + 0.05)), 0.02, 56);
    } });
    cue(st, 'whoosh'); cue(st + fw, 'tock', { gain: 0.8 }); cue(st + fw + 0.3, 'tock', { gain: 0.6 }); }

  // S7 · line 7
  { const st = cut_(7), rj = Wd('راجع', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 920], zoom: 0.06, note: 'clinic cross paper sign; crimson wash fades as evaluation is urged', draw(lt, d, t) {
      page(8);
      const fade = 1 - eio(seg(lt, rj + 0.4, d * 0.85));
      kneePlate(470, 950, 0.92, { wash: 0.8 * fade, acl: 'torn', tear: 0.7 });
      clinicSign(850, 560, eob(seg(lt, rj, rj + 0.4)));
      paperFigure(905, 1420, 540, 'doctor', 55, -1);
      K.ribbon('راجع الطبيب', 470, 300, eob(seg(lt, rj, rj + 0.4)), 72);
      if (lt > rj + 1.2) K.slip('قبل امتصاص الانصباب', 470, 430, eob(seg(lt, rj + 1.2, rj + 1.55)), 0.02, 44);
    } });
    cue(st, 'whoosh'); cue(st + rj, 'pop'); cue(st + rj + 0.4, 'sparkle', { dur: 1.0, gain: 0.6 }); }

  // S8 · line 8
  { const st = cut_(8), jr = Wd('الجارور', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 920], zoom: 0.07, note: 'crimson dashed route; tibia piece slides forward along it (drawer sign)', draw(lt, d, t) {
      page(9);
      const slide = eio(seg(lt, jr + 0.3, jr + 1.8));
      kneePlate(560, 900, 0.95, { wash: 0.25, acl: 'torn', tear: 0.9, tibiaX: -slide * 95 });
      const rp = seg(lt, jr, jr + 1.2);
      K.dashedRoute([[740, 1385], [560, 1385], [380, 1385], [250, 1385]], rp);
      if (rp > 0.85) cut(P_poly([[250, 1385], [310, 1352], [310, 1418]]), P.crimson, { shadow: 0.5, edge: 4 });
      K.ribbon('علامة الجارور', 540, 300, eob(seg(lt, jr - 0.1, jr + 0.3)), 72);
      if (slide > 0.5) K.slip('عدم ثبات حقيقي', 540, 430, eob(seg(lt, jr + 1.4, jr + 1.75)), -0.02, 50);
      paperFigure(930, 1420, 500, 'patient', 40, -1);
    } });
    cue(st, 'whoosh'); cue(st + jr + 0.3, 'slide', { dur: 1.5, gain: 0.8 }); cue(st + jr + 1.8, 'thud', { gain: 0.5 }); }

  // S9 · line 9
  { const st = cut_(9), hl = Wd('هلالية', 9) - st, jn = Wd('جانبية', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 920], zoom: 0.07, note: 'meniscus piece glows, then the collateral band glows', draw(lt, d, t) {
      page(10);
      kneePlate(540, 920, 1.0, { wash: 0.3, acl: 'torn', tear: 0.8,
        menGlow: lt > hl ? eob(seg(lt, hl, hl + 0.4)) * (lt > jn ? 0.45 : 1) : 0,
        collGlow: lt > jn ? eob(seg(lt, jn, jn + 0.4)) : 0 });
      paperFigure(905, 1420, 540, 'doctor', lt > jn ? 60 : 45, -1);
      if (lt > hl) K.slip('أذية هلالية', 380, 370, eob(seg(lt, hl, hl + 0.35)), -0.03, 50);
      if (lt > jn) K.slip('أربطة جانبية', 720, 470, eob(seg(lt, jn, jn + 0.35)), 0.03, 50);
    } });
    cue(st, 'whoosh'); cue(st + hl, 'pop'); cue(st + jn, 'pop'); }

  // S10 · line 10
  { const st = cut_(10), ym = Wd('يتمزق', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 920], zoom: 0.06, note: 'plate in final torn state; الخلاصة seal stamps', draw(lt, d, t) {
      page(11);
      kneePlate(540, 930, 0.98, { wash: 0.35, acl: 'torn', tear: 0.55 + 0.45 * eio(seg(lt, ym, ym + 0.9)) });
      K.slip('لا تنخدع بدائمًا', 540, 330, eob(seg(lt, 0.15, 0.5)), -0.02, 54);
      crimsonX(540, 330, 1.05, seg(lt, 0.5, 1.0));
      if (lt > ym + 0.5) { K.ribbon('الخلاصة', 540, 470, eob(seg(lt, ym + 0.5, ym + 0.9)), 76); K.seal(860, 600, eob(seg(lt, ym + 0.8, ym + 1.1)) * 1.1, 'م'); }
      paperFigure(200, 1420, 500, 'patient', 30, 1);
      paperFigure(905, 1420, 540, 'doctor', 50, -1);
    } });
    cue(st, 'whoosh'); cue(st + ym, 'zip', { gain: 0.7 }); cue(st + ym + 0.85, 'slam', { gain: 0.8 }); }

  // S11 · line 11
  { const st = cut_(11);
    const slips = [['انصباب دموي', 290, 530, -0.03], ['تمزّق الرباط', 790, 530, 0.03], ['لا «دائمًا»', 290, 690, 0.02], ['راجع الطبيب', 790, 690, -0.02]];
    add({ id: 'S11', at: st, cam: [540, 920], zoom: 0.05, note: 'four recap slips pinned in a row over the plate', draw(lt, d, t) {
      page(12);
      kneePlate(540, 1130, 0.72, { wash: 0.3, acl: 'torn', tear: 0.9 });
      K.ribbon('الخلاصة', 540, 300, eob(seg(lt, 0.1, 0.45)), 76);
      slips.forEach(([txt, x, y, rot], i) => K.slip(txt, x, y, eob(seg(lt, 0.3 + i * 0.4, 0.65 + i * 0.4)), rot, 56));
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + 0.3 + i * 0.4, 'pop', { gain: 0.6 }); }

  // S12 · line 12
  { const st = cut_(12), tb = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 920], zoom: 0.05, note: 'end page: subscribe ribbon, Med Pro app slip, wax seal M', draw(lt, d, t) {
      page(13);
      K.ribbon('اشتركوا بالقناة', 540, 380, eob(seg(lt, 0.1, 0.5)), 78);
      K.seal(540, 760, eob(seg(lt, 0.5, 0.85)) * 1.7, 'M');
      if (lt > tb) K.slip('تطبيق ميد برو', 540, 1080, eob(seg(lt, tb, tb + 0.35)), -0.02, 64);
      if (lt > tb + 0.5) K.slip('الرابط بالبايو', 540, 1240, eob(seg(lt, tb + 0.5, tb + 0.85)), 0.02, 48);
      paperFigure(230, 1440, 520, 'doctor', 65, 1);
      paperFigure(860, 1440, 500, 'patient', 45, -1);
    } });
    cue(st, 'whoosh'); cue(st + 0.55, 'slam', { gain: 0.7 }); cue(st + tb, 'sparkle', { dur: 1.1, gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
