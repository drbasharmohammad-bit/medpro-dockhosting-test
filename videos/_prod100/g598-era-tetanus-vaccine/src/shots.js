// g598 tetanus vaccine — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (M, modern doctor + narration) · طبيب قديم (F).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const wAt = (w, i) => { try { return Wd(w, i); } catch { return L(i) + 0.8; } };
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: rusty nail in soil threatens a bare foot
  { const st = cut(0), yh = wAt('يهدد', 0) - st, hf = wAt('حافية', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'rusty nail in soil, bare foot approaches, warning on يهدد',
      draw(lt, d, t) {
        bg();
        K.nailSoil(400, 900, 1.15, { germs: eio(seg(lt, yh, yh + 0.8)) }, t);
        const fx = lerp(1080, 790, eio(seg(lt, hf, hf + 1.2)));
        K.foot(fx, 830, 0.95, { wound: 0 }, t);
        if (lt > yh) K.warning(300, 420, 0.9 * eob(seg(lt, yh, yh + 0.3)));
        K.pill('مسمار صدئ', 700, 300, 64, C.red, C.white, lt > yh ? eob(seg(lt, yh, yh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + yh, 'alarm', { dur: 0.7, gain: 0.4 }); cue(st + hf, 'slide', { dur: 1.0, gain: 0.5 }); }

  // S1 old doctor: contaminated wound stiffened the patient
  { const st = cut(1), ml = wAt('ملوث', 1) - st, shd = wAt('يشد', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 720], note: 'jaw face locks gradually, sweat, old-doctor pill',
      draw(lt, d, t) {
        bg();
        const lock = eio(seg(lt, shd, shd + 1.6));
        K.jawFace(540, 660, 1.25, { lock, spasm: lock * 0.7, sweat: lock }, t);
        K.foot(250, 1010, 0.6, { wound: eio(seg(lt, ml, ml + 0.6)) }, t);
        K.pill('طبيب قديم', 540, 290, 62, C.ink, C.white, lt > ml ? eob(seg(lt, ml, ml + 0.3)) : 0);
        K.tag('جرح ملوث · Contaminated wound', 760, 1020, 280, 1080, 48, lt > ml ? eob(seg(lt, ml, ml + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ml, 'pop'); cue(st + shd, 'slide', { dur: 1.2, gain: 0.5 }); }

  // S2 tetanus bacteria live in soil and dust
  { const st = cut(2), kz = wAt('الكزاز', 2) - st, tr = wAt('التراب', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 720], zoom: 0.2, note: 'rod bacteria drift over soil, tetanus label',
      draw(lt, d, t) {
        bg();
        K.nailSoil(540, 980, 1.25, { germs: 0.6 }, t);
        K.bacteriaRods(540, 560, 1.2, 6, eio(seg(lt, kz, kz + 0.6)), t);
        K.tag('بكتيريا الكزاز · Tetanus bacteria', 540, 290, 540, 540, 52, lt > kz ? eob(seg(lt, kz, kz + 0.3)) : 0);
        K.pill('تعيش في التراب والغبار', 540, 1160, 58, C.ink, C.yellow, lt > tr ? eob(seg(lt, tr, tr + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + kz, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + tr, 'pop'); }

  // S3 toxin locks the jaw, spasms the whole body
  { const st = cut(3), yq = wAt('يقفل', 3) - st, ys = wAt('ويشنج', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 720], note: 'jaw slams locked, spasm shake, lockjaw tag',
      draw(lt, d, t) {
        bg();
        const lock = eio(seg(lt, yq - 0.1, yq + 0.5));
        K.jawFace(540, 650, 1.35, { lock, spasm: lt > ys ? 1 : lock * 0.5, sweat: lock }, t);
        K.tag('فك مقفل · Lockjaw', 540, 290, 540, 700, 56, lt > yq ? eob(seg(lt, yq, yq + 0.3)) : 0);
        K.pill('يشنّج الجسم كله', 540, 1100, 62, C.red, C.white, lt > ys ? eob(seg(lt, ys, ys + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + yq, 'slam', { gain: 0.7 }); cue(st + ys, 'alarm', { dur: 0.8, gain: 0.4 }); }

  // S4 vaccine prevents the spasms
  { const st = cut(4), lk = wAt('واللقاح', 4) - st, ym = wAt('يمنعها', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 720], note: 'syringe + shield block bacteria, prevention pill',
      draw(lt, d, t) {
        bg();
        K.bacteriaRods(300, 560, 1.0, 5, 1 - eio(seg(lt, ym, ym + 1.0)) * 0.75, t);
        if (lt > lk) K.syringe(760, 620, 1.05 * eob(seg(lt, lk, lk + 0.3)), 0.35, { fill: 0.85 });
        K.shield(540, 640, 1.0, lt > ym ? eob(seg(lt, ym, ym + 0.35)) : 0);
        K.pill('اللقاح يمنعها', 540, 300, 66, C.ink, C.yellow, lt > ym ? eob(seg(lt, ym, ym + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + lk, 'pop'); cue(st + ym, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // S5 childhood doses then boosters
  { const st = cut(5), tf = wAt('طفولة', 5) - st, mn = wAt('منشطة', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'calendar + syringe, childhood and booster pills',
      draw(lt, d, t) {
        bg();
        K.calendar(380, 640, 0.72, '10', 'YEARS');
        if (lt > tf) K.syringe(800, 560, 0.9 * eob(seg(lt, tf, tf + 0.3)), 0.3, { fill: 0.8 });
        K.pill('جرعات طفولة', 380, 1080, 60, C.ink, C.white, lt > tf ? eob(seg(lt, tf, tf + 0.3)) : 0);
        K.pill('ثم منشطة', 800, 1080, 60, C.ink, C.yellow, lt > mn ? eob(seg(lt, mn, mn + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tf, 'pop'); cue(st + mn, 'pop', { gain: 0.7 }); }

  // S6 periodic booster; after a dirty wound ask your doctor
  { const st = cut(6), jr = wAt('جرح', 6) - st, as = wAt('اسأل', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 740], note: 'wounded foot + calendar, ask-your-doctor pill',
      draw(lt, d, t) {
        bg();
        K.foot(330, 700, 0.95, { wound: eio(seg(lt, jr, jr + 0.5)) }, t);
        K.calendar(800, 560, 0.6, '?', 'BOOSTER');
        K.pill('اسأل طبيبك عن توقيتك', 540, 300, 58, C.ink, C.yellow, lt > as ? eob(seg(lt, as, as + 0.3)) : 0);
        K.tag('جرح ملوث · Dirty wound', 330, 1080, 330, 800, 50, lt > jr ? eob(seg(lt, jr, jr + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + jr, 'pop', { gain: 0.6 }); cue(st + as, 'pop'); }

  // S7 washing the wound with soap and water matters
  { const st = cut(7), gh = wAt('وغسل', 7) - st, sb = wAt('والصابون', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'water stream washes the wounded foot, bubbles',
      draw(lt, d, t) {
        bg();
        const wash = eio(seg(lt, gh, gh + 0.5));
        K.foot(540, 760, 1.05, { wound: 1 - wash * 0.8 }, t);
        K.waterStream(540, 560, 1.1, wash, t);
        K.pill('غسل بالماء والصابون', 540, 290, 62, C.ink, C.cyan, lt > sb ? eob(seg(lt, sb, sb + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + gh, 'bubbles', { dur: 1.4, gain: 0.5 }); cue(st + sb, 'pop'); }

  // S8 immediate cleaning, remove dirt, then medical assessment
  { const st = cut(8), fw = wAt('فوري', 8) - st, tq = wAt('تقييم', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 740], note: 'clean foot, dirt dots fly off, clinic cross on تقييم',
      draw(lt, d, t) {
        bg();
        K.foot(420, 720, 1.0, { wound: 0.25 * (1 - seg(lt, fw, fw + 1.0)) }, t);
        K.waterStream(420, 540, 0.9, eio(seg(lt, fw, fw + 0.4)) * (1 - seg(lt, tq, tq + 0.5)), t);
        K.clinicCross(830, 480, 0.95, lt > tq ? eob(seg(lt, tq, tq + 0.35)) : 0);
        K.pill('تنظيف فوري', 420, 1080, 60, C.ink, C.cyan, lt > fw ? eob(seg(lt, fw, fw + 0.3)) : 0);
        K.pill('ثم تقييم طبي', 830, 760, 58, C.red, C.white, lt > tq ? eob(seg(lt, tq, tq + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fw, 'bubbles', { dur: 1.0, gain: 0.5 }); cue(st + tq, 'pop'); }

  // S9 your protection protects those around you
  { const st = cut(9), hm = wAt('تحمي', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'couple under one big shield',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 350, y: 900, s: 0.9, eyes: 'n', mouth: 'smile' });
        K.woman({ x: 740, y: 900, s: 0.9, eyes: 'n', brow: 0, mouth: 'smile' });
        K.shield(540, 520, 1.15, lt > hm ? eob(seg(lt, hm, hm + 0.35)) : 0);
        K.pill('حمايتك تحمي من حولك', 540, 300, 58, C.ink, C.yellow, lt > hm ? eob(seg(lt, hm, hm + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + hm, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // S10 a small vaccine needle prevents a deadly spasm
  { const st = cut(10), lk = wAt('لقاح', 10) - st, ts = wAt('تشنجا', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 740], note: 'big syringe, relaxed face, deadly-spasm pill crossed by shield',
      draw(lt, d, t) {
        bg();
        if (lt > lk) K.syringe(340, 640, 1.15 * eob(seg(lt, lk, lk + 0.3)), 0.25, { fill: 0.9 });
        K.jawFace(790, 640, 0.95, { lock: 0, spasm: 0, sweat: 0 }, t);
        K.shield(790, 360, 0.55, lt > ts ? eob(seg(lt, ts, ts + 0.3)) : 0);
        K.pill('إبرة صغيرة تمنع تشنجًا قاتلًا', 540, 1100, 56, C.ink, C.yellow, lt > ts ? eob(seg(lt, ts, ts + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + lk, 'pop'); cue(st + ts, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S11 from locked jaw to protecting vaccine
  { const st = cut(11), fk = wAt('فك', 11) - st, hm = wAt('حام', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 740], note: 'locked jaw fades left, shield + syringe glow right, arrow across',
      draw(lt, d, t) {
        bg();
        const k = eio(seg(lt, fk, hm + 0.4));
        ctx.save(); ctx.globalAlpha = 1 - k * 0.75;
        K.jawFace(300, 640, 0.95, { lock: 1, spasm: 0.6, sweat: 0.8 }, t);
        ctx.restore();
        K.shield(800, 560, 0.95, eob(seg(lt, fk + 0.3, fk + 0.65)));
        K.syringe(800, 860, 0.75, 0.3, { fill: 0.9 });
        if (lt > fk) K.arrow(550, 620, 260, 0, clamp((lt - fk) * 3));
        K.pill('من فك مقفل إلى لقاح حامٍ', 540, 300, 58, C.ink, C.yellow, lt > hm ? eob(seg(lt, hm, hm + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fk, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + hm, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S12 brand end card
  { const st = cut(12), sub = wAt('اشتركوا', 12) - st, app = wAt('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card over syringe + shield',
      draw(lt, d, t) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.syringe(400, 500, 0.85, 0.3, { fill: 0.9 });
        K.shield(740, 500, 0.8, eob(seg(lt, 0.2, 0.5)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
      } });
    cue(st, 'whoosh'); cue(st + sub, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
