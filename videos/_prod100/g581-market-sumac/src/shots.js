// g581 sumac — Inside Out. Cast: زقزوق (woman, F) · سماقة السوق (object, F) · دكتور ميدبرو (man, M).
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

  // S0 hook: sumac cluster drops over fattoush
  {
    const st = cut(0), shine = Wd('تلمع', 0) - st, fat = Wd('فتوش', 0) - st, mkt = Wd('سوق', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'sumac cluster over fattoush, sparkle on تلمع',
      draw(lt) {
        K.room();
        K.fattoush(540, 880, 1.05, eio(seg(lt, fat, fat + 0.6)));
        K.sumacCluster(540, lerp(-260, 470, eob(seg(lt, 0, 0.5))), 1.05, Math.sin(lt * 2) * 0.05);
        if (lt > shine) K.burst(540, 430, 2.6, clamp(1 - (lt - shine) * 1.2));
        K.tag('سماق · SUMAC', 540, 215, 540, 360, 58, lt > shine ? eob(seg(lt, shine, shine + 0.3)) : 0);
        if (lt > mkt) K.pill('سوق الخضرة', 540, 1120, 60, C.ink, C.yellow, eob(seg(lt, mkt, mkt + 0.3)));
      } });
    cue(st + 0.4, 'thud', { gain: 0.5 }); cue(st + shine, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + fat, 'pop');
  }
  // S1 object intro: acid drops sparkle on أحماض, x-ray tongue hint
  {
    const st = cut(1), acid = Wd('أحماض', 1) - st, fresh = Wd('تنعش', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'sumac cluster hero, acid drops on أحماض',
      draw(lt) {
        bg();
        K.sumacCluster(420, 700, 1.5, Math.sin(lt * 1.6) * 0.04);
        K.tag('سماقة السوق', 420, 250, 420, 430, 60, eob(seg(lt, 0.2, 0.5)));
        if (lt > acid) for (let i = 0; i < 3; i++) K.drop(700 + i * 90, lerp(420, 760, eio(seg(lt, acid + i * 0.18, acid + i * 0.18 + 0.5))), 0.8, C.yellow, clamp((lt - acid) * 3));
        K.pill('أحماض طبيعية · ACIDS', 720, 1010, 50, C.ink, C.white, lt > acid ? eob(seg(lt, acid, acid + 0.3)) : 0);
        if (lt > fresh) K.burst(420, 620, 3.0, clamp(1 - (lt - fresh) * 1.3));
      } });
    cue(st, 'whoosh'); cue(st + acid, 'pop'); cue(st + acid + 0.2, 'plop', { gain: 0.6 }); cue(st + fresh, 'sparkle', { dur: 0.8, gain: 0.6 });
  }
  // S2 question: lemon vs sumac swap?
  {
    const st = cut(2), swap = Wd('أستبدلك', 2) - st, lem = Wd('بالليمون', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'Zaqzouq swaps lemon and sumac, ؟ on بالليمون',
      draw(lt) {
        K.room();
        zaq(790, 900, 1.0, { eyes: lt > lem ? 'wide' : 'n', mouth: lt > lem ? 'o' : 'flat', brow: lt > lem ? 1 : 0.3, look: -1 });
        const k = eio(seg(lt, swap, lem + 0.4));
        K.lemonHalf(lerp(250, 430, k), 620, 1.15, -0.2);
        K.sumacCluster(lerp(430, 250, k), 600, 0.85);
        K.arrow(340, 430, 260, 0, clamp((lt - swap) * 4));
        if (lt > lem) bigText('؟', 340, 300, 190, C.yellow, 0.1, eob(seg(lt, lem, lem + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + swap, 'slide', { dur: 0.8 }); cue(st + lem, 'boing', { gain: 0.6 });
  }
  // S3 doctor: different flavour, fattoush + musakhan pills
  {
    const st = cut(3), diff = Wd('مختلفة', 3) - st, sour = Wd('حامضة', 3) - st, fat = Wd('الفتوش', 3) - st, mus = Wd('والمسخن', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'doctor: different flavour, dishes pop',
      draw(lt) {
        bg();
        doctor(300, 900, 1.0, { finger: Math.sin(lt * 9) * 0.25 });
        K.tag('دكتور ميدبرو', 300, 300, 330, 480, 54, eob(seg(lt, 0.2, 0.5)));
        K.lemonHalf(720, 500, 0.9); K.sumacCluster(880, 490, 0.7);
        if (lt > diff) K.pill('نكهة مختلفة', 790, 690, 62, C.ink, C.yellow, eob(seg(lt, diff, diff + 0.3)));
        if (lt > sour) { K.drop(720, 430, 0.6, C.yellow, 0.9); K.drop(880, 420, 0.55, C.red, 0.9); }
        K.pill('فتوش', 660, 880, 60, C.ink, C.white, lt > fat ? eob(seg(lt, fat, fat + 0.3)) : 0);
        K.pill('مسخن', 880, 880, 60, C.ink, C.white, lt > mus ? eob(seg(lt, mus, mus + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + diff, 'pop'); cue(st + sour, 'plop', { gain: 0.6 }); cue(st + fat, 'pop', { gain: 0.8 }); cue(st + mus, 'pop', { gain: 0.8 });
  }
  // S4 antioxidants? shield sparkles build
  {
    const st = cut(4), anti = Wd('مضادات', 4) - st, say = Wd('يقولون', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'antioxidant sparkles around cluster',
      draw(lt) {
        bg();
        zaq(800, 920, 0.95, { eyes: 'wide', mouth: 'o', brow: 1, look: -1 });
        K.sumacCluster(380, 720, 1.25);
        if (lt > anti) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + lt * 1.4; K.burst(380 + Math.cos(a) * 230, 660 + Math.sin(a) * 180, 1.1, 0.55 + 0.45 * Math.sin(lt * 5 + i)); }
        K.pill('مضادات أكسدة · ANTIOXIDANTS', 400, 1030, 44, C.ink, C.yellow, lt > anti ? eob(seg(lt, anti, anti + 0.3)) : 0);
        if (lt > say) bigText('؟', 820, 360, 170, C.yellow, -0.08, eob(seg(lt, say, say + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + anti, 'sparkle', { dur: 1.1, gain: 0.6 }); cue(st + say, 'boing', { gain: 0.5 });
  }
  // S5 spice not magic medicine: red X on دواء سحري
  {
    const st = cut(5), useful = Wd('مفيدة', 5) - st, spice = Wd('بهار', 5) - st, slam = Wd('سحري', 5) - st - 0.05;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'magic-medicine pill X-slammed, spice check',
      draw(lt) {
        bg();
        doctor(290, 910, 0.98, { mouth: 'flat', brow: 0.6 });
        K.pill('دواء سحري', 740, 420, 72, C.ink, C.yellow, eob(seg(lt, 0.15, 0.45)));
        if (lt > slam) { const p = seg(lt, slam, slam + 0.2); K.redX(740, 420, lerp(1.0, 0.5, eo(p)), clamp(p * 3)); }
        K.pill('مركبات مفيدة', 740, 560, 58, C.ink, C.white, lt > useful ? eob(seg(lt, useful, useful + 0.3)) : 0);
        K.pill('بهار مفيد', 740, 680, 66, C.leaf, C.white, lt > spice ? eob(seg(lt, spice, spice + 0.3)) : 0);
        if (lt > spice + 0.3) K.checkMark(740, 810, 0.9, clamp((lt - spice - 0.3) * 4));
        K.sumacCluster(740, 1000, 0.62);
      } });
    cue(st, 'whoosh'); cue(st + useful, 'pop'); cue(st + spice, 'pop'); cue(st + slam + 0.08, 'slam'); cue(st + spice + 0.35, 'pop', { gain: 0.7 });
  }
  // S6 sprinkle generously? salt-style pour of sumac
  {
    const st = cut(6), pour = Wd('بغزارة', 6) - st, plateW = Wd('صحن', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'heavy sumac rain over plate',
      draw(lt) {
        K.room();
        zaq(810, 920, 0.95, { mouth: 'grin', eyes: 'n', look: -1 });
        K.fattoush(400, 900, 1.0, eio(seg(lt, pour, pour + 0.8)));
        const k = eio(seg(lt, pour, pour + 0.5));
        K.sumacCluster(400, lerp(300, 520, k), 0.95, 2.6 * k);
        if (lt > pour) for (let i = 0; i < 10; i++) K.drop(300 + (i % 5) * 50, 560 + ((lt - pour) * 260 + i * 37) % 260, 0.32, C.red, 0.9);
        if (lt > plateW) bigText('؟', 810, 370, 170, C.yellow, 0.08, eob(seg(lt, plateW, plateW + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + pour, 'slide', { dur: 0.9, gain: 0.6 }); cue(st + plateW, 'boing', { gain: 0.5 });
  }
  // S7 moderate sprinkle; x-ray stomach calms
  {
    const st = cut(7), mod = Wd('معتدلة', 7) - st, excess = Wd('والإفراط', 7) - st, stom = Wd('المعدة', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray stomach: excess agitates, moderate calms',
      draw(lt, d, t) {
        K.xray(t);
        const ag = 1 - eio(seg(lt, mod, stom + 0.5));
        K.man({ x: 540, y: 830, s: 1.15, xray: true, pulse: 0.25 + 0.55 * ag * (0.6 + 0.4 * Math.sin(lt * 9)), eyes: ag > 0.5 ? 'wide' : 'n', mouth: ag > 0.5 ? 'o' : 'smile', brow: ag });
        K.tag('المعدة · STOMACH', 540, 250, 540, 760, 56, lt > stom ? eob(seg(lt, stom, stom + 0.3)) : 0);
        K.pill('رشة معتدلة', 540, 1120, 62, C.yellow, C.ink, lt > mod ? eob(seg(lt, mod, mod + 0.3)) : 0);
        if (lt > excess) K.pill('الإفراط يزعج', 540, 1010, 56, C.red, C.white, eob(seg(lt, excess, excess + 0.3)));
        if (lt > stom) for (let i = 0; i < 3; i++) K.drop(430 + i * 110, 700 + Math.sin(lt * 3 + i) * 14, 0.55, C.red, 0.85);
      } });
    cue(st, 'whoosh'); cue(st + mod, 'pop'); cue(st + excess, 'pop', { gain: 0.8 }); cue(st + stom, 'bubbles', { dur: 1.2, gain: 0.6 });
  }
  // S8 mix with lots of salt? shaker pours
  {
    const st = cut(8), salt = Wd('بملح', 8) - st, keep = Wd('لحفظه', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'salt shaker pours over jar',
      draw(lt) {
        bg();
        zaq(820, 930, 0.92, { eyes: 'wide', mouth: 'o', brow: 1, look: -1 });
        K.jarGlass(380, 820, 1.0, C.red, 0.62, false);
        K.saltShaker(380, lerp(330, 510, eio(seg(lt, salt, salt + 0.4))), 0.95, clamp((lt - salt) * 2));
        K.pill('ملح كثير؟', 380, 1080, 62, C.ink, C.yellow, lt > salt ? eob(seg(lt, salt, salt + 0.3)) : 0);
        if (lt > keep) bigText('؟', 820, 390, 160, C.yellow, 0.08, eob(seg(lt, keep, keep + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + salt, 'slide', { dur: 0.8, gain: 0.6 }); cue(st + keep, 'boing', { gain: 0.5 });
  }
  // S9 dry storage, less salt, heart
  {
    const st = cut(9), dry = Wd('جافا', 9) - st, hum = Wd('الرطوبة', 9) - st, lessSalt = Wd('أقل', 9) - st, heartW = Wd('لقلبكم', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'sealed dry jar, humidity drop X, heart beats',
      draw(lt) {
        bg();
        doctor(280, 920, 0.95, {});
        K.jarGlass(640, 700, 1.05, C.red, 0.7, true);
        K.checkMark(640, 700, 1.1, lt > dry ? clamp((lt - dry) * 4) : 0);
        K.pill('جاف · DRY', 640, 1000, 54, C.ink, C.white, lt > dry ? eob(seg(lt, dry, dry + 0.3)) : 0);
        if (lt > hum) { K.drop(845, 470, 0.85, C.cyan, 0.9); K.redX(845, 470, 0.36, clamp((lt - hum) * 4)); }
        if (lt > heartW) K.heart(860, 720, 0.8, 0.5 + 0.5 * Math.sin(lt * 7));
        K.pill('ملح أقل', 880, 960, 56, C.red, C.white, lt > lessSalt ? eob(seg(lt, lessSalt, lessSalt + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + dry, 'pop'); cue(st + hum, 'slam', { gain: 0.6 }); cue(st + lessSalt, 'pop'); cue(st + heartW + 0.2, 'heartbeat', { gain: 0.7 });
  }
  // S10 summary: moderate sprinkle over fattoush, both smile
  {
    const st = cut(10), mod = Wd('باعتدال', 10) - st, noex = Wd('مبالغة', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'light sprinkle, both characters pleased',
      draw(lt) {
        K.room();
        zaq(800, 910, 0.98, { mouth: 'grin' });
        K.fattoush(390, 880, 1.05, 0.45 + 0.4 * eio(seg(lt, mod, mod + 0.6)));
        K.sumacCluster(390, 500, 0.8, Math.sin(lt * 2) * 0.06);
        K.pill('باعتدال', 390, 1080, 64, C.leaf, C.white, lt > mod ? eob(seg(lt, mod, mod + 0.3)) : 0);
        if (lt > noex) { K.pill('بلا مبالغة', 800, 430, 58, C.ink, C.yellow, eob(seg(lt, noex, noex + 0.3))); K.burst(390, 760, 2.4, clamp(1 - (lt - noex) * 1.4)); }
      } });
    cue(st, 'whoosh'); cue(st + mod, 'pop'); cue(st + noex, 'sparkle', { dur: 0.9, gain: 0.6 });
  }
  // S11 four fact pills build
  {
    const st = cut(11);
    const facts = [['بيع اليوم', Wd('اليوم', 11) - st], ['حموضة طبيعية', Wd('حموضة', 11) - st], ['رشة معتدلة', Wd('الصحن', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'fact pills build beside cluster',
      draw(lt) {
        bg();
        K.sumacCluster(540, 400, 0.95);
        K.pill('سماق أحمر · SUMAC', 540, 640, 54, C.red, C.white, eob(seg(lt, 0.15, 0.45)));
        facts.forEach(([txt, at], i) => K.pill(txt, 540, 800 + i * 140, 62, C.ink, C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }
  // S12 end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card with sumac',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.sumacCluster(540, 500, 1.1);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        if (lt > app + 1.2) K.burst(540, 500, 2.6, clamp(1 - (lt - app - 1.2) * 1.2));
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }
  return { shots: S, cues: CUES };
}
