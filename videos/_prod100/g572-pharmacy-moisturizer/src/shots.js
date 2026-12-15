// g572-pharmacy-moisturizer — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, explanation lines) · زقزوق (female voice, questioner).
// Subject: skin barrier cross-section — moisturizer locks water in, does not create it.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── S0 · hook: shiny cream jar promises silky skin ─────────────────────
  {
    const st = cut(0), cream = Wd('كريم', 0) - st, silk = Wd('حريرية', 0) - st, pharm = Wd('الصيدلية', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'jar shines on كريم, silky pill on حريرية',
      draw(lt) {
        K.room();
        K.creamJar(380, 700, 1.35 * eob(seg(lt, cream, cream + 0.35)), clamp((lt - cream) * 2));
        K.man({ x: 800, y: 860, s: 1.0, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, cream, cream + 0.5))), finger: lt > cream ? Math.sin(lt * 9) * 0.25 : null, eyes: lt > silk ? 'wide' : 'n', brow: lt > silk ? 0.8 : 0.2, mouth: lt > silk ? 'grin' : 'smile', look: -1 });
        if (lt > cream) for (let i = 0; i < 4; i++) K.snowflake(250 + i * 90, 430 + Math.sin(lt * 3 + i) * 14, 0.8, clamp((lt - cream) * 2));
        K.pill('بشرة حريرية · Silky skin', 380, 300, 54, C.ink, C.yellow, lt > silk ? eob(seg(lt, silk, silk + 0.3)) : 0);
        if (lt > pharm) K.clinicCross(800, 330, 0.72, eob(seg(lt, pharm, pharm + 0.3)));
      } });
    cue(st + cream, 'pop'); cue(st + silk, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + pharm, 'pop', { gain: 0.7 });
  }

  // ── S1 · doctor: moisturizer locks water in, creates none ──────────────
  {
    const st = cut(1), doc = Wd('ميدبرو', 1) - st, lock = Wd('يحبس', 1) - st, skin = Wd('بشرتك', 1) - st, make = Wd('يصنعه', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.16, note: 'cream film seals skin on يحبس, X on يصنعه',
      draw(lt) {
        bg();
        K.skinLayers(540, 780, 1.02, { film: eio(seg(lt, lock, lock + 0.8)), evap: 1, water: 1, t: lt });
        K.pill('دكتور ميدبرو', 540, 225, 56, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
        K.tag('حاجز الجلد · Skin barrier', 540, 330, 560, 540, 54, lt > skin ? eob(seg(lt, skin, skin + 0.3)) : 0);
        K.pill('يصنع ماءً؟', 250, 1060, 56, C.ink, C.yellow, eob(seg(lt, 0.2, 0.5)));
        if (lt > make) { const p = seg(lt, make, make + 0.2); K.redX(250, 1060, lerp(0.7, 0.34, eo(p)), clamp(p * 3)); }
        K.pill('يحبس الماء · Locks water', 760, 1060, 52, C.ink, C.cyan, lt > lock ? eob(seg(lt, lock, lock + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + doc, 'pop', { gain: 0.7 }); cue(st + lock, 'slide', { dur: 0.7, gain: 0.6 }); cue(st + skin, 'pop'); cue(st + make + 0.08, 'slam', { gain: 0.7 });
  }

  // ── S2 · زقزوق: cream on bone-dry skin, wait for magic? ────────────────
  {
    const st = cut(2), dry = Wd('جاف', 2) - st, magic = Wd('السحر', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'dry skin loses water, ؟ on السحر',
      draw(lt) {
        K.room();
        K.man({ x: 340, y: 860, s: 1.0, arm: K.ARM.point, finger: Math.sin(lt * 8) * 0.25, eyes: lt > magic ? 'wide' : 'n', brow: lt > magic ? 1 : 0.4, mouth: lt > magic ? 'o' : 'flat', look: 1 });
        K.skinLayers(760, 730, 0.62, { film: 0, evap: 1, water: 1 - eio(seg(lt, dry, dry + 1.6)) * 0.55, t: lt });
        K.creamJar(760, 1030, 0.8, 0);
        K.tag('جلد جاف · Dry skin', 760, 330, 760, 480, 52, lt > dry ? eob(seg(lt, dry, dry + 0.3)) : 0);
        if (lt > magic) { bigText('؟', 340, 340, 190, C.yellow, -0.1, eob(seg(lt, magic, magic + 0.25))); K.burst(340, 340, 2.2, clamp(1 - (lt - magic) * 1.5)); }
      } });
    cue(st, 'whoosh'); cue(st + dry, 'pop'); cue(st + magic, 'boing', { gain: 0.6 });
  }

  // ── S3 · doctor: apply right after shower, on damp skin ────────────────
  {
    const st = cut(3), shower = Wd('الاستحمام', 3) - st, now = Wd('مباشرة', 3) - st, damp = Wd('رطب', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'shower rains, film seals damp skin',
      draw(lt) {
        bg();
        K.shower(540, 330, 1.1, lt, lt > shower ? 1 : 0);
        K.skinLayers(540, 820, 1.0, { film: eio(seg(lt, now, now + 0.8)), evap: 0.7, water: 1, t: lt });
        if (lt > shower) for (let i = 0; i < 5; i++) K.drop(280 + i * 130, 520 + Math.sin(lt * 4 + i) * 10, 0.9, C.cyan);
        K.pill('بعد الاستحمام · After shower', 540, 240, 54, C.ink, C.cyan, lt > shower ? eob(seg(lt, shower, shower + 0.3)) : 0);
        K.tag('جلد رطب · Damp skin', 800, 1080, 700, 700, 52, lt > damp ? eob(seg(lt, damp, damp + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + shower, 'bubbles', { dur: 1.2, gain: 0.5 }); cue(st + now, 'slide', { dur: 0.7, gain: 0.6 }); cue(st + damp, 'pop');
  }

  // ── S4 · زقزوق: thick cream or light lotion? ───────────────────────────
  {
    const st = cut(4), thick = Wd('ثقيلا', 4) - st, light = Wd('خفيفا', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'jar vs bottle bounce on their words',
      draw(lt) {
        K.room();
        K.man({ x: 540, y: 940, s: 0.9, arm: K.ARM.point, finger: Math.sin(lt * 9) * 0.3, eyes: 'n', brow: 0.6, mouth: 'smile' });
        const b1 = lt > thick ? Math.abs(Math.sin((lt - thick) * 9)) * 26 * clamp(1 - (lt - thick) * 0.8) : 0;
        const b2 = lt > light ? Math.abs(Math.sin((lt - light) * 9)) * 26 * clamp(1 - (lt - light) * 0.8) : 0;
        K.creamJar(280, 640 - b1, 1.15, 0.4);
        K.lotionBottle(800, 640 - b2, 1.1);
        K.pill('كريم ثقيل · Rich cream', 280, 400, 50, C.ink, C.white, lt > thick ? eob(seg(lt, thick, thick + 0.3)) : 0);
        K.pill('لوشن خفيف · Light lotion', 800, 400, 50, C.ink, C.white, lt > light ? eob(seg(lt, light, light + 0.3)) : 0);
        if (lt > light) bigText('؟', 540, 300, 170, C.yellow, 0.08, eob(seg(lt, light, light + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + thick, 'boing', { gain: 0.5 }); cue(st + light, 'boing', { gain: 0.55 });
  }

  // ── S5 · doctor: dry→rich, oily→light, fragrance-free ──────────────────
  {
    const st = cut(5), rich = Wd('غنيا', 5) - st, lotion = Wd('لوشن', 5) - st, scent = Wd('عطر', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'dry skin rich cream, oily light lotion, X on عطر',
      draw(lt) {
        bg();
        K.skinLayers(290, 560, 0.52, { film: eio(seg(lt, rich, rich + 0.6)), evap: 0.9, water: 0.45, t: lt });
        K.creamJar(290, 900, 0.95, 0.3);
        K.pill('جاف · Dry', 290, 300, 52, C.ink, C.yellow, eob(seg(lt, 0.1, 0.4)));
        K.skinLayers(790, 560, 0.52, { film: eio(seg(lt, lotion, lotion + 0.6)) * 0.5, evap: 0.4, water: 1, t: lt });
        if (lt > lotion) for (let i = 0; i < 3; i++) K.drop(700 + i * 90, 430, 0.8, '#E8C95A');
        K.lotionBottle(790, 900, 0.95);
        K.pill('دهني · Oily', 790, 300, 52, C.ink, C.cyan, lt > lotion ? eob(seg(lt, lotion, lotion + 0.3)) : 0);
        K.pill('عطر', 540, 1140, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        if (lt > scent) { const p = seg(lt, scent, scent + 0.2); K.redX(540, 1140, lerp(0.65, 0.3, eo(p)), clamp(p * 3)); K.pill('بلا عطر · Fragrance-free', 540, 1010, 50, C.ink, C.yellow, eob(seg(lt, scent, scent + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + rich, 'pop'); cue(st + lotion, 'pop'); cue(st + scent + 0.08, 'slam', { gain: 0.65 });
  }

  // ── S6 · زقزوق: rub hard until it vanishes? ────────────────────────────
  {
    const st = cut(6), hard = Wd('بقوة', 6) - st, gone = Wd('تماما', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'hand rubs fast on بقوة, ؟ on تماما',
      draw(lt) {
        K.room();
        K.man({ x: 350, y: 850, s: 1.02, arm: K.ARM.hip, eyes: lt > gone ? 'wide' : 'n', brow: lt > gone ? 1 : 0.4, mouth: lt > gone ? 'o' : 'flat', frown: lt > hard, look: 1 });
        K.skinLayers(760, 720, 0.66, { film: 0.5, evap: 0.4, water: 0.8, red: eio(seg(lt, hard, gone)) * 0.5, t: lt });
        const sp = lt > hard ? 13 : 5, r = lt > hard ? 46 : 22;
        K.flatHand(760 + Math.cos(lt * sp) * r, 600 + Math.sin(lt * sp) * r * 0.6, 0.95, 0.4);
        if (lt > hard) K.speedLines(760, 600, clamp((lt - hard) * 2));
        if (lt > gone) bigText('؟', 350, 340, 190, C.yellow, -0.08, eob(seg(lt, gone, gone + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + hard, 'slide', { dur: 0.8, gain: 0.6 }); cue(st + gone, 'boing', { gain: 0.55 });
  }

  // ── S7 · doctor: thin gentle layer; harsh rubbing irritates ────────────
  {
    const st = cut(7), thin = Wd('رقيقة', 7) - st, harsh = Wd('العنيف', 7) - st, irrit = Wd('يهيج', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'gentle film, then red irritation on يهيج',
      draw(lt) {
        bg();
        const red = eio(seg(lt, irrit, irrit + 0.7));
        K.skinLayers(540, 780, 1.0, { film: eio(seg(lt, thin, thin + 0.7)) * 0.55, evap: 0.5, water: 0.95, red, t: lt });
        const sp = lt > harsh ? 14 : 3.5, r = lt > harsh ? 52 : 20;
        K.flatHand(540 + Math.cos(lt * sp) * r, 520 + Math.sin(lt * sp) * r * 0.5, 1.05, 0.35);
        K.pill('طبقة رقيقة · Thin layer', 540, 300, 56, C.ink, C.yellow, lt > thin ? eob(seg(lt, thin, thin + 0.3)) : 0);
        if (lt > irrit) { K.warning(850, 320, 0.8 * eob(seg(lt, irrit, irrit + 0.3))); K.pill('يهيج الجلد · Irritates', 540, 1100, 54, C.red, C.white, eob(seg(lt, irrit, irrit + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + thin, 'pop'); cue(st + harsh, 'slide', { dur: 0.7, gain: 0.6 }); cue(st + irrit, 'alarm', { dur: 0.8, gain: 0.5 });
  }

  // ── S8 · زقزوق: itch and redness after cream? ──────────────────────────
  {
    const st = cut(8), itch = Wd('حكة', 8) - st, redw = Wd('واحمرار', 8) - st, cream = Wd('الكريم', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'red patch grows, jar questioned',
      draw(lt) {
        K.room();
        K.man({ x: 360, y: 850, s: 1.02, arm: K.ARM.hip, armL: K.ARM.hip, eyes: lt > itch ? 'wide' : 'n', brow: lt > itch ? 1 : 0.4, mouth: lt > itch ? 'o' : 'flat', frown: lt > itch, look: 1 });
        K.skinLayers(770, 700, 0.64, { film: 0.4, evap: 0.5, water: 0.8, red: eio(seg(lt, redw, redw + 0.8)), t: lt });
        if (lt > itch) K.flatHand(770 + Math.cos(lt * 12) * 30, 580 + Math.sin(lt * 12) * 16, 0.9, 0.5);
        K.creamJar(770, 1010, 0.85, 0);
        if (lt > cream) { bigText('؟', 770, 880, 150, C.yellow, 0.1, eob(seg(lt, cream, cream + 0.25))); K.warning(360, 330, 0.8 * eob(seg(lt, cream, cream + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + itch, 'pop'); cue(st + redw, 'alarm', { dur: 0.7, gain: 0.45 }); cue(st + cream, 'boing', { gain: 0.5 });
  }

  // ── S9 · doctor: possible allergy — stop it, see dermatology ───────────
  {
    const st = cut(9), allergy = Wd('حساسية', 9) - st, stop = Wd('أوقفه', 9) - st, derm = Wd('الجلدية', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'allergy pill, jar crossed, clinic cross',
      draw(lt) {
        bg();
        K.skinLayers(420, 700, 0.72, { film: 0.4, evap: 0.5, water: 0.8, red: 0.9, t: lt });
        K.pill('حساسية · Allergy', 420, 320, 56, C.red, C.white, lt > allergy ? eob(seg(lt, allergy, allergy + 0.3)) : 0);
        K.creamJar(800, 760, 1.0, 0);
        if (lt > stop) { const p = seg(lt, stop, stop + 0.2); K.redX(800, 760, lerp(0.85, 0.4, eo(p)), clamp(p * 3)); }
        if (lt > derm) { K.clinicCross(800, 330, 0.85, eob(seg(lt, derm, derm + 0.3))); K.pill('راجع الجلدية · Dermatology', 540, 1100, 54, C.ink, C.white, eob(seg(lt, derm, derm + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + allergy, 'pop'); cue(st + stop + 0.08, 'slam', { gain: 0.7 }); cue(st + derm, 'pop');
  }

  // ── S10 · زقزوق conclusion ─────────────────────────────────────────────
  {
    const st = cut(10), locked = Wd('محبوس', 10) - st, calm = Wd('هادئة', 10) - st, rub = Wd('فرك', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'calm sealed skin, no magic no rubbing',
      draw(lt) {
        K.room();
        K.man({ x: 350, y: 850, s: 1.02, arm: K.ARM.wave, eyes: 'n', brow: 0.2, mouth: 'grin' });
        K.skinLayers(770, 720, 0.66, { film: eio(seg(lt, locked, locked + 0.6)), evap: 0.6, water: 1, t: lt });
        K.pill('ماء محبوس · Water locked', 770, 330, 52, C.ink, C.cyan, lt > locked ? eob(seg(lt, locked, locked + 0.3)) : 0);
        K.pill('بشرة هادئة · Calm skin', 350, 300, 52, C.ink, C.yellow, lt > calm ? eob(seg(lt, calm, calm + 0.3)) : 0);
        if (lt > rub) { K.pill('سحر وفرك', 770, 1030, 54, C.ink, C.white, eob(seg(lt, rub - 0.4, rub))); const p = seg(lt, rub, rub + 0.2); K.redX(770, 1030, lerp(0.65, 0.3, eo(p)), clamp(p * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + locked, 'pop'); cue(st + calm, 'pop'); cue(st + rub + 0.08, 'slam', { gain: 0.6 });
  }

  // ── S11 · doctor summary pills ─────────────────────────────────────────
  {
    const st = cut(11);
    const facts = [['رطب بعد الحمام · After shower', Wd('الحمام', 11) - st], ['احبس الماء · Lock water', Wd('الماء', 11) - st], ['بذكاء · Smartly', Wd('بذكاء', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three fact pills build on their words',
      draw(lt) {
        bg();
        K.skinLayers(540, 440, 0.58, { film: 0.8, evap: 0.5, water: 1, t: lt });
        K.tag('المرطب · Moisturizer', 540, 215, 560, 330, 52, eob(seg(lt, 0.15, 0.45)));
        facts.forEach(([txt, at], i) => {
          const last = i === 2;
          K.pill(txt, 540, 730 + i * 150, last ? 62 : 56, last ? C.red : C.ink, last ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // ── S12 · brand end card ───────────────────────────────────────────────
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, follow = Wd('وتابع', 12) - st, cases = Wd('حالات', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('البايو', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.creamJar(540, 500, 1.1, 0.5);
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 830, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > follow) K.pill('قناة ميد برو', 540, 960, 62, C.white, C.ink, eob(seg(lt, follow, follow + 0.3)));
        if (lt > cases) { K.pill('حالات أغرب', 540, 1070, 56, C.cyan, C.ink, eob(seg(lt, cases, cases + 0.3))); K.burst(540, 500, 2.4, clamp(1 - (lt - cases) * 1.2)); }
        if (lt > app) bigText('تطبيق ميد برو', 540, 1180, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
        if (lt > bio) K.pill('الرابط بالبايو', 540, 1300, 58, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + follow, 'pop', { gain: 0.7 }); cue(st + cases, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + app, 'pop'); cue(st + bio, 'pop', { gain: 0.8 });
  }

  return { shots: S, cues: CUES };
}
