// g582 lip balm — Inside Out. Cast: زقزوق (woman, F) · صيدلانية لمعة (object, F) · دكتور ميدبرو (man, M).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const doctor = (x, y, s, o = {}) => { K.man({ x, y, s, arm: o.arm || K.ARM.point, finger: o.finger ?? 0.2, eyes: o.eyes || 'n', mouth: o.mouth || 'smile', brow: o.brow || 0.3 }); K.stethoscope(x, y - 150 * s, s); };
  const zaq = (x, y, s, o = {}) => K.woman({ x, y, s, eyes: o.eyes || 'n', mouth: o.mouth || 'smile', brow: o.brow || 0, frown: !!o.frown, look: o.look || 0, arm: o.arm });

  // S0 hook: cracked lips close-up, balm search
  {
    const st = cut(0), crack = Wd('متشققة', 0) - st, cold = Wd('برد', 0) - st, search = Wd('مرطب', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'cracked lips close-up, snow, balm appears on مرطب',
      draw(lt) {
        K.room();
        K.lips(540, 640, 1.15, { dry: eio(seg(lt, crack, crack + 0.6)) });
        K.tag('الشفاه · LIPS', 540, 280, 540, 470, 58, eob(seg(lt, 0.2, 0.5)));
        K.snowflake(190, 420, 0.9, lt > cold ? 0.95 : 0.35); K.snowflake(890, 380, 0.7, lt > cold ? 0.9 : 0.3);
        if (lt > cold) K.pill('برد الليل', 540, 1010, 58, C.cyan, C.ink, eob(seg(lt, cold, cold + 0.3)));
        if (lt > search) K.lipBalm(540, lerp(1250, 1020, eob(seg(lt, search, search + 0.4))), 0.9, 0.15);
      } });
    cue(st + crack, 'pop', { gain: 0.6 }); cue(st + cold, 'pop', { gain: 0.7 }); cue(st + search, 'pop'); cue(st + search + 0.35, 'thud', { gain: 0.5 });
  }
  // S1 object intro: balm seals moisture (x-ray lips layers)
  {
    const st = cut(1), name = Wd('لمعة', 1) - st, seal = Wd('يحبس', 1) - st, moist = Wd('رطوبتها', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray lip layers, moisture drops sealed in',
      draw(lt, d, t) {
        K.xray(t);
        K.lips(540, 700, 1.2, { xray: true, shine: eio(seg(lt, seal, seal + 0.6)) });
        K.tag('طبقات الشفة · LIP LAYERS', 540, 270, 540, 520, 52, eob(seg(lt, 0.2, 0.5)));
        K.pill('صيدلانية لمعة', 540, 380, 52, C.pinkDark, C.white, lt > name ? eob(seg(lt, name, name + 0.3)) : 0);
        if (lt > moist) for (let i = 0; i < 4; i++) K.drop(360 + i * 120, 700 + Math.sin(lt * 3 + i * 2) * 16, 0.6, C.cyan, 0.9);
        K.pill('يحبس الرطوبة', 540, 1050, 62, C.yellow, C.ink, lt > seal ? eob(seg(lt, seal, seal + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + name, 'pop', { gain: 0.7 }); cue(st + seal, 'pop'); cue(st + moist, 'bubbles', { dur: 1.0, gain: 0.5 });
  }
  // S2 addicted? balm multiplies
  {
    const st = cut(2), more = Wd('أكثر', 2) - st, add_ = Wd('أدمنته', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'balm tubes multiply, addiction ؟',
      draw(lt) {
        K.room();
        zaq(810, 920, 0.95, { eyes: lt > add_ ? 'wide' : 'n', mouth: lt > add_ ? 'o' : 'flat', brow: lt > add_ ? 1 : 0.4, look: -1 });
        K.lipBalm(320, 700, 1.0, -0.12, 0.4);
        if (lt > more) { K.lipBalm(480, 730, 0.85, 0.2, 0.2); K.lipBalm(180, 750, 0.8, -0.3, 0.6); }
        K.pill('هل أدمنته؟', 350, 1010, 62, C.ink, C.yellow, lt > add_ ? eob(seg(lt, add_, add_ + 0.3)) : 0);
        if (lt > add_) bigText('؟', 810, 370, 170, C.yellow, 0.08, eob(seg(lt, add_, add_ + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + more, 'pop'); cue(st + add_, 'boing', { gain: 0.6 });
  }
  // S3 doctor: no addiction; fragrance irritates
  {
    const st = cut(3), no = Wd('إدمان', 3) - st, some = Wd('بعض', 3) - st, frag = Wd('المعطرة', 3) - st, dryW = Wd('الجفاف', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'addiction pill X, fragrance bottle irritates lips',
      draw(lt) {
        bg();
        doctor(280, 920, 0.97, { mouth: 'flat', brow: 0.5 });
        K.pill('إدمان', 720, 360, 70, C.ink, C.yellow, eob(seg(lt, 0.15, 0.45)));
        if (lt > no) { const p = seg(lt, no, no + 0.2); K.redX(720, 360, lerp(1.0, 0.48, eo(p)), clamp(p * 3)); }
        K.fragranceBottle(620, 680, 0.9);
        if (lt > some) K.pill('بعض المكونات', 740, 520, 54, C.ink, C.white, eob(seg(lt, some, some + 0.3)));
        K.lips(850, 690, 0.52, { dry: eio(seg(lt, frag, dryW + 0.4)) });
        K.pill('عطر يهيّج', 740, 920, 60, C.red, C.white, lt > frag ? eob(seg(lt, frag, frag + 0.3)) : 0);
        if (lt > dryW) K.pill('جفاف أكثر', 740, 1040, 56, C.ink, C.white, eob(seg(lt, dryW, dryW + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + no + 0.08, 'slam', { gain: 0.7 }); cue(st + some, 'pop', { gain: 0.7 }); cue(st + frag, 'pop'); cue(st + dryW, 'pop', { gain: 0.7 });
  }
  // S4 lick lips to moisturize?
  {
    const st = cut(4), lick = Wd('ألعق', 4) - st, fast = Wd('بسرعة', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'tongue licks lips, saliva shine fades fast',
      draw(lt) {
        bg();
        const sweep = eio(seg(lt, lick, lick + 0.9));
        K.lips(540, 680, 1.15, { shine: sweep * (1 - eio(seg(lt, fast, fast + 0.5))), dry: eio(seg(lt, fast, fast + 0.6)) * 0.7 });
        if (lt > lick && lt < lick + 1.1) { ctx.save(); ctx.globalAlpha = 0.9; const tx = lerp(320, 760, sweep); ctx.beginPath(); ctx.ellipse(tx, 700, 90, 44, 0, 0, Math.PI * 2); ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.pinkDark; ctx.stroke(); ctx.restore(); }
        K.pill('لعق الشفاه؟', 540, 1010, 62, C.ink, C.yellow, lt > lick ? eob(seg(lt, lick, lick + 0.3)) : 0);
        if (lt > fast) bigText('؟', 540, 330, 180, C.yellow, -0.08, eob(seg(lt, fast, fast + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + lick, 'slide', { dur: 0.9, gain: 0.6 }); cue(st + fast, 'boing', { gain: 0.5 });
  }
  // S5 saliva evaporates: drops rise and vanish, cracks return
  {
    const st = cut(5), evap = Wd('يتبخر', 5) - st, drier = Wd('أكثر', 5) - st, irrit = Wd('ويهيج', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'saliva drops evaporate upward, lips crack again',
      draw(lt) {
        bg();
        K.lips(540, 720, 1.12, { dry: eio(seg(lt, drier, drier + 0.7)), shine: 0.5 * (1 - eio(seg(lt, evap, evap + 0.8))) });
        if (lt > evap) for (let i = 0; i < 4; i++) { const ph = clamp((lt - evap - i * 0.16) / 1.1); if (ph > 0 && ph < 1) K.drop(380 + i * 105, lerp(640, 330, ph), 0.55, C.cyan, 1 - ph); }
        K.pill('اللعاب يتبخر · EVAPORATES', 540, 1020, 48, C.ink, C.white, lt > evap ? eob(seg(lt, evap, evap + 0.3)) : 0);
        if (lt > drier) K.pill('يجفف أكثر', 540, 1130, 58, C.red, C.white, eob(seg(lt, drier, drier + 0.3)));
        if (lt > irrit) K.pill('يهيّج الجلد الرقيق', 540, 320, 56, C.ink, C.yellow, eob(seg(lt, irrit, irrit + 0.3)));
        if (lt > irrit + 1.3) K.burst(540, 680, 2.2, clamp(1 - (lt - irrit - 1.3) * 1.3));
      } });
    cue(st, 'whoosh'); cue(st + evap, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + drier, 'pop'); cue(st + irrit, 'pop', { gain: 0.7 });
  }
  // S6 choose fragrance-free? two balms compared
  {
    const st = cut(6), pick = Wd('أختار', 6) - st, menth = Wd('منثول', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'plain balm vs perfumed balm choice',
      draw(lt) {
        K.room();
        zaq(540, 960, 0.9, { eyes: 'wide', mouth: 'o', brow: 0.8 });
        K.lipBalm(300, 560, 1.0, -0.1, 0.5); K.lipBalm(780, 560, 1.0, 0.1, 0.5);
        K.pill('بلا عطر', 300, 830, 58, C.leaf, C.white, lt > pick ? eob(seg(lt, pick, pick + 0.3)) : 0);
        K.pill('معطر', 780, 830, 58, C.red, C.white, lt > pick + 0.3 ? eob(seg(lt, pick + 0.3, pick + 0.6)) : 0);
        if (lt > menth) { K.pill('وبلا منثول', 540, 300, 60, C.ink, C.yellow, eob(seg(lt, menth, menth + 0.3))); K.checkMark(300, 400, 0.85, clamp((lt - menth) * 4)); }
      } });
    cue(st, 'whoosh'); cue(st + pick, 'pop'); cue(st + menth, 'pop');
  }
  // S7 petrolatum/simple wax, night + cold routine
  {
    const st = cut(7), vas = Wd('فازلين', 7) - st, wax = Wd('شمع', 7) - st, night = Wd('النوم', 7) - st, cold = Wd('للبرد', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'petrolatum jar, moon then snow routine',
      draw(lt) {
        bg();
        doctor(280, 920, 0.95, {});
        K.jarGlass(620, 640, 0.95, '#F6C453', 0.8, true);
        K.pill('فازلين · PETROLATUM', 620, 940, 46, C.ink, C.white, lt > vas ? eob(seg(lt, vas, vas + 0.3)) : 0);
        if (lt > wax) K.pill('أو شمع بسيط', 620, 1030, 54, C.ink, C.yellow, eob(seg(lt, wax, wax + 0.3)));
        if (lt > night) { bigText('☾', 860, 380, 150, C.yellow, 0, eob(seg(lt, night, night + 0.3))); K.pill('قبل النوم', 860, 520, 54, C.ink, C.yellow, eob(seg(lt, night, night + 0.3))); }
        if (lt > cold) { K.snowflake(860, 700, 0.85, 0.95); K.pill('قبل البرد', 860, 830, 54, C.cyan, C.ink, eob(seg(lt, cold, cold + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + vas, 'pop'); cue(st + wax, 'pop', { gain: 0.7 }); cue(st + night, 'pop', { gain: 0.8 }); cue(st + cold, 'pop', { gain: 0.8 });
  }
  // S8 bleeding crack weeks?
  {
    const st = cut(8), bleed = Wd('نازف', 8) - st, weeks = Wd('أسابيع', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'bleeding crack close-up, calendar weeks',
      draw(lt) {
        bg();
        K.lips(420, 660, 0.95, { dry: 1 });
        if (lt > bleed) K.drop(470, 720, 0.55, C.red, 0.95);
        K.pill('تشقق نازف', 420, 960, 60, C.red, C.white, lt > bleed ? eob(seg(lt, bleed, bleed + 0.3)) : 0);
        if (lt > weeks) { K.calendar(810, 620, 0.52, '3', 'WEEKS'); K.warning(810, 960, 0.8); }
      } });
    cue(st, 'whoosh'); cue(st + bleed, 'pop'); cue(st + weeks, 'alarm', { dur: 1.0, gain: 0.5 });
  }
  // S9 see dermatologist
  {
    const st = cut(9), see = Wd('راجعوا', 9) - st, doc = Wd('جلدية', 9) - st, infl = Wd('التهابا', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'clinic cross, inflammation vs deficiency pills',
      draw(lt) {
        bg();
        doctor(320, 910, 0.98, {});
        K.clinicCross(700, 420, 1.0, lt > see ? eob(seg(lt, see, see + 0.35)) : 0);
        K.pill('طبيب جلدية', 700, 640, 60, C.ink, C.white, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
        K.pill('التهاب', 620, 850, 58, C.red, C.white, lt > infl ? eob(seg(lt, infl, infl + 0.3)) : 0);
        K.pill('نقص غذائي', 830, 850, 58, C.ink, C.yellow, lt > infl + 0.35 ? eob(seg(lt, infl + 0.35, infl + 0.65)) : 0);
        if (lt > infl + 1.4) K.checkMark(700, 1020, 0.85, clamp((lt - infl - 1.4) * 4));
      } });
    cue(st, 'whoosh'); cue(st + see, 'pop'); cue(st + doc, 'pop', { gain: 0.7 }); cue(st + infl, 'pop', { gain: 0.8 });
  }
  // S10 summary: shiny smooth lips
  {
    const st = cut(10), simple = Wd('بسيطة', 10) - st, smooth = Wd('تشقق', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'lips heal smooth, both pleased',
      draw(lt) {
        K.room();
        zaq(810, 920, 0.95, { mouth: 'grin' });
        K.lips(400, 660, 1.0, { dry: 1 - eio(seg(lt, simple, smooth + 0.4)), shine: eio(seg(lt, smooth, smooth + 0.5)) });
        K.lipBalm(400, 950, 0.85, 0.1, 0.7);
        K.pill('حماية بسيطة', 400, 300, 60, C.leaf, C.white, lt > simple ? eob(seg(lt, simple, simple + 0.3)) : 0);
        if (lt > smooth) K.burst(400, 600, 2.6, clamp(1 - (lt - smooth) * 1.3));
      } });
    cue(st, 'whoosh'); cue(st + simple, 'pop'); cue(st + smooth, 'sparkle', { dur: 0.9, gain: 0.6 });
  }
  // S11 fact pills
  {
    const st = cut(11);
    const facts = [['مرطب بسيط', Wd('مرطب', 11) - st], ['لا لعق', Wd('لعق', 11) - st], ['لا عطر', Wd('عطر', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'fact pills build under balm',
      draw(lt) {
        bg();
        K.lipBalm(540, 430, 1.05, 0, 0.6);
        K.pill('مرطب الشفاه · LIP BALM', 540, 660, 48, C.pinkDark, C.white, eob(seg(lt, 0.15, 0.45)));
        facts.forEach(([txt, at], i) => K.pill(txt, 540, 800 + i * 135, 62, i === 0 ? C.leaf : C.ink, i === 0 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }
  // S12 end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card with balm',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.lipBalm(540, 480, 1.15, 0, 0.7);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        if (lt > app + 1.2) K.burst(540, 480, 2.6, clamp(1 - (lt - app - 1.2) * 1.2));
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }
  return { shots: S, cues: CUES };
}
