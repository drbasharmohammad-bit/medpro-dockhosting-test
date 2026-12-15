// g600 human bite — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (M) · زقزوق (F, heroine on screen).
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

  // S0 hook: teeth bite the finger
  { const st = cut(0), ad = wAt('تعض', 0) - st, isb = wAt('إصبع', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 720], note: 'teeth close on finger on تعض, shock lines',
      draw(lt, d, t) {
        bg();
        const close = eio(seg(lt, ad, ad + 0.55));
        K.finger(540, 760, 1.15, { marks: close * 0.9, red: close * 0.4, joint: close * 0.5 }, t);
        K.teethBite(540, 640, 1.15, { close });
        K.shockLines(540, 380, 230, lt > ad ? clamp((lt - ad) * 4) : 0);
        K.pill('أسنان بشرية!', 540, 290, 66, C.red, C.white, lt > ad ? eob(seg(lt, ad, ad + 0.3)) : 0);
        if (lt > isb) K.tag('إصبع زقزوق · Finger', 820, 1020, 600, 800, 50, eob(seg(lt, isb, isb + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ad, 'slam', { gain: 0.6 }); cue(st + isb, 'pop'); }

  // S1 doctor: human bite = serious infection risk
  { const st = cut(1), akh = wAt('أخطر', 1) - st, adw = wAt('عدوى', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 720], zoom: 0.2, note: 'marked finger + bacteria, warning on أخطر',
      draw(lt, d, t) {
        bg();
        K.finger(460, 730, 1.2, { marks: 1, red: 0.6, joint: 0.6 }, t);
        K.bacteriaRods(620, 600, 1.15, 6, eio(seg(lt, adw, adw + 0.6)), t);
        if (lt > akh) K.warning(850, 360, 0.85 * eob(seg(lt, akh, akh + 0.3)));
        K.tag('عضة إنسان · Human bite', 540, 290, 480, 620, 54, lt > akh ? eob(seg(lt, akh, akh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + akh, 'alarm', { dur: 0.7, gain: 0.4 }); cue(st + adw, 'pop'); }

  // S2 just small tooth marks, wash and play?
  { const st = cut(2), sg = wAt('صغيرة', 2) - st, al = wAt('وألعب', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'heroine shrugs at small marks, ? on وألعب',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 380, y: 920, s: 0.95, eyes: 'n', brow: 0.3, mouth: 'smirk' });
        K.finger(790, 640, 0.85, { marks: 0.7, red: 0.25, joint: 0.3 }, t);
        K.pill('علامات صغيرة فقط؟', 790, 300, 56, C.ink, C.white, lt > sg ? eob(seg(lt, sg, sg + 0.3)) : 0);
        if (lt > al) { bigText('؟', 790, 980, 170, C.yellow, -0.08, eob(seg(lt, al, al + 0.25))); K.burst(790, 980, 2.0, clamp(1 - (lt - al) * 1.3)); }
      } });
    cue(st, 'whoosh'); cue(st + sg, 'pop'); cue(st + al, 'boing', { gain: 0.6 }); }

  // S3 mouth full of bacteria; finger-joint wound is dangerous
  { const st = cut(3), bk = wAt('بكتيريا', 3) - st, mf = wAt('مفصل', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 720], note: 'open mouth bacteria left, finger joint glows right',
      draw(lt, d, t) {
        bg();
        K.lips(320, 520, 0.95, { sore: 0, open: 0.8 });
        K.bacteriaRods(320, 520, 0.95, 5, eio(seg(lt, bk, bk + 0.6)), t);
        K.finger(800, 720, 1.05, { marks: 1, red: 0.7, joint: eio(seg(lt, mf, mf + 0.6)) }, t);
        K.tag('مفصل الإصبع · Finger joint', 800, 290, 800, 680, 50, lt > mf ? eob(seg(lt, mf, mf + 0.3)) : 0);
        K.pill('فم مليء بكتيريا', 320, 300, 56, C.ink, C.yellow, lt > bk ? eob(seg(lt, bk, bk + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + bk, 'pop', { gain: 0.6 }); cue(st + mf, 'alarm', { dur: 0.6, gain: 0.35 }); }

  // S4 wash with soap now and press the button
  { const st = cut(4), gh = wAt('أغسل', 4) - st, zr = wAt('الزر', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 740], note: 'water washes finger, red button presses on الزر',
      draw(lt, d, t) {
        bg();
        K.finger(400, 730, 1.0, { marks: 0.9, red: 0.5 * (1 - seg(lt, gh, gh + 1.2)), joint: 0.4 }, t);
        K.waterStream(400, 540, 1.0, eio(seg(lt, gh, gh + 0.4)), t);
        const press = lt > zr ? eio(seg(lt, zr, zr + 0.25)) * (1 - seg(lt, zr + 0.5, zr + 0.9) * 0.6) : 0;
        K.redButton(820, 700, 0.95, { press });
        K.pill('غسل فوري!', 400, 290, 64, C.ink, C.cyan, lt > gh ? eob(seg(lt, gh, gh + 0.3)) : 0);
        K.pill('زر الطوارئ', 820, 420, 58, C.red, C.white, lt > zr ? eob(seg(lt, zr, zr + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + gh, 'bubbles', { dur: 1.2, gain: 0.5 }); cue(st + zr, 'slam', { gain: 0.6 }); }

  // S5 good wash then ER; may need preventive antibiotic
  { const st = cut(5), tw = wAt('طوارئ', 5) - st, md = wAt('مضادا', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'clinic cross + antibiotic capsule, ER pill',
      draw(lt, d, t) {
        bg();
        K.finger(330, 720, 0.95, { marks: 0.8, red: 0.3, joint: 0.35 }, t);
        K.waterStream(330, 540, 0.85, 0.7 * (1 - seg(lt, tw, tw + 0.6)), t);
        K.clinicCross(800, 470, 0.95, lt > tw ? eob(seg(lt, tw, tw + 0.35)) : 0);
        if (lt > md) K.capsule(800, 780, 0.85 * eob(seg(lt, md, md + 0.3)), -0.3);
        K.pill('ثم طوارئ', 800, 300, 62, C.red, C.white, lt > tw ? eob(seg(lt, tw, tw + 0.3)) : 0);
        K.tag('مضاد حيوي وقائي · Preventive antibiotic', 540, 1100, 800, 790, 48, lt > md ? eob(seg(lt, md, md + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tw, 'pop'); cue(st + md, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // S6 if teeth did not break the skin?
  { const st = cut(6), tk = wAt('تخترق', 6) - st, jl = wAt('الجلد', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 740], note: 'teeth hover above intact finger skin, ? on الجلد',
      draw(lt, d, t) {
        bg();
        K.finger(540, 780, 1.05, { marks: 0.25, red: 0.1, joint: 0.1 }, t);
        K.teethBite(540, 600, 1.05, { close: 0.35 + 0.1 * Math.sin(t * 3) });
        K.pill('لم تخترق الجلد؟', 540, 290, 62, C.ink, C.white, lt > tk ? eob(seg(lt, tk, tk + 0.3)) : 0);
        if (lt > jl) bigText('؟', 860, 500, 170, C.yellow, 0.08, eob(seg(lt, jl, jl + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tk, 'pop'); cue(st + jl, 'boing', { gain: 0.5 }); }

  // S7 lower risk, but watch redness and growing pain
  { const st = cut(7), aq = wAt('أقل', 7) - st, ah = wAt('احمرارا', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'finger redness pulses under a watching eye',
      draw(lt, d, t) {
        bg();
        const red = eio(seg(lt, ah, ah + 1.2)) * (0.7 + 0.3 * Math.sin(t * 4));
        K.finger(460, 730, 1.1, { marks: 0.5, red, joint: 0.3 }, t);
        K.eye(830, 430, 0.75, { red: 0.1, look: -0.7 });
        K.pill('خطر أقل', 300, 300, 62, C.ink, C.cyan, lt > aq ? eob(seg(lt, aq, aq + 0.3)) : 0);
        K.tag('راقب الاحمرار · Watch redness', 700, 1080, 500, 700, 50, lt > ah ? eob(seg(lt, ah, ah + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + aq, 'pop'); cue(st + ah, 'alarm', { dur: 0.6, gain: 0.35 }); }

  // S8 old tetanus vaccine — tell the doctor?
  { const st = cut(8), lk = wAt('لقاح', 8) - st, tb = wAt('الطبيب', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 740], note: 'old calendar + syringe, tell-the-doctor pill',
      draw(lt, d, t) {
        bg();
        K.calendar(360, 620, 0.7, '10', 'YEARS');
        if (lt > lk) K.syringe(800, 580, 0.9 * eob(seg(lt, lk, lk + 0.3)), 0.3, { fill: 0.7 });
        K.pill('لقاح كزازي قديم؟', 360, 1080, 58, C.ink, C.white, lt > lk ? eob(seg(lt, lk, lk + 0.3)) : 0);
        K.pill('أخبر الطبيب', 800, 300, 62, C.ink, C.yellow, lt > tb ? eob(seg(lt, tb, tb + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + lk, 'pop'); cue(st + tb, 'pop', { gain: 0.7 }); }

  // S9 vaccination history decides the booster
  { const st = cut(9), tr = wAt('تاريخ', 9) - st, jr = wAt('لجرعة', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'calendar check, booster syringe with shield',
      draw(lt, d, t) {
        bg();
        K.calendar(360, 620, 0.7, '✓', 'VACCINE');
        K.shield(360, 330, 0.5, lt > tr ? eob(seg(lt, tr, tr + 0.3)) : 0);
        if (lt > jr) K.syringe(800, 600, 1.0 * eob(seg(lt, jr, jr + 0.3)), 0.3, { fill: 0.9 });
        K.tag('جرعة منشطة · Booster dose', 800, 300, 800, 520, 52, lt > jr ? eob(seg(lt, jr, jr + 0.3)) : 0);
        K.pill('تاريخ تطعيمك يقرر', 540, 1100, 60, C.ink, C.yellow, lt > tr ? eob(seg(lt, tr, tr + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tr, 'pop'); cue(st + jr, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // S10 recap: wash now, assess fast, never underestimate
  { const st = cut(10);
    const facts = [['غسل فوري', wAt('فوري', 10) - st], ['تقييم سريع', wAt('سريع', 10) - st], ['عضة لا تُستهان', wAt('تستهان', 10) - st]];
    add({ id: 'S10', at: st, cam: [540, 740], note: 'washed finger + clinic cross, three fact pills',
      draw(lt, d, t) {
        bg();
        K.finger(330, 450, 0.7, { marks: 0.6, red: 0.2, joint: 0.2 }, t);
        K.waterStream(330, 320, 0.7, 0.8, t);
        K.clinicCross(770, 430, 0.8, eob(seg(lt, 0.3, 0.6)));
        facts.forEach(([txt, at], i) => K.pill(txt, 540, 760 + i * 150, 64, i === 2 ? C.red : C.ink, i === 2 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 })); }

  // S11 emergency button: human mouth = serious infection
  { const st = cut(11), zr = wAt('زر', 11) - st, adw = wAt('عدوى', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 740], note: 'red button + bacteria mouth, serious-infection pill',
      draw(lt, d, t) {
        bg();
        const press = lt > zr ? eio(seg(lt, zr, zr + 0.25)) * (1 - seg(lt, zr + 0.6, zr + 1.0) * 0.5) : 0;
        K.redButton(340, 680, 1.0, { press });
        K.lips(800, 560, 0.9, { sore: 0, open: 0.7 });
        K.bacteriaRods(800, 560, 0.9, 5, eio(seg(lt, adw, adw + 0.6)), t);
        K.pill('فم بشري: عدوى جدية!', 540, 300, 60, C.red, C.white, lt > adw ? eob(seg(lt, adw, adw + 0.3)) : 0);
        if (lt > zr) K.burst(340, 620, 2.2, clamp(1 - (lt - zr) * 1.4));
      } });
    cue(st, 'whoosh'); cue(st + zr, 'slam', { gain: 0.6 }); cue(st + adw, 'alarm', { dur: 0.7, gain: 0.4 }); }

  // S12 brand end card
  { const st = cut(12), sub = wAt('اشتركوا', 12) - st, app = wAt('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card over finger + red button',
      draw(lt, d, t) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.finger(420, 520, 0.75, { marks: 0.5, red: 0.15, joint: 0.15 }, t);
        K.redButton(780, 560, 0.8, { press: 0.2 + 0.1 * Math.sin(t * 3) });
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
      } });
    cue(st, 'whoosh'); cue(st + sub, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
