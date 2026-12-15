// g576 white tongue — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: زقزوق (female voice, hero on screen) · دكتور ميدبرو (male voice, explains over x-ray).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: mirror, white tongue appears
  { const st = cut(0), mir = Wd('المرآة', 0) - st, wh = Wd('أبيض', 0) - st, odd = Wd('غريبا', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 700], note: 'mirror face, coating lands on أبيض, shock on غريبا', draw(lt) {
      K.room(); K.mirrorFrame(540, 640, 660, 800);
      const coat = eio(seg(lt, wh, wh + 0.7));
      K.faceTongue(540, 660, 1.02, { coat, shock: lt > odd });
      if (lt > mir) K.pill('صباحا', 540, 255, 56, C.ink, C.yellow, eob(seg(lt, mir, mir + 0.3)));
      if (lt > odd) { bigText('؟', 880, 420, 180, C.yellow, 0.12, eob(seg(lt, odd, odd + 0.25))); K.shockLines(540, 480, 260, clamp((lt - odd) * 5)); }
    } });
    cue(st, 'whoosh'); cue(st + wh, 'pop'); cue(st + odd, 'boing', { gain: 0.5 }); }

  // S1 doctor: x-ray tongue, coating + bacteria labels
  { const st = cut(1), doc = Wd('ميدبرو', 1) - st, wh = Wd('بيضاء', 1) - st, bac = Wd('وبكتيريا', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray tongue, coating label on بيضاء, bacteria on وبكتيريا', draw(lt, d, t) {
      K.xray(t);
      K.tongueBig(540, 760, 1.05, { coat: 0.55 + 0.45 * eio(seg(lt, wh, wh + 0.6)) });
      K.bacteriaField(540, 640, 200, 130, 14, t, eio(seg(lt, bac, bac + 0.5)));
      K.pill('دكتور ميدبرو', 540, 270, 60, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
      K.tag('طبقة بيضاء · COATING', 540, 1085, 540, 700, 52, lt > wh ? eob(seg(lt, wh, wh + 0.3)) : 0);
      K.tag('بكتيريا · BACTERIA', 300, 420, 430, 620, 48, lt > bac ? eob(seg(lt, bac, bac + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + doc, 'pop'); cue(st + wh, 'pop', { gain: 0.7 }); cue(st + bac, 'bubbles', { dur: 1.0, gain: 0.6 }); }

  // S2 question: dangerous disease hiding?
  { const st = cut(2), dis = Wd('مرض', 2) - st, dan = Wd('خطير', 2) - st, hid = Wd('يختبئ', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'worried hero, warning on خطير, hidden germs on يختبئ', draw(lt, d, t) {
      K.room();
      K.man({ x: 350, y: 870, s: 1.02, eyes: lt > dan ? 'wide' : 'n', brow: lt > dan ? 1 : 0.3, mouth: lt > dan ? 'o' : 'flat', frown: lt > dis, look: 1, arm: K.ARM.mouth });
      K.tongueBig(790, 720, 0.72, { coat: 0.9 });
      K.bacteriaField(790, 640, 120, 80, 8, t, eio(seg(lt, hid, hid + 0.5)) * 0.9);
      if (lt > dan) { K.warning(790, 330, eob(seg(lt, dan, dan + 0.3)) * 0.95); bigText('؟', 350, 360, 170, C.yellow, -0.1, eob(seg(lt, dan, dan + 0.25))); }
      K.pill('مرض خطير؟', 540, 1130, 62, C.red, C.white, lt > dis ? eob(seg(lt, dis, dis + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + dis, 'pop'); cue(st + dan, 'alarm', { dur: 0.7, gain: 0.5 }); cue(st + hid, 'pop', { gain: 0.6 }); }

  // S3 mechanism: saliva drops at night, coating builds
  { const st = cut(3), slp = Wd('النوم', 3) - st, acc = Wd('فتتراكم', 3) - st, bac = Wd('والبكتيريا', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'night: saliva fades on النوم, coating+bacteria build on فتتراكم', draw(lt, d, t) {
      ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.moonCrescent(855, 330, 0.95, C.navy);
      if (lt > slp) bigText('Z z', 700, 300, 90, C.cyan, 0.1, eob(seg(lt, slp, slp + 0.3)));
      const build = eio(seg(lt, acc, bac + 0.5));
      K.tongueBig(500, 790, 1.0, { coat: 0.15 + 0.85 * build });
      K.salivaDrops(300, 430, 5, t, 1 - eio(seg(lt, slp, acc)));
      K.bacteriaField(500, 660, 190, 120, 16, t, build);
      K.tag('لعاب أقل · SALIVA', 295, 300, 330, 520, 48, eob(seg(lt, 0.25, 0.55)));
      K.tag('خلايا ميتة · DEAD CELLS', 540, 1100, 520, 760, 48, lt > acc ? eob(seg(lt, acc, acc + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + slp, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + acc, 'bubbles', { dur: 1.4, gain: 0.6 }); cue(st + bac, 'pop'); }

  // S4 question: brush my tongue gently?
  { const st = cut(4), br = Wd('أفرش', 4) - st, gen = Wd('بلطف', 4) - st, th = Wd('أسناني', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 740], note: 'brush approaches tongue on أفرش, gentle pill on بلطف', draw(lt) {
      bg();
      K.tongueBig(480, 780, 0.98, { coat: 0.85 });
      const ap = eio(seg(lt, br, br + 0.6)), scrub = lt > gen ? Math.sin((lt - gen) * 9) * 22 : 0;
      K.toothbrush(lerp(900, 640, ap) + scrub, 620, 0.95, -0.5);
      K.pill('بلطف', 540, 300, 66, C.ink, C.yellow, lt > gen ? eob(seg(lt, gen, gen + 0.3)) : 0);
      K.tag('لسان · TONGUE', 300, 420, 420, 680, 50, eob(seg(lt, 0.25, 0.55)));
      if (lt > th) bigText('؟', 860, 1020, 150, C.yellow, 0.1, eob(seg(lt, th, th + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + br, 'slide', { dur: 0.7 }); cue(st + gen, 'pop'); cue(st + th, 'boing', { gain: 0.5 }); }

  // S5 doctor: soft brush or scraper, no violence
  { const st = cut(5), soft = Wd('ناعمة', 5) - st, scr = Wd('كاشطة', 5) - st, vio = Wd('عنف', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'brush cleans on ناعمة, scraper on كاشطة, red X on عنف', draw(lt) {
      bg();
      const clean = eio(seg(lt, soft, scr + 0.6));
      K.tongueBig(480, 790, 0.98, { coat: 0.85 * (1 - clean * 0.85), clean });
      if (lt < scr) K.toothbrush(650 + Math.sin(lt * 8) * 26, 600, 0.95, -0.5);
      else K.scraper(540, 560 + Math.sin(lt * 5) * 10, 0.95, 0);
      K.tag('فرشاة ناعمة · SOFT BRUSH', 540, 300, 620, 560, 48, lt > soft ? eob(seg(lt, soft, soft + 0.3)) : 0);
      K.pill('كاشطة لسان', 300, 1085, 56, C.ink, C.white, lt > scr ? eob(seg(lt, scr, scr + 0.3)) : 0);
      if (lt > vio) { K.pill('عنف', 800, 1085, 60, C.ink, C.yellow, eob(seg(lt, vio, vio + 0.25))); K.redX(800, 1085, lerp(1.2, 0.42, eo(seg(lt, vio + 0.15, vio + 0.35))), clamp((lt - vio) * 4)); }
    } });
    cue(st, 'whoosh'); cue(st + soft, 'slide', { dur: 0.8, gain: 0.5 }); cue(st + scr, 'pop'); cue(st + vio + 0.15, 'slam', { gain: 0.7 }); }

  // S6 question: drink water after waking?
  { const st = cut(6), wat = Wd('ماء', 6) - st, wak = Wd('الاستيقاظ', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'hero holds water glass on ماء, morning pill on الاستيقاظ', draw(lt) {
      K.room();
      const fill = eio(seg(lt, wat, wat + 0.8));
      K.man({ x: 470, y: 870, s: 1.05, eyes: 'n', brow: 0.4, mouth: lt > wat ? 'smile' : 'flat', arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, wat - 0.2, wat + 0.4))), holding: (x, y) => K.waterGlass(x, y - 30, 0.62, fill) });
      K.tongueBig(845, 760, 0.55, { coat: 0.55 });
      K.pill('بعد الاستيقاظ', 540, 300, 60, C.ink, C.yellow, lt > wak ? eob(seg(lt, wak, wak + 0.3)) : 0);
      if (lt > wat) K.burst(760, 430, 1.8, clamp(1 - (lt - wat) * 1.5));
    } });
    cue(st, 'whoosh'); cue(st + wat, 'plop'); cue(st + wak, 'pop'); }

  // S7 doctor: water rinses the night away
  { const st = cut(7), moi = Wd('يرطب', 7) - st, wash = Wd('ويغسل', 7) - st, night = Wd('الليل', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.18, note: 'water washes coating off on ويغسل', draw(lt, d, t) {
      K.xray(t);
      const rinse = eio(seg(lt, wash, night + 0.4));
      K.tongueBig(540, 800, 1.02, { coat: 0.8 * (1 - rinse), clean: rinse });
      K.salivaDrops(540, 380, 7, t, eio(seg(lt, moi, moi + 0.4)));
      K.bacteriaField(540, 670, 180, 110, 12, t, 1 - rinse);
      K.waterGlass(855, 420, 0.72, 1 - rinse * 0.4);
      K.tag('ماء · WATER', 300, 320, 470, 620, 54, lt > moi ? eob(seg(lt, moi, moi + 0.3)) : 0);
      K.pill('بقايا الليل تزول', 540, 1110, 58, C.ink, C.yellow, lt > night ? eob(seg(lt, night, night + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + moi, 'plop'); cue(st + wash, 'bubbles', { dur: 1.2 }); cue(st + night, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // S8 question: painful white patches for weeks?
  { const st = cut(8), pat = Wd('بقع', 8) - st, pain = Wd('مؤلمة', 8) - st, wks = Wd('أسابيع', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'red patches grow on بقع, calendar on أسابيع', draw(lt) {
      bg();
      K.tongueBig(610, 800, 0.95, { coat: 0.25, spots: eio(seg(lt, pat, pain + 0.4)) });
      if (lt > wks - 0.6) K.calendar(265, 600, 0.52, '؟', 'WEEKS', -0.06);
      K.warning(265, 300, lt > pain ? eob(seg(lt, pain, pain + 0.3)) * 0.9 : 0);
      K.tag('بقع بيضاء · PATCHES', 610, 310, 610, 680, 50, lt > pat ? eob(seg(lt, pat, pat + 0.3)) : 0);
      K.pill('مؤلمة أسابيع؟', 540, 1130, 60, C.red, C.white, lt > pain ? eob(seg(lt, pain, pain + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + pat, 'pop'); cue(st + pain, 'alarm', { dur: 0.7, gain: 0.5 }); cue(st + wks, 'tock', { gain: 0.7 }); }

  // S9 doctor: fungi possible, see a doctor
  { const st = cut(9), fun = Wd('فطريات', 9) - st, need = Wd('وتحتاج', 9) - st, doc = Wd('طبيب', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'fungi dots on فطريات, clinic cross on طبيب', draw(lt, d, t) {
      bg();
      K.tongueBig(540, 810, 0.98, { coat: 0.3, spots: 0.9 });
      K.bacteriaField(540, 680, 170, 110, 13, t, eio(seg(lt, fun, fun + 0.5)));
      K.clinicCross(265, 330, 0.95, lt > doc ? eob(seg(lt, doc, doc + 0.35)) : 0);
      K.tag('فطريات · FUNGI', 700, 330, 600, 660, 54, lt > fun ? eob(seg(lt, fun, fun + 0.3)) : 0);
      K.pill('أو غيرها', 800, 500, 56, C.ink, C.white, lt > need ? eob(seg(lt, need, need + 0.3)) : 0);
      K.pill('فحص طبيب', 540, 1120, 64, C.red, C.white, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + fun, 'pop'); cue(st + doc, 'pop'); cue(st + doc + 0.2, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S10 summary: night layer vs fixed patches
  { const st = cut(10), gone = Wd('تزول', 10) - st, fix = Wd('ثابتة', 10) - st, chk = Wd('تفحص', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'split: clean tongue left, spotted right', draw(lt) {
      bg();
      ctx.fillStyle = C.ink; ctx.globalAlpha = 0.15; ctx.fillRect(534, 220, 12, 900); ctx.globalAlpha = 1;
      K.tongueBig(285, 760, 0.62, { coat: 0.8 * (1 - eio(seg(lt, gone, fix))), clean: eio(seg(lt, gone, fix)) });
      K.tongueBig(795, 760, 0.62, { coat: 0.25, spots: eio(seg(lt, fix, chk)) });
      K.pill('تزول بالنظافة', 285, 320, 54, C.ink, C.yellow, lt > gone ? eob(seg(lt, gone, gone + 0.3)) : 0);
      K.pill('بقع ثابتة', 795, 320, 54, C.red, C.white, lt > fix ? eob(seg(lt, fix, fix + 0.3)) : 0);
      K.pill('تفحص', 795, 1085, 62, C.red, C.white, lt > chk ? eob(seg(lt, chk, chk + 0.3)) : 0);
      K.pill('طبقة ليل', 285, 1085, 56, C.ink, C.white, eob(seg(lt, 0.25, 0.55)));
    } });
    cue(st, 'whoosh'); cue(st + gone, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + fix, 'pop'); cue(st + chk, 'pop'); }

  // S11 recap: sleeping saliva, waking bacteria + fact pills
  { const st = cut(11), slp = Wd('نائم', 11) - st, wak = Wd('مستيقظة', 11) - st;
    const facts = [['لعاب أقل', slp], ['خلايا وبكتيريا', slp + 0.55], ['فرشاة ناعمة', wak], ['بقع مؤلمة تفحص', wak + 0.55]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'recap pills build on نائم/مستيقظة', draw(lt, d, t) {
      ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
      K.moonCrescent(180, 300, 0.8, C.navy);
      K.tongueBig(540, 460, 0.6, { coat: 0.7, clean: 0.3 });
      K.pill('رحلة اليوم', 540, 250, 60, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      K.bacteriaField(540, 390, 130, 80, 10, t, eio(seg(lt, wak, wak + 0.4)));
      facts.forEach(([txt, at], i) => K.pill(txt, 540, 720 + i * 118, i === 3 ? 58 : 56, i === 3 ? C.red : C.ink, i === 3 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
    } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 })); }

  // S12 brand end
  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('بالبايو', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end: subscribe + Med Pro app', draw(lt, d, t) {
      K.xray(t);
      K.tongueBig(540, 520, 0.62, { coat: 0.15, clean: 0.7 });
      K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      if (lt > app + 1.4) K.burst(540, 950, 2.2, clamp(1 - (lt - app - 1.4) * 1.1));
      if (lt > bio + 1.5) K.burst(540, 950, 2.0, clamp(1 - (lt - bio - 1.5) * 1.2));
      if (lt > sub) bigText('اشتركوا بالقناة', 540, 860, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
      if (lt > app) { bigText('تطبيق ميد برو', 540, 1010, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1150, 60, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + bio, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
