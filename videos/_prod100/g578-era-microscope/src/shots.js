// g578 microscope history — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو modern doctor (male voice) · old doctor questioner (female voice).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, rr, ell, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const oldBg = () => { ctx.fillStyle = '#EFE3C8'; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: old glass lens opens a hidden world
  { const st = cut(0), lens = Wd('عدسة', 0) - st, open = Wd('تفتح', 0) - st, door = Wd('بابا', 0) - st, eye = Wd('العين', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 720], zoom: 0.18, note: 'magnifier reveals microbes on بابا', draw(lt, d, t) {
      oldBg();
      const rev = eio(seg(lt, door, eye));
      K.microbeView(540, 700, 250, t, { n: 8 });
      ctx.save(); ctx.globalAlpha = 1 - rev * 0.85; K.magnifier(lerp(540, 300, rev), lerp(700, 420, rev), lerp(1.5, 0.9, rev), -0.2); ctx.restore();
      K.tag('عدسة زجاجية · LENS', 540, 300, 540, 520, 52, lt > lens ? eob(seg(lt, lens, lens + 0.3)) : 0);
      K.pill('عالم لا تراه العين', 540, 1080, 60, C.ink, C.yellow, lt > eye ? eob(seg(lt, eye, eye + 0.3)) : 0);
      if (lt > open) K.burst(540, 700, 1.7, clamp(1 - (lt - open) * 1.6));
      if (lt > door) K.burst(540, 700, 2.4, clamp(1 - (lt - door) * 1.2));
    } });
    cue(st, 'whoosh'); cue(st + lens, 'pop'); cue(st + door, 'sparkle', { dur: 1.0 }); cue(st + eye, 'pop', { gain: 0.6 }); }

  // S1 old doctor: bad air and humours
  { const st = cut(1), old = Wd('قديم', 1) - st, air = Wd('هواء', 1) - st, hum = Wd('وأخلاط', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'old scroll, miasma cloud on هواء', draw(lt, d, t) {
      oldBg();
      K.scrollOld(540, 760, 1.25, -0.04);
      K.miasma(540, 430, 1.2, t, eio(seg(lt, air, air + 0.6)));
      K.man({ x: 250, y: 1020, s: 0.72, eyes: 'n', brow: 0.6, mouth: 'flat', frown: true, look: 1 });
      K.pill('طبيب قديم', 540, 270, 60, C.ink, C.yellow, lt > old ? eob(seg(lt, old, old + 0.3)) : 0);
      K.tag('هواء فاسد · BAD AIR', 700, 1040, 600, 500, 48, lt > air ? eob(seg(lt, air, air + 0.3)) : 0);
      K.pill('أخلاط غامضة', 820, 300, 54, C.ink, C.white, lt > hum ? eob(seg(lt, hum, hum + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + old, 'pop'); cue(st + air, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + hum, 'pop', { gain: 0.6 }); }

  // S2 modern doctor: microscope shows living germs
  { const st = cut(2), doc = Wd('ميدبرو', 2) - st, mic = Wd('والمجهر', 2) - st, germ = Wd('جراثيم', 2) - st, move = Wd('تتحرك', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 740], zoom: 0.2, note: 'microscope + living germs view on جراثيم', draw(lt, d, t) {
      K.xray(t);
      K.microscope(330, 760, 0.95, { glow: 0.4 + 0.6 * eio(seg(lt, mic, mic + 0.5)) });
      const zoom = eio(seg(lt, germ, move));
      K.microbeView(790, 600, lerp(120, 215, zoom), t, { n: 9 });
      K.pill('دكتور ميدبرو', 540, 270, 60, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
      K.tag('مجهر · MICROSCOPE', 330, 1080, 330, 800, 50, lt > mic ? eob(seg(lt, mic, mic + 0.3)) : 0);
      K.tag('جراثيم حية · GERMS', 790, 950, 790, 700, 48, lt > germ ? eob(seg(lt, germ, germ + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + doc, 'pop'); cue(st + mic, 'pop', { gain: 0.7 }); cue(st + germ, 'bubbles', { dur: 1.2, gain: 0.6 }); }

  // S3 old wonder: tiny animals in a water drop?
  { const st = cut(3), drop = Wd('قطرة', 3) - st, anim = Wd('حيوانات', 3) - st, swim = Wd('تسبح', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'water drop zooms to swimming microbes', draw(lt, d, t) {
      bg();
      const z = eio(seg(lt, anim, swim));
      if (z < 0.6) K.waterDropBig(540, 700, lerp(1.3, 2.1, z), t);
      else K.microbeView(540, 700, 260, t, { n: 10 });
      K.tag('قطرة ماء · WATER DROP', 540, 300, 540, 520, 50, lt > drop ? eob(seg(lt, drop, drop + 0.3)) : 0);
      if (lt > swim) { bigText('؟', 870, 360, 160, C.yellow, 0.1, eob(seg(lt, swim, swim + 0.25))); K.shockLines(540, 470, 300, clamp((lt - swim) * 4)); }
      K.pill('حيوانات صغيرة؟', 540, 1100, 60, C.ink, C.yellow, lt > anim ? eob(seg(lt, anim, anim + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + drop, 'plop'); cue(st + anim, 'pop'); cue(st + swim, 'boing', { gain: 0.5 }); }

  // S4 modern: bacteria and parasites cause disease
  { const st = cut(4), bac = Wd('بكتيريا', 4) - st, par = Wd('وطفيليات', 4) - st, dis = Wd('أمراض', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 740], zoom: 0.16, note: 'bacteria rods + spiral parasite labels', draw(lt, d, t) {
      K.xray(t);
      K.microbeView(540, 720, 270, t, { n: 11 });
      K.tag('بكتيريا · BACTERIA', 300, 320, 450, 620, 52, lt > bac ? eob(seg(lt, bac, bac + 0.3)) : 0);
      K.tag('طفيليات · PARASITES', 780, 320, 640, 680, 48, lt > par ? eob(seg(lt, par, par + 0.3)) : 0);
      K.pill('أسباب أمراض', 540, 1100, 62, C.red, C.white, lt > dis ? eob(seg(lt, dis, dis + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + bac, 'pop'); cue(st + par, 'pop', { gain: 0.7 }); cue(st + dis, 'alarm', { dur: 0.6, gain: 0.4 }); }

  // S5 old: hand washing and sterilising make sense?
  { const st = cut(5), wash = Wd('غسل', 5) - st, ster = Wd('وتعقيم', 5) - st, mean = Wd('معنى', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'faucet + soapy hands on غسل, tools sterilise on تعقيم', draw(lt, d, t) {
      bg();
      K.faucet(300, 560, 1.05, t);
      K.soapHands(300, 900, 0.95, t);
      // tools tray with horizontal instruments
      ctx.save(); ctx.translate(780, 880); rr(-210, -16, 420, 64, 18); ctx.fillStyle = C.ink; ctx.fill();
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 15; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const ty = -70 - i * 46; ctx.beginPath(); ctx.moveTo(-170, ty); ctx.lineTo(150, ty); ctx.stroke(); ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(168, ty, 13, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      K.germDots(780, 560, 150, 90, 8, t, 1 - eio(seg(lt, ster, mean)));
      K.pill('غسل اليدين', 300, 300, 58, C.ink, C.yellow, lt > wash ? eob(seg(lt, wash, wash + 0.3)) : 0);
      K.tag('تعقيم · STERILISE', 780, 300, 780, 700, 50, lt > ster ? eob(seg(lt, ster, ster + 0.3)) : 0);
      if (lt > mean) bigText('؟', 540, 1120, 140, C.yellow, -0.06, eob(seg(lt, mean, mean + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + wash, 'bubbles', { dur: 1.2 }); cue(st + ster, 'sparkle', { dur: 0.9, gain: 0.5 }); cue(st + mean, 'boing', { gain: 0.5 }); }

  // S6 modern: germs spread by touch, air, water
  { const st = cut(6), spread = Wd('تنتقل', 6) - st, touch = Wd('باللمس', 6) - st, airw = Wd('والهواء', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 740], note: 'germs travel three routes', draw(lt, d, t) {
      bg();
      K.microbeView(540, 560, 170, t, { n: 8 });
      const routes = [['لمس · TOUCH', 240, 950, touch], ['هواء · AIR', 540, 1010, airw], ['ماء · WATER', 840, 950, airw + 0.45]];
      routes.forEach(([txt, x, y, at], i) => {
        if (lt > at) { K.arrow(lerp(540, x, 0.55), lerp(640, y - 90, 0.55), 150, Math.atan2(y - 90 - 640, x - 540), clamp((lt - at) * 3)); }
        K.pill(txt, x, y, 46, C.ink, i === 1 ? C.yellow : C.white, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
      });
      K.germDots(540, 830, 330, 120, 14, t, eio(seg(lt, spread, spread + 0.6)));
      K.pill('جراثيم تنتقل', 540, 270, 62, C.red, C.white, lt > spread ? eob(seg(lt, spread, spread + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + spread, 'slide', { dur: 1.0 }); routesCues(st, touch, airw, cue); }

  // S7 old: does your microscope see smaller?
  { const st = cut(7), mic = Wd('ومجهركم', 7) - st, small = Wd('أصغر', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'old lens vs microscope, smaller pill', draw(lt, d, t) {
      oldBg();
      K.magnifier(300, 620, 0.95, -0.15);
      K.microscope(790, 760, 0.9, { glow: 0.7 });
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = C.ink; ctx.fillRect(534, 220, 12, 900); ctx.restore();
      K.pill('قديم', 300, 300, 56, C.ink, C.white, eob(seg(lt, 0.25, 0.55)));
      K.pill('اليوم', 790, 300, 56, C.yellow, C.ink, lt > mic ? eob(seg(lt, mic, mic + 0.3)) : 0);
      if (lt > small) { K.pill('أصغر؟', 540, 1100, 64, C.ink, C.yellow, eob(seg(lt, small, small + 0.3))); K.burst(790, 560, 1.8, clamp(1 - (lt - small) * 1.4)); }
    } });
    cue(st, 'whoosh'); cue(st + mic, 'pop'); cue(st + small, 'boing', { gain: 0.5 }); }

  // S8 modern: electron microscopes see viruses and cells
  { const st = cut(8), elec = Wd('إلكترونية', 8) - st, vir = Wd('الفيروسات', 8) - st, cell = Wd('الخلايا', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 740], zoom: 0.18, note: 'electron microscope, viruses appear on الفيروسات', draw(lt, d, t) {
      K.xray(t);
      K.electronScope(310, 760, 0.95);
      K.microbeView(790, 620, 210, t, { n: 7, virus: eio(seg(lt, vir, vir + 0.6)) });
      K.tag('مجهر إلكتروني · ELECTRON', 310, 300, 310, 560, 44, lt > elec ? eob(seg(lt, elec, elec + 0.3)) : 0);
      K.tag('فيروسات · VIRUSES', 790, 950, 790, 720, 50, lt > vir ? eob(seg(lt, vir, vir + 0.3)) : 0);
      K.pill('بنية الخلايا', 790, 1080, 56, C.ink, C.yellow, lt > cell ? eob(seg(lt, cell, cell + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + elec, 'pop'); cue(st + vir, 'sparkle', { dur: 0.9, gain: 0.5 }); cue(st + cell, 'pop'); }

  // S9 old: germ science born from lens + curiosity
  { const st = cut(9), sci = Wd('الجراثيم', 9) - st, lens = Wd('عدسة', 9) - st, cur = Wd('وفضول', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'lens + spark of curiosity', draw(lt, d, t) {
      oldBg();
      K.magnifier(400, 700, 1.25, -0.1);
      K.microbeView(760, 560, 150, t, { n: 7 });
      if (lt > cur) { K.burst(400, 700, 3.0, clamp(1 - (lt - cur) * 0.9)); bigText('!', 400, 330, 150, C.yellow, 0.08, eob(seg(lt, cur, cur + 0.25))); }
      K.pill('علم الجراثيم', 540, 270, 62, C.ink, C.yellow, lt > sci ? eob(seg(lt, sci, sci + 0.3)) : 0);
      K.pill('عدسة بسيطة', 300, 1080, 56, C.ink, C.white, lt > lens ? eob(seg(lt, lens, lens + 0.3)) : 0);
      K.pill('فضول عظيم', 780, 1080, 56, C.yellow, C.ink, lt > cur ? eob(seg(lt, cur, cur + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + sci, 'pop'); cue(st + lens, 'pop', { gain: 0.6 }); cue(st + cur, 'sparkle', { dur: 1.0 }); }

  // S10 modern: small lens changed medicine forever
  { const st = cut(10), small = Wd('صغيرة', 10) - st, chg = Wd('غيرت', 10) - st, ever = Wd('الأبد', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 740], note: 'lens grows to microscope, medicine transformed', draw(lt, d, t) {
      bg();
      const grow = eio(seg(lt, chg, ever));
      if (grow < 0.55) K.magnifier(540, 700, lerp(0.9, 1.5, grow / 0.55), 0);
      else K.microscope(540, 760, lerp(0.7, 1.15, (grow - 0.55) / 0.45), { glow: 1 });
      K.clinicCross(240, 320, 0.9, lt > chg ? eob(seg(lt, chg, chg + 0.35)) : 0);
      K.pill('عدسة صغيرة', 540, 270, 62, C.ink, C.yellow, lt > small ? eob(seg(lt, small, small + 0.3)) : 0);
      K.pill('غيرت الطب كله', 540, 1100, 62, C.red, C.white, lt > chg ? eob(seg(lt, chg, chg + 0.3)) : 0);
      if (lt > ever) K.burst(540, 700, 2.6, clamp(1 - (lt - ever) * 1.1));
    } });
    cue(st, 'whoosh'); cue(st + small, 'pop'); cue(st + chg, 'slide', { dur: 1.0 }); cue(st + ever, 'sparkle', { dur: 1.0, gain: 0.6 }); }

  // S11 recap: from humours to visible germs
  { const st = cut(11), hum = Wd('أخلاط', 11) - st, vis = Wd('مرئية', 11) - st;
    const facts = [['هواء فاسد قديم', hum], ['جراثيم حية', hum + 0.55], ['غسل وتعقيم', vis], ['فيروسات مرئية', vis + 0.55]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'recap: scroll fades, microscope field wins', draw(lt, d, t) {
      bg();
      ctx.save(); ctx.globalAlpha = 1 - eio(seg(lt, vis - 0.4, vis + 0.4)) * 0.75; K.scrollOld(300, 460, 0.62, -0.05); ctx.restore();
      K.microbeView(760, 460, 160, t, { n: 8, virus: eio(seg(lt, vis, vis + 0.5)) * 0.7 });
      K.arrow(540, 460, 190, 0, clamp((lt - hum) * 2));
      facts.forEach(([txt, at], i) => K.pill(txt, 540, 740 + i * 112, 54, i === 3 ? C.red : C.ink, i === 3 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
    } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 })); }

  // S12 brand end
  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('بالبايو', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end: subscribe + Med Pro app', draw(lt, d, t) {
      K.xray(t);
      K.microscope(540, 540, 0.62, { glow: 1 });
      K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      if (lt > app + 1.4) K.burst(540, 950, 2.2, clamp(1 - (lt - app - 1.4) * 1.1));
      if (lt > bio + 1.5) K.burst(540, 950, 2.0, clamp(1 - (lt - bio - 1.5) * 1.2));
      if (lt > sub) bigText('اشتركوا بالقناة', 540, 880, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
      if (lt > app) { bigText('تطبيق ميد برو', 540, 1030, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1170, 60, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + bio, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
function routesCues(st, touch, airw, cue) { cue(st + touch, 'pop', { gain: 0.7 }); cue(st + airw, 'pop', { gain: 0.7 }); cue(st + airw + 0.45, 'pop', { gain: 0.7 }); }
