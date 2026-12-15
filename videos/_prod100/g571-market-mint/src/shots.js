// g571-market-mint — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, explanation lines) · زقزوق (female voice, questioner).
// Subject: mint / menthol / cold receptors (TRPM8), thermometer constant, LES valve.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── S0 · hook: mint in the market, air cools ───────────────────────────
  {
    const st = cut(0), mint = Wd('نعناع', 0) - st, cool = Wd('وتبرد', 0) - st, air = Wd('الهواء', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'mint pops on نعناع, snowflakes drift on وتبرد',
      draw(lt, d, t) {
        K.room();
        const pop = eob(seg(lt, mint, mint + 0.35));
        K.mintPlant(360, 760, 1.15 * pop, Math.sin(lt * 2.2) * 0.04);
        K.man({ x: 790, y: 860, s: 1.02, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, mint, mint + 0.5))), finger: lt > mint ? Math.sin(lt * 9) * 0.25 : null, eyes: lt > cool ? 'wide' : 'n', brow: lt > cool ? 0.8 : 0.2, mouth: lt > cool ? 'o' : 'smile', look: -1 });
        if (lt > cool) for (let i = 0; i < 6; i++) { const ph = (lt * 0.35 + i * 0.17) % 1; K.snowflake(140 + i * 150, 300 + ph * 500, 0.9, clamp((lt - cool) * 2) * (1 - ph * 0.4)); }
        if (lt > air) K.pill('هواء أبرد · Cooler air', 540, 270, 56, C.ink, C.cyan, eob(seg(lt, air, air + 0.3)));
        K.burst(360, 560, 2.0, lt > mint ? clamp(1 - (lt - mint) * 1.6) : 0);
      } });
    cue(st + mint, 'pop'); cue(st + cool, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + air, 'pop', { gain: 0.7 });
  }

  // ── S1 · doctor: menthol tricks cold receptors ─────────────────────────
  {
    const st = cut(1), doc = Wd('ميدبرو', 1) - st, men = Wd('والمنثول', 1) - st, trick = Wd('يخدع', 1) - st, cold = Wd('البرد', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 730], zoom: 0.18, note: 'x-ray mouth, menthol lands, TRPM8 label on البرد',
      draw(lt, d, t) {
        K.xray(t);
        K.mouthCold(540, 740, 1.05, { menthol: eio(seg(lt, men, men + 1.1)), glow: eio(seg(lt, trick, trick + 0.7)), signal: eio(seg(lt, trick + 0.3, trick + 1.0)), t: lt });
        K.pill('دكتور ميدبرو', 540, 225, 56, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
        K.tag('مستقبلات البرد · TRPM8', 540, 330, 560, 800, 56, lt > cold ? eob(seg(lt, cold, cold + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + doc, 'pop', { gain: 0.7 }); cue(st + men, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + trick, 'pop'); cue(st + cold, 'pop');
  }

  // ── S2 · زقزوق asks: does my mouth really cool? ────────────────────────
  {
    const st = cut(2), heat = Wd('حرارة', 2) - st, drop = Wd('تنخفض', 2) - st, mint = Wd('النعناع', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'hero chews mint, thermometer steady, ؟ on تنخفض',
      draw(lt) {
        K.room();
        const chew = lt > mint ? (0.5 + 0.5 * Math.sin(lt * 14)) : 0;
        K.man({ x: 430, y: 850, s: 1.05, arm: K.armPose(K.ARM.down, K.ARM.mouth, eio(seg(lt, mint - 0.3, mint + 0.3))), eyes: lt > drop ? 'wide' : 'n', brow: lt > drop ? 1 : 0.3, mouth: lt > mint ? 'chew' : (lt > drop ? 'o' : 'flat'), chew });
        const wob = lt > drop ? Math.sin(lt * 22) * 0.012 * clamp(1 - (lt - drop) * 0.7) : 0;
        K.thermometer(800, 720, 1.0, 0.62 + wob, '37°');
        K.tag('حرارة الفم · Mouth temp', 800, 330, 800, 500, 52, lt > heat ? eob(seg(lt, heat, heat + 0.3)) : 0);
        if (lt > drop) { bigText('؟', 430, 330, 200, C.yellow, -0.1, eob(seg(lt, drop, drop + 0.25))); K.burst(430, 330, 2.2, clamp(1 - (lt - drop) * 1.5)); }
        if (lt > mint) K.mintLeaf(560, 600, 0.9, 0.6);
      } });
    cue(st, 'whoosh'); cue(st + heat, 'pop'); cue(st + drop, 'boing', { gain: 0.6 }); cue(st + mint, 'gulp', { gain: 0.6 });
  }

  // ── S3 · no — sensation only, temperature unchanged ────────────────────
  {
    const st = cut(3), no = Wd('لا', 3) - st - 0.05, rec = Wd('مستقبلات', 3) - st, heat = Wd('والحرارة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'X slams on لا, receptors glow, 37° steady pill',
      draw(lt, d, t) {
        K.xray(t);
        K.mouthCold(430, 760, 0.92, { glow: eio(seg(lt, rec, rec + 0.6)), menthol: 1, signal: eio(seg(lt, rec + 0.3, rec + 1.0)), t: lt });
        K.pill('حرارة أقل؟', 430, 290, 66, C.ink, C.yellow, eob(seg(lt, 0, 0.3)));
        if (lt > no) { const p = seg(lt, no, no + 0.2); K.redX(430, 290, lerp(0.85, 0.42, eo(p)), clamp(p * 3)); }
        K.thermometer(830, 730, 0.92, 0.62, '37°');
        K.pill('الحرارة ثابتة · 37°C', 830, 290, 50, C.ink, C.white, lt > heat ? eob(seg(lt, heat, heat + 0.3)) : 0);
        K.tag('إحساس فقط · Sensation', 430, 1120, 430, 880, 52, lt > rec ? eob(seg(lt, rec, rec + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + no + 0.08, 'slam'); cue(st + rec, 'pop'); cue(st + heat, 'pop');
  }

  // ── S4 · add it to tea, salad, yogurt? ─────────────────────────────────
  {
    const st = cut(4), tea = Wd('للشاي', 4) - st, sal = Wd('والسلطة', 4) - st, yog = Wd('واللبن', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'tea, salad, yogurt pop in on their words',
      draw(lt) {
        K.room();
        K.man({ x: 540, y: 920, s: 0.92, arm: K.ARM.point, finger: Math.sin(lt * 9) * 0.3, eyes: 'n', brow: 0.5, mouth: 'grin' });
        if (lt > tea) K.teaCup(215, 640, 1.0, lt);
        if (lt > sal) K.saladBowl(540, 560, 1.05);
        if (lt > yog) K.yogurtBowl(865, 640, 1.0);
        K.pill('شاي · Tea', 215, 430, 50, C.ink, C.white, lt > tea ? eob(seg(lt, tea, tea + 0.3)) : 0);
        K.pill('سلطة · Salad', 540, 350, 50, C.ink, C.white, lt > sal ? eob(seg(lt, sal, sal + 0.3)) : 0);
        K.pill('لبن · Yogurt', 865, 430, 50, C.ink, C.white, lt > yog ? eob(seg(lt, yog, yog + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tea, 'pop'); cue(st + sal, 'pop'); cue(st + yog, 'pop');
  }

  // ── S5 · fresh flavour, ~zero calories ─────────────────────────────────
  {
    const st = cut(5), fresh = Wd('منعشة', 5) - st, cal = Wd('وسعرات', 5) - st, zero = Wd('معدومة', 5) - st, tryw = Wd('طازجا', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'calorie meter near zero, fresh leaf on طازجا',
      draw(lt) {
        bg();
        K.mintPlant(540, 560, 1.05, Math.sin(lt * 2.4) * 0.04);
        if (lt > fresh) for (let i = 0; i < 4; i++) K.snowflake(300 + i * 160, 330 + Math.sin(lt * 3 + i) * 18, 0.85, clamp((lt - fresh) * 2));
        K.meterBar(540, 1010, 640, eio(seg(lt, cal, zero + 0.4)) * 0.06, C.yellow);
        K.pill('سعرات شبه معدومة · ~0 kcal', 540, 880, 54, C.ink, C.yellow, lt > zero ? eob(seg(lt, zero, zero + 0.3)) : 0);
        if (lt > tryw) { K.mintLeaf(540, 1130, 1.15, 0.3); K.burst(540, 1130, 2.0, clamp(1 - (lt - tryw) * 1.5)); }
        K.tag('منثول · Menthol', 800, 330, 620, 480, 52, lt > fresh ? eob(seg(lt, fresh, fresh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fresh, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + cal, 'slide', { dur: 0.7, gain: 0.6 }); cue(st + zero, 'pop'); cue(st + tryw, 'pop');
  }

  // ── S6 · زقزوق: what if I have reflux? ────────────────────────────────
  {
    const st = cut(6), ref = Wd('ارتجاع', 6) - st, fit = Wd('يناسبني', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'worried hero, valve warning on ارتجاع',
      draw(lt) {
        K.room();
        K.man({ x: 380, y: 850, s: 1.05, arm: K.ARM.hip, armL: K.ARM.hip, eyes: lt > ref ? 'wide' : 'n', brow: lt > ref ? 1 : 0.4, mouth: lt > ref ? 'o' : 'flat', frown: lt > ref, look: 1 });
        K.stomachValve(770, 720, 0.78, { open: eio(seg(lt, ref, ref + 0.7)) * 0.7, reflux: eio(seg(lt, ref + 0.3, ref + 1.0)), t: lt });
        if (lt > ref) K.warning(770, 330, 0.85 * eob(seg(lt, ref, ref + 0.3)));
        if (lt > fit) bigText('؟', 380, 340, 190, C.yellow, 0.1, eob(seg(lt, fit, fit + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ref, 'alarm', { dur: 0.9, gain: 0.5 }); cue(st + fit, 'boing', { gain: 0.55 });
  }

  // ── S7 · doctor: may relax the LES — reduce & monitor ──────────────────
  {
    const st = cut(7), valve = Wd('صمام', 7) - st, reduce = Wd('فخفف', 7) - st, sym = Wd('أعراضك', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.16, note: 'LES opens on صمام, acid rises, caution pill',
      draw(lt, d, t) {
        K.xray(t);
        K.stomachValve(540, 760, 1.02, { open: eio(seg(lt, valve, valve + 0.8)), reflux: eio(seg(lt, valve + 0.4, valve + 1.4)), t: lt });
        K.tag('صمام المعدة · LES', 250, 300, 505, 610, 54, lt > valve ? eob(seg(lt, valve, valve + 0.3)) : 0);
        K.pill('خفف وراقب · Reduce & monitor', 540, 1140, 54, C.red, C.white, lt > reduce ? eob(seg(lt, reduce, reduce + 0.3)) : 0);
        if (lt > sym) K.warning(850, 320, 0.8 * eob(seg(lt, sym, sym + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + valve, 'pop'); cue(st + valve + 0.5, 'bubbles', { dur: 1.0, gain: 0.5 }); cue(st + reduce, 'pop'); cue(st + sym, 'pop', { gain: 0.7 });
  }

  // ── S8 · زقزوق: dry it for months? ────────────────────────────────────
  {
    const st = cut(8), dry = Wd('أجففه', 8) - st, months = Wd('لأشهر', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'mint bundle hangs, months pill on لأشهر',
      draw(lt) {
        K.room();
        K.man({ x: 330, y: 870, s: 1.0, arm: K.ARM.point, finger: Math.sin(lt * 8) * 0.25, eyes: 'n', brow: 0.6, mouth: 'smile', look: 1 });
        if (lt > dry) K.shadeBundle(730, 640, 1.0, lt);
        K.pill('لأشهر · For months', 730, 1040, 56, C.ink, C.white, lt > months ? eob(seg(lt, months, months + 0.3)) : 0);
        if (lt > months) bigText('؟', 330, 350, 180, C.yellow, -0.08, eob(seg(lt, months, months + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + dry, 'pop'); cue(st + months, 'tock', { gain: 0.7 }); cue(st + months + 0.35, 'tock', { gain: 0.6 });
  }

  // ── S9 · doctor: dry in shade, away from sun ───────────────────────────
  {
    const st = cut(9), shade = Wd('بالظل', 9) - st, sun = Wd('الشمس', 9) - st, keep = Wd('ليحتفظ', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'sun crossed on الشمس, shade bundle glows',
      draw(lt) {
        bg();
        K.sunIcon(250, 420, 1.05, lt);
        if (lt > sun) { const p = seg(lt, sun, sun + 0.2); K.redX(250, 420, lerp(0.8, 0.38, eo(p)), clamp(p * 3)); }
        if (lt > shade) K.shadeBundle(760, 620, 1.05, lt);
        K.pill('جفف بالظل · Dry in shade', 540, 1080, 56, C.ink, C.yellow, lt > keep ? eob(seg(lt, keep, keep + 0.3)) : 0);
        if (lt > keep) K.checkMark(760, 990, 0.9, eob(seg(lt, keep, keep + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + shade, 'pop'); cue(st + sun + 0.08, 'slam', { gain: 0.7 }); cue(st + keep, 'pop');
  }

  // ── S10 · زقزوق conclusion ─────────────────────────────────────────────
  {
    const st = cut(10), cool = Wd('برودة', 10) - st, heat = Wd('حرارة', 10) - st, breath = Wd('النفس', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'relieved hero, three takeaway pills',
      draw(lt) {
        K.room();
        K.man({ x: 400, y: 850, s: 1.05, arm: K.ARM.wave, eyes: 'n', brow: 0.2, mouth: 'grin', look: 0 });
        K.mintPlant(790, 720, 0.95, Math.sin(lt * 2.4) * 0.04);
        K.pill('برودة إحساس · Cool feeling', 400, 300, 52, C.ink, C.cyan, lt > cool ? eob(seg(lt, cool, cool + 0.3)) : 0);
        if (lt > heat) { K.thermometer(790, 1010, 0.62, 0.62, '37°'); K.pill('لا حرارة · Same temp', 790, 1130, 48, C.ink, C.white, eob(seg(lt, heat, heat + 0.3))); }
        if (lt > breath) for (let i = 0; i < 4; i++) K.snowflake(250 + i * 120, 480 + Math.sin(lt * 3 + i) * 16, 0.8, clamp((lt - breath) * 2));
      } });
    cue(st, 'whoosh'); cue(st + cool, 'pop'); cue(st + heat, 'pop'); cue(st + breath, 'sparkle', { dur: 0.9, gain: 0.6 });
  }

  // ── S11 · doctor summary pills ─────────────────────────────────────────
  {
    const st = cut(11);
    const facts = [['نعناع طازج · Fresh mint', Wd('نعناع', 11) - st], ['برودة إحساس · Cool feeling', Wd('برودة', 11) - st], ['خدعة لذيذة · Tasty trick', Wd('خدعة', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three fact pills build on their words',
      draw(lt) {
        bg();
        K.mintPlant(540, 430, 0.72, Math.sin(lt * 2.2) * 0.04);
        K.tag('المنثول · Menthol', 540, 215, 560, 380, 52, eob(seg(lt, 0.15, 0.45)));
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
        K.mintPlant(540, 500, 0.8, Math.sin(lt * 2.2) * 0.04);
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
