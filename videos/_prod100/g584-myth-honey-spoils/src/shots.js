// g584 honey myth — Inside Out. Cast: زقزوق (F) · محققة الأساطير (object, F) · دكتور ميدبرو (M).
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

  // S0 hook: ancient honey jar glows eternal
  {
    const st = cut(0), old = Wd('قديمة', 0) - st, eternal = Wd('أبدية', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'ancient jar glows, eternity pill',
      draw(lt) {
        K.room();
        K.honeyJar(540, lerp(-300, 680, eob(seg(lt, 0, 0.5))), 1.1, { glow: eio(seg(lt, eternal, eternal + 0.6)) });
        K.tag('عسل · HONEY', 540, 250, 540, 430, 58, eob(seg(lt, 0.25, 0.55)));
        K.pill('حلاوة أبدية؟', 540, 1040, 64, C.ink, C.yellow, lt > eternal ? eob(seg(lt, eternal, eternal + 0.3)) : 0);
        if (lt > old) K.burst(540, 560, 2.4, clamp(1 - (lt - old) * 1.1));
      } });
    cue(st + 0.4, 'thud', { gain: 0.5 }); cue(st + old, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + eternal, 'pop');
  }
  // S1 investigator intro: lasts long, but conditions
  {
    const st = cut(1), lasts = Wd('يدوم', 1) - st, cond = Wd('بشروط', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'investigator with jar, conditions pill',
      draw(lt) {
        bg();
        zaq(310, 900, 1.0, { mouth: 'smirk', brow: 0.4 });
        K.tag('محققة الأساطير', 310, 300, 340, 480, 54, eob(seg(lt, 0.2, 0.5)));
        K.honeyJar(730, 680, 1.0, { glow: 0.4 });
        K.pill('يدوم طويلاً', 730, 960, 60, C.leaf, C.white, lt > lasts ? eob(seg(lt, lasts, lasts + 0.3)) : 0);
        K.pill('لكن بشروط تخزين', 730, 1070, 58, C.ink, C.yellow, lt > cond ? eob(seg(lt, cond, cond + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + lasts, 'pop'); cue(st + cond, 'pop', { gain: 0.8 });
  }
  // S2 eat old honey fearlessly?
  {
    const st = cut(2), found = Wd('وجدت', 2) - st, fear = Wd('خوف', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'Zaqzouq spoon toward jar, fearless ؟',
      draw(lt) {
        K.room();
        zaq(800, 920, 0.95, { mouth: 'grin', eyes: 'n', look: -1 });
        K.honeyJar(380, 760, 0.95, {});
        K.spoon(lerp(640, 470, eio(seg(lt, found, fear))), 620, 0.85, 0.7, true);
        K.pill('بلا أي خوف؟', 400, 1040, 62, C.ink, C.yellow, lt > fear ? eob(seg(lt, fear, fear + 0.3)) : 0);
        if (lt > fear) bigText('؟', 800, 380, 170, C.yellow, 0.08, eob(seg(lt, fear, fear + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + found, 'slide', { dur: 0.8 }); cue(st + fear, 'boing', { gain: 0.5 });
  }
  // S3 doctor: low moisture + acidity block microbes (x-ray jar)
  {
    const st = cut(3), moist = Wd('رطوبة', 3) - st, acid = Wd('وحموضة', 3) - st, germs = Wd('الجراثيم', 3) - st, sealed = Wd('أغلق', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray jar: microbes bounce off honey shield',
      draw(lt, d, t) {
        K.xray(t);
        K.honeyJar(540, 680, 1.1, { xray: true });
        K.tag('داخل الجرة · INSIDE', 540, 240, 540, 430, 52, eob(seg(lt, 0.2, 0.5)));
        if (lt > germs) for (const [bx, by0] of [[235, 610], [845, 610], [540, 315]]) { const by = by0 + Math.sin(lt * 5 + bx) * 22; K.microbe(bx, by, 1.05, C.leaf, 'sad'); K.redX(bx, by, 0.25, clamp((lt - germs) * 3)); }
        K.pill('رطوبة قليلة', 400, 1030, 56, C.yellow, C.ink, lt > moist ? eob(seg(lt, moist, moist + 0.3)) : 0);
        K.pill('+ حموضة', 680, 1030, 56, C.yellow, C.ink, lt > acid ? eob(seg(lt, acid, acid + 0.3)) : 0);
        if (lt > sealed) K.checkMark(540, 905, 0.7, clamp((lt - sealed) * 4));
      } });
    cue(st, 'whoosh'); cue(st + moist, 'pop'); cue(st + acid, 'pop', { gain: 0.7 }); cue(st + germs, 'boing', { gain: 0.5 }); cue(st + sealed, 'pop', { gain: 0.8 });
  }
  // S4 what if water enters?
  {
    const st = cut(4), enter = Wd('دخلته', 4) - st, water = Wd('ماء', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'water drops fall into open jar',
      draw(lt) {
        bg();
        zaq(820, 930, 0.92, { eyes: 'wide', mouth: 'o', brow: 1, look: -1 });
        K.honeyJar(400, 780, 0.95, {});
        if (lt > enter) for (let i = 0; i < 3; i++) K.drop(330 + i * 70, lerp(330, 540, clamp((lt - enter - i * 0.18) / 0.7)), 0.65, C.cyan, 0.95);
        K.pill('رطوبة أو ماء؟', 400, 1050, 60, C.ink, C.yellow, lt > water ? eob(seg(lt, water, water + 0.3)) : 0);
        if (lt > water) bigText('؟', 820, 390, 160, C.yellow, 0.08, eob(seg(lt, water, water + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + enter, 'plop', { gain: 0.6 }); cue(st + water, 'boing', { gain: 0.5 });
  }
  // S5 fermentation: bubbles rise, taste changes
  {
    const st = cut(5), ferm = Wd('يتخمر', 5) - st, taste = Wd('طعمه', 5) - st, unfit = Wd('صالحا', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'fermentation bubbles, microbes celebrate',
      draw(lt) {
        bg();
        doctor(280, 920, 0.95, { mouth: 'flat', brow: 0.6 });
        K.honeyJar(680, 700, 1.05, { level: 0.85 });
        if (lt > ferm) for (let i = 0; i < 6; i++) { const ph = ((lt - ferm) * 0.5 + i * 0.17) % 1; K.drop(560 + (i % 3) * 110, lerp(820, 480, ph), 0.4, C.white, 0.85 * (1 - ph)); }
        if (lt > ferm + 0.3) K.microbe(680, 620, 0.8, C.leaf, 'happy');
        K.pill('يتخمر!', 680, 990, 62, C.red, C.white, lt > ferm ? eob(seg(lt, ferm, ferm + 0.3)) : 0);
        if (lt > taste) K.pill('طعم يتغير', 680, 1090, 56, C.ink, C.yellow, eob(seg(lt, taste, taste + 0.3)));
        if (lt > unfit) { K.pill('لا يعود صالحاً', 680, 340, 58, C.red, C.white, eob(seg(lt, unfit, unfit + 0.3))); K.warning(875, 480, 0.7); }
        if (lt > taste + 1.3) K.burst(680, 640, 2.0, clamp(1 - (lt - taste - 1.3) * 1.3));
      } });
    cue(st, 'whoosh'); cue(st + ferm, 'bubbles', { dur: 1.4, gain: 0.6 }); cue(st + taste, 'pop'); cue(st + unfit, 'pop', { gain: 0.7 });
  }
  // S6 honey for baby to sleep?
  {
    const st = cut(6), baby = Wd('الرضيع', 6) - st, sleep = Wd('لينام', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'baby face, honey spoon approaches, ؟',
      draw(lt) {
        K.room();
        K.babyFace(380, 640, 1.25);
        K.tag('رضيع · BABY', 380, 330, 380, 470, 54, eob(seg(lt, 0.2, 0.5)));
        K.spoon(lerp(760, 560, eio(seg(lt, baby, sleep))), 600, 0.85, -0.7, true);
        if (lt > sleep) { bigText('☾', 820, 360, 140, C.yellow, 0, eob(seg(lt, sleep, sleep + 0.3))); bigText('؟', 820, 500, 150, C.yellow, 0.08, eob(seg(lt, sleep, sleep + 0.25))); }
        K.pill('لينام؟', 540, 1020, 62, C.ink, C.yellow, lt > sleep ? eob(seg(lt, sleep, sleep + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + baby, 'slide', { dur: 0.8 }); cue(st + sleep, 'boing', { gain: 0.5 });
  }
  // S7 forbidden under 1 year: botulism danger slam
  {
    const st = cut(7), forb = Wd('ممنوع', 7) - st, year = Wd('سنة', 7) - st, bot = Wd('بوتوليزم', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'red X over baby+honey, botulism warning',
      draw(lt) {
        bg();
        const shake = lt > forb ? Math.sin(lt * 80) * 10 * Math.max(0, 1 - (lt - forb) * 4) : 0;
        ctx.save(); ctx.translate(shake, 0);
        K.babyFace(400, 600, 1.1); K.honeyJar(680, 620, 0.72, {});
        if (lt > forb) { const p = seg(lt, forb, forb + 0.2); K.redX(540, 600, lerp(1.15, 0.62, eo(p)), clamp(p * 3)); }
        ctx.restore();
        K.pill('ممنوع', 540, 845, 66, C.red, C.white, lt > forb ? eob(seg(lt, forb, forb + 0.3)) : 0);
        K.pill('قبل عمر سنة', 540, 930, 58, C.ink, C.yellow, lt > year ? eob(seg(lt, year, year + 0.3)) : 0);
        if (lt > year + 1.2) K.burst(540, 600, 2.2, clamp(1 - (lt - year - 1.2) * 1.2));
        if (lt > bot) { K.warning(330, 1050, 0.75); K.pill('بوتوليزم · BOTULISM', 610, 1060, 48, C.ink, C.yellow, eob(seg(lt, bot, bot + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + forb + 0.08, 'slam'); cue(st + year, 'pop', { gain: 0.7 }); cue(st + bot, 'alarm', { dur: 1.0, gain: 0.5 });
  }
  // S8 fridge to extend life?
  {
    const st = cut(8), fridge = Wd('الثلاجة', 8) - st, longer = Wd('عمره', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'jar into fridge, snowflakes',
      draw(lt) {
        bg();
        ctx.save(); ctx.translate(400, 700);
        ctx.fillStyle = C.white; ctx.fillRect(-190, -330, 380, 660); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.strokeRect(-190, -330, 380, 660);
        ctx.beginPath(); ctx.moveTo(-190, -120); ctx.lineTo(190, -120); ctx.stroke();
        ctx.restore();
        K.honeyJar(lerp(760, 400, eio(seg(lt, fridge, fridge + 0.6))), 720, 0.62, {});
        K.snowflake(400, 430, 0.8, 0.9);
        zaq(830, 900, 0.9, { eyes: 'wide', mouth: 'o', brow: 1, look: -1 });
        K.pill('في الثلاجة؟', 400, 1100, 60, C.cyan, C.ink, lt > fridge ? eob(seg(lt, fridge, fridge + 0.3)) : 0);
        if (lt > longer) bigText('؟', 830, 380, 160, C.yellow, 0.08, eob(seg(lt, longer, longer + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fridge, 'slide', { dur: 0.7 }); cue(st + longer, 'boing', { gain: 0.5 });
  }
  // S9 correct storage: dry dark room-temp + clean dry spoon
  {
    const st = cut(9), place = Wd('مكان', 9) - st, room = Wd('الغرفة', 9) - st, spoonW = Wd('وملعقة', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'dark cupboard storage, dry spoon check',
      draw(lt) {
        bg();
        doctor(280, 920, 0.95, {});
        ctx.fillStyle = '#4A3626'; ctx.fillRect(470, 300, 420, 520);
        ctx.fillStyle = '#5D4632'; ctx.fillRect(470, 300, 420, 60);
        K.honeyJar(680, 620, 0.85, { glow: 0.3 });
        K.pill('جاف ومظلم', 680, 920, 60, C.ink, C.white, lt > place ? eob(seg(lt, place, place + 0.3)) : 0);
        K.pill('درجة الغرفة', 680, 1010, 56, C.ink, C.yellow, lt > room ? eob(seg(lt, room, room + 0.3)) : 0);
        if (lt > room + 1.2) K.burst(680, 620, 2.0, clamp(1 - (lt - room - 1.2) * 1.2));
        if (lt > spoonW) { K.spoon(845, 530, 0.7, 0.4, false); K.checkMark(845, 680, 0.7, clamp((lt - spoonW) * 4)); K.pill('ملعقة جافة', 845, 770, 52, C.leaf, C.white, eob(seg(lt, spoonW, spoonW + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + place, 'pop'); cue(st + room, 'pop', { gain: 0.7 }); cue(st + spoonW, 'pop', { gain: 0.8 });
  }
  // S10 summary: long life with correct storage, baby caution
  {
    const st = cut(10), lasts = Wd('يدوم', 10) - st, correct = Wd('صحيح', 10) - st, caution = Wd('للرضع', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'jar + calendar, baby caution pill',
      draw(lt) {
        K.room();
        zaq(810, 920, 0.95, { mouth: 'grin' });
        K.honeyJar(380, 660, 0.95, { glow: 0.5 });
        K.calendar(380, 330, 0.42, '∞', 'YEARS');
        K.pill('تخزين صحيح', 380, 960, 60, C.leaf, C.white, lt > correct ? eob(seg(lt, correct, correct + 0.3)) : 0);
        if (lt > caution) { K.babyFace(630, 330, 0.55); K.pill('حذر للرضع', 630, 450, 54, C.red, C.white, eob(seg(lt, caution, caution + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + lasts, 'pop'); cue(st + correct, 'pop', { gain: 0.7 }); cue(st + caution, 'pop', { gain: 0.8 });
  }
  // S11 verdict pills
  {
    const st = cut(11);
    const facts = [['حلاوة طويلة', Wd('حلاوة', 11) - st], ['بشروط صارمة', Wd('بشروط', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'verdict pills under jar',
      draw(lt) {
        bg();
        K.honeyJar(540, 460, 1.0, { glow: 0.5 });
        facts.forEach(([txt, at], i) => K.pill(txt, 540, 800 + i * 145, 64, i === 0 ? C.leaf : C.ink, i === 0 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
        K.checkMark(540, 1080, 0.9, lt > facts[1][1] ? clamp((lt - facts[1][1]) * 4) : 0);
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }
  // S12 end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card with honey jar',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.honeyJar(540, 490, 0.95, { glow: 0.6 });
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        if (lt > app + 1.2) K.burst(540, 490, 2.6, clamp(1 - (lt - app - 1.2) * 1.2));
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }
  return { shots: S, cues: CUES };
}
