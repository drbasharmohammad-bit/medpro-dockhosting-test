// g585 maqluba — Inside Out. Cast: زقزوق (F) · شيف أبو قلبة (object, M) · دكتور ميدبرو (M).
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
  const chef = (x, y, s, o = {}) => { K.man({ x, y, s, arm: o.arm || K.ARM.wave, eyes: o.eyes || 'n', mouth: o.mouth || 'grin', brow: 0.3 }); ctx.save(); ctx.translate(x, y - 470 * s); ctx.scale(s, s); ctx.fillStyle = C.white; ctx.beginPath(); ctx.ellipse(0, 0, 95, 62, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-70, -6, 140, 40); ctx.restore(); };
  const zaq = (x, y, s, o = {}) => K.woman({ x, y, s, eyes: o.eyes || 'n', mouth: o.mouth || 'smile', brow: o.brow || 0, frown: !!o.frown, look: o.look || 0, arm: o.arm });

  // S0 hook: pot flips onto tray, applause bursts
  {
    const st = cut(0), flipW = Wd('ينقلب', 0) - st, applause = Wd('تصفيق', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'pot flips onto tray, applause bursts',
      draw(lt) {
        K.room();
        K.potFlip(540, 620, 1.05, eio(seg(lt, flipW, flipW + 0.9)));
        K.tag('مقلوبة · MAQLUBA', 540, 250, 540, 400, 56, eob(seg(lt, 0.2, 0.5)));
        if (lt > applause) { K.burst(250, 500, 2.2, clamp(1 - (lt - applause) * 1.1)); K.burst(830, 500, 2.2, clamp(1 - (lt - applause) * 1.1)); K.pill('قلبة احتفال!', 540, 1030, 62, C.ink, C.yellow, eob(seg(lt, applause, applause + 0.3))); }
      } });
    cue(st + flipW, 'slide', { dur: 0.9 }); cue(st + flipW + 0.9, 'thud', { gain: 0.7 }); cue(st + applause, 'sparkle', { dur: 0.9, gain: 0.6 });
  }
  // S1 chef intro: layers build
  {
    const st = cut(1), rice = Wd('أرز', 1) - st, egg = Wd('وباذنجان', 1) - st, party = Wd('احتفالا', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'chef presents layered tower building',
      draw(lt) {
        bg();
        chef(300, 920, 0.98, {});
        K.tag('شيف أبو قلبة', 300, 280, 330, 460, 54, eob(seg(lt, 0.2, 0.5)));
        K.maqlubaTower(730, 720, 0.95, { veg: eio(seg(lt, egg, egg + 0.6)) * 0.7, oil: 0.7 });
        K.pill('أرز', 600, 420, 56, C.ink, C.white, lt > rice ? eob(seg(lt, rice, rice + 0.3)) : 0);
        K.pill('باذنجان', 800, 420, 56, C.ink, C.white, lt > egg ? eob(seg(lt, egg, egg + 0.3)) : 0);
        if (lt > party) K.burst(730, 620, 2.6, clamp(1 - (lt - party) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + rice, 'pop'); cue(st + egg, 'pop', { gain: 0.8 }); cue(st + party, 'sparkle', { dur: 0.8, gain: 0.6 });
  }
  // S2 big plate = whole day?
  {
    const st = cut(2), big = Wd('كبير', 2) - st, day = Wd('يومي', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'giant plate towers over Zaqzouq',
      draw(lt) {
        K.room();
        zaq(810, 960, 0.9, { eyes: 'wide', mouth: 'o', brow: 1, look: -1 });
        const g = eob(seg(lt, big, big + 0.5));
        K.maqlubaTower(400, 760, 0.8 + 0.45 * g, { veg: 0.5, oil: 0.8 });
        K.pill('صحن كبير', 400, 330, 62, C.ink, C.yellow, lt > big ? eob(seg(lt, big, big + 0.3)) : 0);
        if (lt > day) { bigText('؟', 810, 400, 170, C.yellow, 0.08, eob(seg(lt, day, day + 0.25))); K.pill('يكفي يومي؟', 810, 1080, 56, C.ink, C.white, eob(seg(lt, day, day + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + big, 'thud', { gain: 0.6 }); cue(st + day, 'boing', { gain: 0.5 });
  }
  // S3 doctor: calories accumulate per spoon (x-ray stomach fills)
  {
    const st = cut(3), oil = Wd('وزيت', 3) - st, cal = Wd('سعرات', 3) - st, spoonW = Wd('ملعقة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray stomach fills spoon by spoon, calorie counter',
      draw(lt, d, t) {
        K.xray(t);
        const fill = eio(seg(lt, cal, spoonW + 0.6));
        K.man({ x: 420, y: 830, s: 1.12, xray: true, pulse: fill, eyes: fill > 0.7 ? 'wide' : 'n', mouth: fill > 0.7 ? 'o' : 'flat', brow: fill });
        K.tag('المعدة · STOMACH', 420, 250, 420, 740, 54, eob(seg(lt, 0.2, 0.5)));
        K.spoon(760, 610, 1.0, -0.9, false);
        if (lt > oil) { K.oilBottle(860, 380, 0.6, 0.5); K.pill('زيت قلي', 740, 640, 54, C.ink, C.yellow, eob(seg(lt, oil, oil + 0.3))); }
        K.pill('سعرات تتراكم', 740, 760, 60, C.red, C.white, lt > cal ? eob(seg(lt, cal, cal + 0.3)) : 0);
        if (lt > spoonW) for (let i = 0; i < 3; i++) K.pill('+' + (i + 1), 650 + i * 95, 900, 54, C.yellow, C.ink, eob(seg(lt, spoonW + i * 0.22, spoonW + i * 0.22 + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + oil, 'plop', { gain: 0.5 }); cue(st + cal, 'pop'); cue(st + spoonW, 'plop', { gain: 0.6 }); cue(st + spoonW + 0.5, 'pop', { gain: 0.7 });
  }
  // S4 grill eggplant instead of deep-fry?
  {
    const st = cut(4), grill = Wd('أشوي', 4) - st, fry = Wd('قليه', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'grilled vs fried eggplant choice',
      draw(lt) {
        bg();
        zaq(540, 980, 0.88, { eyes: 'wide', mouth: 'o', brow: 0.8 });
        K.eggplant(240, 430, 0.92, 'grilled', -0.15); K.eggplant(840, 430, 0.92, 'fried', 0.15);
        K.pill('شوي', 240, 700, 60, C.leaf, C.white, lt > grill ? eob(seg(lt, grill, grill + 0.3)) : 0);
        K.pill('قلي عميق', 840, 700, 60, C.red, C.white, lt > fry ? eob(seg(lt, fry, fry + 0.3)) : 0);
        if (lt > fry) { K.oilBottle(900, 340, 0.7, 0.6); bigText('؟', 540, 300, 170, C.yellow, 0.06, eob(seg(lt, fry, fry + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + grill, 'sizzle', { dur: 1.0, gain: 0.5 }); cue(st + fry, 'boing', { gain: 0.5 });
  }
  // S5 grilled flavour, much less oil
  {
    const st = cut(5), flavour = Wd('محمصة', 5) - st, less = Wd('أقل', 5) - st, trick = Wd('حيلة', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'grill marks + steam, oil drops shrink',
      draw(lt) {
        bg();
        doctor(280, 920, 0.95, {});
        K.eggplant(680, 620, 1.25, 'grilled', Math.sin(lt * 1.5) * 0.05);
        if (lt > flavour) for (let i = 0; i < 3; i++) K.drop(600 + i * 80, lerp(430, 300, clamp((lt - flavour - i * 0.2) / 1.0)), 0.4, C.white, 0.8);
        K.pill('نكهة محمصة', 680, 920, 60, C.ink, C.yellow, lt > flavour ? eob(seg(lt, flavour, flavour + 0.3)) : 0);
        if (lt > less) { K.oilBottle(880, 420, 0.65, 0); K.pill('زيت أقل بكثير', 680, 1020, 58, C.leaf, C.white, eob(seg(lt, less, less + 0.3))); K.checkMark(880, 600, 0.8, clamp((lt - less) * 4)); }
        if (lt > trick) K.pill('حيلة ذكية', 680, 1110, 56, C.ink, C.yellow, eob(seg(lt, trick, trick + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + flavour, 'sizzle', { dur: 1.1, gain: 0.5 }); cue(st + less, 'pop'); cue(st + trick, 'pop', { gain: 0.7 });
  }
  // S6 more veg, less rice?
  {
    const st = cut(6), veg = Wd('خضار', 6) - st, rice = Wd('الأرز', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'veg layer grows, rice layer shrinks',
      draw(lt) {
        K.room();
        zaq(820, 930, 0.92, { eyes: 'wide', mouth: 'o', brow: 1, look: -1 });
        K.maqlubaTower(400, 740, 1.0, { veg: 0.3 + 0.65 * eio(seg(lt, veg, veg + 0.7)), oil: 0.35 });
        K.arrow(400, 400, 240, -Math.PI / 2, clamp((lt - veg) * 4));
        K.pill('خضار أكثر', 400, 1060, 60, C.leaf, C.white, lt > veg ? eob(seg(lt, veg, veg + 0.3)) : 0);
        if (lt > rice) { K.pill('أرز أقل', 820, 1060, 58, C.ink, C.yellow, eob(seg(lt, rice, rice + 0.3))); bigText('؟', 820, 380, 160, C.yellow, 0.08, eob(seg(lt, rice, rice + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + veg, 'slide', { dur: 0.8 }); cue(st + rice, 'boing', { gain: 0.5 });
  }
  // S7 cauliflower+carrot+eggplant, fiber fullness (x-ray gut)
  {
    const st = cut(7), cauli = Wd('قرنبيط', 7) - st, more = Wd('أكثر', 7) - st, fiber = Wd('بألياف', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray gut: fiber fills and satisfies',
      draw(lt, d, t) {
        K.xray(t);
        const gut = K.makeGut({ y0: 430, rows: 4 });
        gut.draw();
        const u = eio(seg(lt, cauli, fiber + 0.6));
        const [gx, gy, ga] = gut.at(u * 0.85);
        K.eggplant(gx, gy, 0.68, 'grilled', ga);
        K.tag('الأمعاء · GUT', 540, 230, 540, 400, 54, eob(seg(lt, 0.2, 0.5)));
        K.pill('خضار أكثر', 540, 320, 56, C.leaf, C.white, lt > more ? eob(seg(lt, more, more + 0.3)) : 0);
        K.pill('ألياف · FIBER', 540, 1030, 56, C.yellow, C.ink, lt > fiber ? eob(seg(lt, fiber, fiber + 0.3)) : 0);
        if (lt > fiber) K.pill('شبع أكثر', 540, 1130, 58, C.leaf, C.white, eob(seg(lt, fiber, fiber + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + cauli, 'slide', { dur: 1.2, gain: 0.5 }); cue(st + more, 'pop', { gain: 0.7 }); cue(st + fiber, 'pop');
  }
  // S8 yogurt + salad beside?
  {
    const st = cut(8), yog = Wd('لبنا', 8) - st, sal = Wd('وسلطة', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'yogurt and salad bowls slide in beside tower',
      draw(lt) {
        K.room();
        zaq(540, 980, 0.86, { mouth: 'grin' });
        K.maqlubaTower(540, 335, 0.75, { veg: 0.8, oil: 0.3 });
        if (lt > yog) K.bowlSide(lerp(80, 240, eio(seg(lt, yog, yog + 0.4))), 820, 0.95, 'yogurt');
        if (lt > sal) K.bowlSide(lerp(1000, 840, eio(seg(lt, sal, sal + 0.4))), 820, 0.95, 'salad');
        K.pill('لبن', 240, 960, 56, C.ink, C.white, lt > yog ? eob(seg(lt, yog, yog + 0.3)) : 0);
        K.pill('سلطة', 840, 960, 56, C.leaf, C.white, lt > sal ? eob(seg(lt, sal, sal + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + yog, 'slide', { dur: 0.5 }); cue(st + sal, 'slide', { dur: 0.5, gain: 0.8 });
  }
  // S9 balance lightens the plate
  {
    const st = cut(9), bal = Wd('توازن', 9) - st, acid = Wd('وحموضة', 9) - st, light = Wd('تخفف', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'balanced plate rises lighter, scale evens',
      draw(lt) {
        bg();
        doctor(280, 920, 0.95, {});
        const lift = eio(seg(lt, light, light + 0.7));
        K.maqlubaTower(680, lerp(780, 700, lift), 0.9, { veg: 0.85, oil: 0.25 });
        K.bowlSide(500, lerp(900, 830, lift), 0.7, 'yogurt'); K.bowlSide(880, lerp(900, 830, lift), 0.7, 'salad');
        K.pill('توازن', 680, 380, 64, C.leaf, C.white, lt > bal ? eob(seg(lt, bal, bal + 0.3)) : 0);
        if (lt > acid) K.drop(680, 480, 0.55, C.yellow, 0.9);
        if (lt > acid + 1.2) K.burst(680, 620, 2.0, clamp(1 - (lt - acid - 1.2) * 1.2));
        if (lt > light) { K.pill('ثقل أقل', 680, 1020, 60, C.ink, C.yellow, eob(seg(lt, light, light + 0.3))); K.burst(680, 620, 2.4, clamp(1 - (lt - light) * 1.2)); }
      } });
    cue(st, 'whoosh'); cue(st + bal, 'pop'); cue(st + acid, 'plop', { gain: 0.5 }); cue(st + light, 'sparkle', { dur: 0.9, gain: 0.6 });
  }
  // S10 summary: light celebration flip
  {
    const st = cut(10), light = Wd('خفيفة', 10) - st, mod = Wd('واعتدال', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'light tower celebration, both pleased',
      draw(lt) {
        K.room();
        zaq(810, 920, 0.95, { mouth: 'grin' });
        K.maqlubaTower(400, 760, 1.0, { veg: 0.9, oil: 0.2 });
        K.pill('قلبة خفيفة', 400, 320, 62, C.leaf, C.white, lt > light ? eob(seg(lt, light, light + 0.3)) : 0);
        if (lt > mod) { K.pill('شوي وخضار واعتدال', 400, 1040, 56, C.ink, C.yellow, eob(seg(lt, mod, mod + 0.3))); K.burst(400, 600, 2.8, clamp(1 - (lt - mod) * 1.2)); }
      } });
    cue(st, 'whoosh'); cue(st + light, 'pop'); cue(st + mod, 'sparkle', { dur: 0.9, gain: 0.6 });
  }
  // S11 verdict: flip with grilling, not deep-fry
  {
    const st = cut(11), flipW = Wd('اقلبها', 11) - st, deep = Wd('عميق', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'verdict: grill check, deep-fry X',
      draw(lt) {
        bg();
        K.potFlip(540, 480, 0.85, eio(seg(lt, flipW, flipW + 0.8)));
        K.pill('بشوي', 350, 860, 62, C.leaf, C.white, lt > flipW ? eob(seg(lt, flipW, flipW + 0.3)) : 0);
        if (lt > flipW + 0.3) K.checkMark(350, 960, 0.8, clamp((lt - flipW - 0.3) * 4));
        K.pill('لا قلي عميق', 730, 860, 60, C.ink, C.yellow, lt > deep ? eob(seg(lt, deep, deep + 0.3)) : 0);
        if (lt > deep) { const p = seg(lt, deep, deep + 0.2); K.redX(730, 860, lerp(0.9, 0.42, eo(p)), clamp(p * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + flipW, 'slide', { dur: 0.8 }); cue(st + deep + 0.08, 'slam', { gain: 0.7 });
  }
  // S12 end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card with maqluba tower',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.maqlubaTower(540, 520, 0.95, { veg: 0.85, oil: 0.25 });
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        if (lt > app + 1.2) K.burst(540, 500, 2.6, clamp(1 - (lt - app - 1.2) * 1.2));
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }
  return { shots: S, cues: CUES };
}
