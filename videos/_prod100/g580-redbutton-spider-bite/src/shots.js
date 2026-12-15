// g580 spider bite — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: زقزوق (female voice) · دكتور ميدبرو (male voice). Red button = emergency decision.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, rr, ell, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: spider in the shoe, foot jumps
  { const st = cut(0), sp = Wd('عنكبوت', 0) - st, shoe = Wd('حذاء', 0) - st, foot = Wd('قدمه', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 720], note: 'spider emerges from shoe on حذاء, foot lifts on قدمه', draw(lt, d, t) {
      K.room();
      K.shoeSide(430, 880, 1.05, 0);
      const out = eio(seg(lt, shoe, foot));
      K.spider(lerp(300, 470, out), lerp(800, 700, out) + Math.sin(t * 8) * 6 * out, lerp(0.35, 0.85, out), { phase: t });
      const lift = eio(seg(lt, foot, foot + 0.4));
      K.footLeg(820, lerp(860, 700, lift), 0.8, { red: lift * 0.7, swell: lift * 0.4 });
      K.man({ x: 250, y: 620, s: 0.78, eyes: lt > foot ? 'wide' : 'n', brow: lt > foot ? 1 : 0.3, mouth: lt > foot ? 'o' : 'flat' });
      K.tag('عنكبوت · SPIDER', 470, 300, 470, 640, 52, lt > sp ? eob(seg(lt, sp, sp + 0.3)) : 0);
      if (lt > foot) { bigText('!', 250, 300, 150, C.yellow, 0.1, eob(seg(lt, foot, foot + 0.25))); K.shockLines(250, 430, 180, clamp((lt - foot) * 5)); }
    } });
    cue(st, 'whoosh'); cue(st + sp, 'pop', { gain: 0.6 }); cue(st + shoe, 'pop'); cue(st + foot, 'boing', { gain: 0.6 }); }

  // S1 doctor: most bites are simple itch and redness
  { const st = cut(1), doc = Wd('ميدبرو', 1) - st, bites = Wd('لدغات', 1) - st, itch = Wd('حكة', 1) - st, simple = Wd('بسيط', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray foot, mild redness on حكة', draw(lt, d, t) {
      K.xray(t);
      K.footLeg(540, 760, 1.15, { red: 0.3 + 0.4 * eio(seg(lt, itch, itch + 0.6)), swell: 0.25 * eio(seg(lt, itch, simple)) });
      K.spider(250, 380, 0.55, { phase: t * 0.5 });
      K.pill('دكتور ميدبرو', 540, 270, 60, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
      K.tag('لدغة · BITE', 700, 430, 610, 820, 54, lt > bites ? eob(seg(lt, bites, bites + 0.3)) : 0);
      K.pill('حكة واحمرار بسيط', 540, 1120, 58, C.ink, C.yellow, lt > simple ? eob(seg(lt, simple, simple + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + doc, 'pop'); cue(st + bites, 'pop', { gain: 0.7 }); cue(st + itch, 'pop', { gain: 0.6 }); }

  // S2 question: red swollen foot, press the red button?
  { const st = cut(2), red = Wd('تحمر', 2) - st, swell = Wd('وتتورم', 2) - st, btn = Wd('الزر', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'foot reddens/swells, red button pulses on الزر', draw(lt, d, t) {
      K.room();
      K.footLeg(350, 780, 1.0, { red: eio(seg(lt, red, swell)), swell: eio(seg(lt, swell, swell + 0.6)) });
      const press = lt > btn ? 0.5 + 0.5 * Math.sin((lt - btn) * 6) : 0;
      K.redButtonDev(800, 780, 1.05, { press: press * 0.5 });
      if (lt > btn) K.burst(800, 660, 2.0, clamp(1 - (lt - btn) * 1.2));
      K.man({ x: 350, y: 430, s: 0.62, eyes: 'wide', brow: 1, mouth: 'o', look: 1 });
      K.pill('أضغط الزر الأحمر؟', 540, 270, 60, C.red, C.white, lt > btn ? eob(seg(lt, btn, btn + 0.3)) : 0);
      K.tag('احمرار وتورم · SWELLING', 350, 1100, 420, 850, 46, lt > swell ? eob(seg(lt, swell, swell + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + red, 'pop'); cue(st + swell, 'pop', { gain: 0.6 }); cue(st + btn, 'alarm', { dur: 0.7, gain: 0.5 }); }

  // S3 doctor: wash, cold pack, raise the foot
  { const st = cut(3), wash = Wd('اغسل', 3) - st, cold = Wd('كمادة', 3) - st, raise = Wd('وارفع', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'wash on اغسل, cold pack on كمادة, foot rises on وارفع', draw(lt, d, t) {
      bg();
      const up = eio(seg(lt, raise, raise + 0.7));
      K.faucetBubbles(280, 520, 0.95, t);
      K.footLeg(640, lerp(860, 720, up), 0.95, { red: 0.75 * (1 - eio(seg(lt, cold, raise)) * 0.4), swell: 0.5 * (1 - up * 0.5) });
      if (lt > cold) K.coldPack(700, lerp(620, 540, up), 0.85, -0.15);
      if (lt > raise) K.arrow(880, 760, 200, -Math.PI / 2, clamp((lt - raise) * 3));
      K.pill('ماء وصابون', 280, 270, 58, C.ink, C.yellow, lt > wash ? eob(seg(lt, wash, wash + 0.3)) : 0);
      K.tag('كمادة باردة · COLD PACK', 700, 300, 700, 540, 46, lt > cold ? eob(seg(lt, cold, cold + 0.3)) : 0);
      K.pill('ارفع قدمك', 640, 1120, 60, C.leaf, C.white, lt > raise ? eob(seg(lt, raise, raise + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + wash, 'bubbles', { dur: 1.2 }); cue(st + cold, 'pop'); cue(st + raise, 'slide', { dur: 0.7, gain: 0.5 }); }

  // S4 question: squeeze the bite to remove venom?
  { const st = cut(4), sq = Wd('أعصر', 4) - st, ven = Wd('السم', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'hands squeeze toward bite on أعصر', draw(lt) {
      bg();
      K.footLeg(540, 800, 1.05, { red: 0.8, swell: 0.5 });
      const pr = eio(seg(lt, sq, ven));
      K.squeezeHands(610, 880, 0.95, pr * (0.7 + 0.3 * Math.sin(lt * 7)));
      K.pill('أعصر اللدغة؟', 540, 300, 62, C.ink, C.yellow, lt > sq ? eob(seg(lt, sq, sq + 0.3)) : 0);
      if (lt > ven) { bigText('؟', 540, 1100, 150, C.yellow, -0.06, eob(seg(lt, ven, ven + 0.25))); K.tag('سم · VENOM', 820, 430, 640, 840, 50, eob(seg(lt, ven, ven + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + sq, 'pop'); cue(st + ven, 'boing', { gain: 0.5 }); }

  // S5 doctor: NO — squeezing wounds skin, worsens inflammation
  { const st = cut(5), no = Wd('لا', 5) - st, wound = Wd('يجرح', 5) - st, infl = Wd('الالتهاب', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'big NO slam, inflammation grows on الالتهاب', draw(lt) {
      bg();
      const shake = lt > no ? Math.sin(lt * 80) * 12 * Math.max(0, 1 - (lt - no) * 3) : 0;
      ctx.save(); ctx.translate(shake, 0);
      K.footLeg(540, 820, 1.05, { red: 0.6 + 0.4 * eio(seg(lt, infl, infl + 0.6)), swell: 0.4 + 0.6 * eio(seg(lt, wound, infl)), spots: eio(seg(lt, wound, infl)) * 0.7 });
      K.squeezeHands(610, 900, 0.9, 0.85);
      ctx.restore();
      if (lt > no) { bigText('لا!', 540, 320, 190, C.red, -0.05, eob(seg(lt, no, no + 0.25))); K.redX(610, 900, lerp(1.3, 0.55, eo(seg(lt, no + 0.1, no + 0.3))), clamp((lt - no) * 4)); }
      K.pill('يزيد الالتهاب', 540, 1120, 62, C.red, C.white, lt > infl ? eob(seg(lt, infl, infl + 0.3)) : 0);
      K.tag('جلد مجروح · SKIN', 300, 500, 560, 820, 48, lt > wound ? eob(seg(lt, wound, wound + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + no, 'slam'); cue(st + wound, 'pop', { gain: 0.6 }); cue(st + infl, 'alarm', { dur: 0.7, gain: 0.5 }); }

  // S6 question: severe pain, growing ulcer, fever?
  { const st = cut(6), pain = Wd('شديد', 6) - st, ulcer = Wd('قرحة', 6) - st, fever = Wd('حمى', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'danger signs build: pain, ulcer, fever', draw(lt, d, t) {
      bg();
      K.footLeg(400, 800, 1.0, { red: 0.9, swell: 0.7, spots: eio(seg(lt, ulcer, ulcer + 0.6)) });
      K.thermometer(820, 620, 1.0, { hot: 0.3 + 0.65 * eio(seg(lt, fever, fever + 0.6)) });
      K.warning(820, 300, lt > pain ? eob(seg(lt, pain, pain + 0.3)) : 0);
      K.pill('ألم شديد', 400, 300, 58, C.red, C.white, lt > pain ? eob(seg(lt, pain, pain + 0.3)) : 0);
      K.tag('قرحة تكبر · ULCER', 400, 1100, 470, 850, 48, lt > ulcer ? eob(seg(lt, ulcer, ulcer + 0.3)) : 0);
      K.pill('حمى', 820, 1020, 60, C.red, C.white, lt > fever ? eob(seg(lt, fever, fever + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + pain, 'alarm', { dur: 0.7, gain: 0.5 }); cue(st + ulcer, 'pop'); cue(st + fever, 'pop', { gain: 0.7 }); }

  // S7 doctor: emergency now — button pressed, clinic
  { const st = cut(7), em = Wd('طوارئ', 7) - st, evalW = Wd('تقييما', 7) - st, treat = Wd('وعلاجا', 7) - st, spec = Wd('خاصا', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'red button pressed on طوارئ, clinic cross', draw(lt, d, t) {
      bg();
      const pr = eio(seg(lt, em, em + 0.35));
      K.redButtonDev(360, 760, 1.2, { press: pr });
      if (lt > em) K.burst(360, 640, 2.6, clamp(1 - (lt - em) * 1.1));
      K.clinicCross(780, 620, 1.25, lt > evalW ? eob(seg(lt, evalW, evalW + 0.35)) : 0);
      K.pill('طوارئ فورا', 540, 280, 68, C.red, C.white, lt > em ? eob(seg(lt, em, em + 0.3)) : 0);
      K.pill('تقييم طبي', 780, 900, 58, C.ink, C.yellow, lt > evalW ? eob(seg(lt, evalW, evalW + 0.3)) : 0);
      K.pill('علاج خاص', 360, 1030, 58, C.ink, C.white, lt > treat ? eob(seg(lt, treat, treat + 0.3)) : 0);
      if (lt > spec) K.burst(780, 620, 2.4, clamp(1 - (lt - spec) * 1.2));
    } });
    cue(st, 'whoosh'); cue(st + em, 'slam'); cue(st + em, 'alarm', { dur: 0.9, gain: 0.5 }); cue(st + evalW, 'pop'); cue(st + treat, 'pop', { gain: 0.6 }); }

  // S8 question: shake shoes and clothes before wearing?
  { const st = cut(8), shake = Wd('أهز', 8) - st, wear = Wd('لبسها', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'shoe shakes, spider drops out', draw(lt, d, t) {
      K.room();
      const sh = eio(seg(lt, shake, shake + 0.5));
      const rot = Math.sin((lt - shake) * 11) * 0.16 * sh * clamp(1.3 - (lt - shake) * 0.25);
      K.shoeSide(540, 700, 1.15, rot);
      K.shakeArcs(540, 700, 1.15, t, sh);
      const drop = eio(seg(lt, wear - 0.5, wear + 0.3));
      if (drop > 0) K.spider(lerp(380, 330, drop), lerp(650, 1020, drop), 0.6, { phase: t * 2 });
      K.pill('أهز الحذاء؟', 540, 300, 62, C.ink, C.yellow, lt > shake ? eob(seg(lt, shake, shake + 0.3)) : 0);
      K.tag('قبل اللبس · BEFORE WEARING', 540, 1100, 540, 780, 46, lt > wear ? eob(seg(lt, wear, wear + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + shake, 'slide', { dur: 0.9, gain: 0.5 }); cue(st + wear, 'pop'); }

  // S9 doctor: smart habit after long storage
  { const st = cut(9), smart = Wd('ذكية', 9) - st, store = Wd('التخزين', 9) - st, lng = Wd('الطويل', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'storage box, shoe shakes clean, check', draw(lt, d, t) {
      bg();
      ctx.save(); ctx.translate(540, 900); rr(-330, -120, 660, 240, 24); ctx.fillStyle = C.pot; ctx.fill(); rr(-330, -120, 660, 55, 24); ctx.fillStyle = C.ink; ctx.globalAlpha = 0.2; ctx.fill(); ctx.globalAlpha = 1; ctx.restore();
      K.shoeSide(540, 620 + Math.sin(t * 6) * 8 * eio(seg(lt, smart, smart + 0.5)), 1.0, Math.sin(t * 6) * 0.05);
      K.calendar(250, 380, 0.5, '✓', 'HABIT', -0.05);
      K.pill('عادة ذكية', 540, 270, 64, C.leaf, C.white, lt > smart ? eob(seg(lt, smart, smart + 0.3)) : 0);
      K.tag('بعد التخزين · STORAGE', 780, 380, 700, 800, 46, lt > store ? eob(seg(lt, store, store + 0.3)) : 0);
      K.pill('هز قبل اللبس', 540, 1120, 58, C.ink, C.yellow, lt > store ? eob(seg(lt, store + 0.2, store + 0.5)) : 0);
      if (lt > lng) K.burst(540, 620, 2.2, clamp(1 - (lt - lng) * 1.1));
    } });
    cue(st, 'whoosh'); cue(st + smart, 'pop'); cue(st + store, 'pop', { gain: 0.7 }); cue(st + store + 0.2, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S10 summary: wash, cold, watch — emergency at danger
  { const st = cut(10), wash = Wd('غسل', 10) - st, watch = Wd('ومراقبة', 10) - st, danger = Wd('الخطر', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'three care icons + emergency pill', draw(lt, d, t) {
      bg();
      K.faucetBubbles(240, 560, 0.8, t); K.coldPack(540, 560, 0.8, -0.1); K.footLeg(840, 620, 0.7, { red: 0.5, swell: 0.3 });
      K.pill('غسل', 240, 820, 56, C.ink, C.white, lt > wash ? eob(seg(lt, wash, wash + 0.3)) : 0);
      K.pill('برودة', 540, 820, 56, C.ink, C.white, lt > wash + 0.4 ? eob(seg(lt, wash + 0.4, wash + 0.7)) : 0);
      K.pill('مراقبة', 840, 820, 56, C.ink, C.yellow, lt > watch ? eob(seg(lt, watch, watch + 0.3)) : 0);
      K.redButtonDev(540, 1020, 0.75, { press: lt > danger ? 0.6 : 0 });
      K.pill('طوارئ عند الخطر', 540, 270, 62, C.red, C.white, lt > danger ? eob(seg(lt, danger, danger + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + wash, 'bubbles', { dur: 0.9, gain: 0.5 }); cue(st + watch, 'pop'); cue(st + danger, 'alarm', { dur: 0.7, gain: 0.5 }); }

  // S11 recap: no squeezing, watch and ask for help
  { const st = cut(11), noSq = Wd('عصر', 11) - st, help = Wd('مساعدة', 11) - st;
    const facts = [['أغلبها بسيطة', 0.3], ['غسل وكمادة', noSq - 0.4], ['لا عصر أبدا', noSq], ['راقب واطلب مساعدة', help]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'button + recap pills, squeeze crossed', draw(lt, d, t) {
      bg();
      K.redButtonDev(540, 430, 0.85, { press: 0.25 + 0.15 * Math.sin(t * 4) });
      facts.forEach(([txt, at], i) => {
        K.pill(txt, 540, 650 + i * 112, i === 2 ? 60 : 54, i === 2 ? C.red : C.ink, i === 2 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        if (i === 2 && lt > at + 0.2) K.redX(540, 650 + i * 112, lerp(1.1, 0.4, eo(seg(lt, at + 0.2, at + 0.4))), clamp((lt - at) * 3));
      });
    } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 })); cue(st + noSq + 0.2, 'slam', { gain: 0.6 }); }

  // S12 brand end
  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('بالبايو', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end: subscribe + Med Pro app', draw(lt, d, t) {
      K.xray(t);
      K.spider(540, 500, 0.8, { phase: t * 0.6 });
      K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      if (lt > app + 1.4) K.burst(540, 950, 2.2, clamp(1 - (lt - app - 1.4) * 1.1));
      if (lt > bio + 1.5) K.burst(540, 950, 2.0, clamp(1 - (lt - bio - 1.5) * 1.2));
      if (lt > sub) bigText('اشتركوا بالقناة', 540, 870, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
      if (lt > app) { bigText('تطبيق ميد برو', 540, 1020, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1160, 60, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + bio, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
