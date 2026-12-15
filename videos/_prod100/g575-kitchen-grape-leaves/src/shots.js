// g575-kitchen-grape-leaves — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, explanation lines) · زقزوق (female voice, questioner).
// Subject: stuffed grape leaves — small rolls, hidden calories; leaf fibre/vitamins; oil drizzle.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, ell } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── S0 · hook: pot of grape leaves simmers with lemon ──────────────────
  {
    const st = cut(0), leaves = Wd('عنب', 0) - st, boil = Wd('يغلي', 0) - st, lemon = Wd('بالليمون', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'pot steams on يغلي, lemon sparkles',
      draw(lt) {
        K.room();
        K.potRolls(470, 780, 1.12, lt, 0);
        K.man({ x: 850, y: 900, s: 0.85, arm: K.ARM.point, finger: Math.sin(lt * 8) * 0.25, eyes: lt > boil ? 'wide' : 'n', brow: lt > boil ? 0.8 : 0.3, mouth: lt > boil ? 'grin' : 'smile', look: -1 });
        K.pill('ورق عنب · Grape leaves', 470, 300, 56, C.ink, C.yellow, lt > leaves ? eob(seg(lt, leaves, leaves + 0.3)) : 0);
        if (lt > lemon) { K.lemonHalf(470, 470, 1.0, 0.3); for (let i = 0; i < 4; i++) K.snowflake(330 + i * 95, 400 + Math.sin(lt * 3 + i) * 12, 0.75, clamp((lt - lemon) * 2)); }
      } });
    cue(st + leaves, 'pop'); cue(st + boil, 'bubbles', { dur: 1.2, gain: 0.5 }); cue(st + lemon, 'sparkle', { dur: 0.9, gain: 0.6 });
  }

  // ── S1 · doctor: rolls stuffed with rice, meat, lemon ──────────────────
  {
    const st = cut(1), doc = Wd('ميدبرو', 1) - st, stuffed = Wd('محشي', 1) - st, rice = Wd('أرزا', 1) - st, lemon = Wd('وليمونا', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.15, note: 'roll cross-section: rice grains on أرزا',
      draw(lt) {
        bg();
        K.grapeRoll(540, 640, 2.0, 0);
        ctx.save(); ctx.translate(540, 640);
        const rg = eio(seg(lt, rice, rice + 0.7));
        if (rg > 0) for (let i = 0; i < 9; i++) { ctx.save(); ctx.globalAlpha = rg; ell(-120 + (i % 5) * 56, -18 + Math.floor(i / 5) * 36, 20, 9, C.white, 0.4); ctx.restore(); }
        ctx.restore();
        K.pill('دكتور ميدبرو', 540, 225, 56, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
        K.tag('حشوة · Filling', 540, 340, 540, 560, 54, lt > stuffed ? eob(seg(lt, stuffed, stuffed + 0.3)) : 0);
        K.pill('أرز · Rice', 345, 900, 52, C.ink, C.white, lt > rice ? eob(seg(lt, rice, rice + 0.3)) : 0);
        K.pill('لحم · Meat', 490, 1020, 48, C.ink, C.white, lt > rice + 0.5 ? eob(seg(lt, rice + 0.5, rice + 0.8)) : 0);
        if (lt > lemon) { K.lemonHalf(800, 885, 1.0, 0.3); K.pill('ليمون · Lemon', 815, 1020, 48, C.ink, C.yellow, eob(seg(lt, lemon, lemon + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + doc, 'pop', { gain: 0.7 }); cue(st + stuffed, 'pop'); cue(st + rice, 'pop'); cue(st + lemon, 'pop');
  }

  // ── S2 · زقزوق: twenty tiny rolls — just an appetizer? ─────────────────
  {
    const st = cut(2), twenty = Wd('عشرون', 2) - st, app = Wd('مقبلات', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'rolls count up on عشرون, ؟ on مقبلات',
      draw(lt) {
        K.room();
        const n = lt > twenty ? Math.min(9, 1 + Math.floor((lt - twenty) * 5)) : 1;
        K.plateRolls(600, 760, 1.05, n, n - 1);
        K.man({ x: 250, y: 1010, s: 0.7, arm: K.ARM.point, eyes: lt > app ? 'wide' : 'n', brow: lt > app ? 1 : 0.4, mouth: lt > app ? 'o' : 'grin', look: 1 });
        K.pill('20 لفّة · 20 rolls', 540, 320, 58, C.ink, C.yellow, lt > twenty ? eob(seg(lt, twenty, twenty + 0.3)) : 0);
        if (lt > app) bigText('؟', 830, 340, 180, C.yellow, 0.08, eob(seg(lt, app, app + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + twenty, 'pop'); cue(st + twenty + 0.4, 'tock', { gain: 0.6 }); cue(st + app, 'boing', { gain: 0.55 });
  }

  // ── S3 · doctor: rice + oil add up — a hidden feast ────────────────────
  {
    const st = cut(3), addup = Wd('يتراكمان', 3) - st, feast = Wd('وليمة', 3) - st, hidden = Wd('خفية', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'calorie meter fills on يتراكمان',
      draw(lt) {
        bg();
        K.plateRolls(540, 560, 1.0, 9, -1);
        K.meterBar(540, 940, 660, eio(seg(lt, addup, feast + 0.3)) * 0.88, C.red);
        K.pill('سعرات · Calories', 540, 810, 54, C.ink, C.white, lt > addup ? eob(seg(lt, addup, addup + 0.3)) : 0);
        K.pill('وليمة خفية · Hidden feast', 540, 1080, 58, C.red, C.white, lt > feast ? eob(seg(lt, feast, feast + 0.3)) : 0);
        if (lt > hidden) K.burst(540, 1080, 2.2, clamp(1 - (lt - hidden) * 1.3));
        K.tag('أرز + زيت · Rice + oil', 540, 300, 540, 480, 52, lt > addup ? eob(seg(lt, addup, addup + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + addup, 'slide', { dur: 0.9, gain: 0.6 }); cue(st + feast, 'pop'); cue(st + hidden, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  // ── S4 · زقزوق: less oil, more vegetables? ────────────────────────────
  {
    const st = cut(4), oil = Wd('الزيت', 4) - st, veg = Wd('الخضار', 4) - st, filling = Wd('الحشوة', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'oil slows, vegetables pop in',
      draw(lt) {
        K.room();
        K.plateRolls(560, 790, 0.95, 6, -1);
        K.oilBottle(700, 480, 0.95, lt > oil ? 0.35 : 1, lt);
        if (lt > veg) K.vegSet(760, 860, 1.0);
        K.man({ x: 230, y: 980, s: 0.72, arm: K.ARM.point, finger: Math.sin(lt * 8) * 0.25, eyes: 'n', brow: 0.5, mouth: 'smile', look: 1 });
        K.pill('زيت أقل · Less oil', 700, 300, 52, C.ink, C.white, lt > oil ? eob(seg(lt, oil, oil + 0.3)) : 0);
        K.pill('خضار أكثر · More veg', 760, 1060, 52, C.ink, C.yellow, lt > veg ? eob(seg(lt, veg, veg + 0.3)) : 0);
        if (lt > filling) bigText('؟', 430, 330, 170, C.yellow, -0.08, eob(seg(lt, filling, filling + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + oil, 'pop'); cue(st + veg, 'pop'); cue(st + filling, 'boing', { gain: 0.5 });
  }

  // ── S5 · doctor: less rice, more veg, lighter calories ─────────────────
  {
    const st = cut(5), less = Wd('أقل', 5) - st, more = Wd('أكثر', 5) - st, cal = Wd('وسعرات', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'rice shrinks, veg grows, meter drops',
      draw(lt) {
        bg();
        const riceU = eio(seg(lt, less, less + 0.6));
        ctx.save(); ctx.translate(300, 620); ctx.scale(1.25 - riceU * 0.4, 1.25 - riceU * 0.4);
        ell(0, 0, 120, 70, C.white); ell(-40, -16, 60, 30, '#EFE9DC'); ell(30, 6, 52, 26, '#EFE9DC'); for (let i = 0; i < 8; i++) ell(-70 + (i % 4) * 44, -26 + Math.floor(i / 4) * 34, 17, 8, '#D9C9A3', 0.4); ctx.restore();
        K.pill('أرز أقل · Less rice', 300, 400, 52, C.ink, C.white, lt > less ? eob(seg(lt, less, less + 0.3)) : 0);
        if (lt > more) K.vegSet(780, 620, 1.15 * eob(seg(lt, more, more + 0.35)));
        K.pill('خضار أكثر · More veg', 780, 400, 52, C.ink, C.yellow, lt > more ? eob(seg(lt, more, more + 0.3)) : 0);
        K.meterBar(540, 980, 660, lerp(0.88, 0.42, eio(seg(lt, cal, cal + 0.8))), C.yellow);
        K.pill('سعرات أخف · Lighter', 540, 850, 56, C.ink, C.cyan, lt > cal ? eob(seg(lt, cal, cal + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + less, 'pop'); cue(st + more, 'pop'); cue(st + cal, 'slide', { dur: 0.8, gain: 0.6 });
  }

  // ── S6 · زقزوق: and the leaf itself — any benefit? ────────────────────
  {
    const st = cut(6), leaf = Wd('والورق', 6) - st, benefit = Wd('فائدة', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 740], note: 'big leaf turns, ؟ on فائدة',
      draw(lt) {
        K.room();
        K.leafFiber(600, 720, 1.05, { glow: 0, t: lt });
        K.man({ x: 270, y: 900, s: 0.82, arm: K.ARM.point, finger: Math.sin(lt * 8) * 0.25, eyes: lt > benefit ? 'wide' : 'n', brow: lt > benefit ? 1 : 0.4, mouth: lt > benefit ? 'o' : 'smile', look: 1 });
        K.tag('ورقة العنب · Grape leaf', 600, 300, 600, 480, 52, lt > leaf ? eob(seg(lt, leaf, leaf + 0.3)) : 0);
        if (lt > benefit) bigText('؟', 270, 380, 180, C.yellow, -0.08, eob(seg(lt, benefit, benefit + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + leaf, 'pop'); cue(st + benefit, 'boing', { gain: 0.5 });
  }

  // ── S7 · doctor: fibre, vitamins, fresh lemon acidity ──────────────────
  {
    const st = cut(7), fiber = Wd('ألياف', 7) - st, vitamins = Wd('وفيتامينات', 7) - st, acid = Wd('حموضة', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.15, note: 'vitamin dots glow, lemon acidity pill',
      draw(lt) {
        bg();
        K.leafFiber(500, 720, 1.1, { glow: eio(seg(lt, vitamins, vitamins + 0.6)), t: lt });
        K.tag('ألياف · Fibre', 260, 320, 440, 600, 54, lt > fiber ? eob(seg(lt, fiber, fiber + 0.3)) : 0);
        K.tag('فيتامينات · Vitamins', 755, 320, 620, 620, 52, lt > vitamins ? eob(seg(lt, vitamins, vitamins + 0.3)) : 0);
        if (lt > acid) { K.lemonHalf(820, 880, 1.1, 0.3); K.pill('حموضة منعشة · Fresh acidity', 540, 1100, 54, C.ink, C.yellow, eob(seg(lt, acid, acid + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + fiber, 'pop'); cue(st + vitamins, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + acid, 'pop');
  }

  // ── S8 · زقزوق: drown the plate in olive oil? ─────────────────────────
  {
    const st = cut(8), drown = Wd('أغرق', 8) - st, olive = Wd('الزيتون', 8) - st, serve = Wd('التقديم', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'oil floods plate, ؟ on التقديم',
      draw(lt) {
        K.room();
        K.plateRolls(600, 800, 1.05, 8, -1);
        K.oilBottle(620, 420, 1.05, lt > drown ? 1 : 0.15, lt);
        if (lt > olive) { ctx.save(); ctx.globalAlpha = 0.5; ell(540, 740, 300, 60, '#E8C95A'); ctx.restore(); }
        K.man({ x: 240, y: 1010, s: 0.7, arm: K.ARM.point, eyes: lt > serve ? 'wide' : 'n', brow: lt > serve ? 1 : 0.5, mouth: lt > serve ? 'o' : 'grin', look: 1 });
        if (lt > serve) { bigText('؟', 540, 300, 180, C.yellow, 0.08, eob(seg(lt, serve, serve + 0.25))); K.warning(860, 330, 0.8 * eob(seg(lt, serve, serve + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + drown, 'bubbles', { dur: 1.0, gain: 0.5 }); cue(st + olive, 'pop'); cue(st + serve, 'boing', { gain: 0.5 });
  }

  // ── S9 · doctor: a light drizzle is enough ─────────────────────────────
  {
    const st = cut(9), drizzle = Wd('رشة', 9) - st, fat = Wd('دهن', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'light drizzle, fat already in filling',
      draw(lt) {
        bg();
        K.plateRolls(470, 800, 1.0, 7, -1);
        K.oilBottle(560, 460, 1.0, lt > drizzle ? 0.3 : 0, lt);
        K.pill('رشة خفيفة · Light drizzle', 540, 300, 56, C.ink, C.yellow, lt > drizzle ? eob(seg(lt, drizzle, drizzle + 0.3)) : 0);
        K.grapeRoll(820, 980, 1.15, 0.1);
        if (lt > fat) for (let i = 0; i < 5; i++) K.drop(770 + i * 26, 950 + (i % 2) * 22, 0.62, '#E8C95A');
        K.tag('دهن بالحشوة · Fat inside', 755, 800, 820, 940, 48, lt > fat ? eob(seg(lt, fat, fat + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + drizzle, 'pop'); cue(st + fat, 'pop');
  }

  // ── S10 · زقزوق conclusion: counted rolls, no-regret feast ─────────────
  {
    const st = cut(10), counted = Wd('محسوبة', 10) - st, more = Wd('أكثر', 10) - st, regret = Wd('ندم', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'rolls counted one by one, feast pill',
      draw(lt) {
        K.room();
        K.man({ x: 300, y: 900, s: 0.85, arm: K.ARM.wave, eyes: 'n', brow: 0.2, mouth: 'grin', look: 1 });
        const hl = lt > counted ? Math.min(6, Math.floor((lt - counted) * 3)) : -1;
        K.plateRolls(660, 740, 1.0, 7, hl);
        if (lt > more) K.vegSet(660, 1010, 0.95);
        K.pill('لفات محسوبة · Counted rolls', 660, 340, 52, C.ink, C.cyan, lt > counted ? eob(seg(lt, counted, counted + 0.3)) : 0);
        K.pill('وليمة بلا ندم · No-regret feast', 540, 1120, 56, C.ink, C.yellow, lt > regret ? eob(seg(lt, regret, regret + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + counted, 'tock', { gain: 0.6 }); cue(st + more, 'pop'); cue(st + regret, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  // ── S11 · doctor summary pills ─────────────────────────────────────────
  {
    const st = cut(11);
    const facts = [['عدّ اللفات · Count rolls', Wd('اللفات', 11) - st], ['خفف الزيت · Less oil', Wd('الزيت', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'verdict pills build on their words',
      draw(lt) {
        bg();
        K.potRolls(540, 480, 0.85, lt, 0);
        K.tag('ورق عنب · Grape leaves', 540, 215, 540, 340, 52, eob(seg(lt, 0.15, 0.45)));
        facts.forEach(([txt, at], i) => {
          const last = i === 1;
          K.pill(txt, 540, 780 + i * 160, last ? 62 : 56, last ? C.red : C.ink, last ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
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
        K.potRolls(540, 520, 0.95, lt, 0);
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 830, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > follow) K.pill('قناة ميد برو', 540, 935, 62, C.white, C.ink, eob(seg(lt, follow, follow + 0.3)));
        if (lt > cases) { K.pill('حالات أغرب', 540, 1030, 56, C.cyan, C.ink, eob(seg(lt, cases, cases + 0.3))); K.burst(540, 520, 2.4, clamp(1 - (lt - cases) * 1.2)); }
        if (lt > app) bigText('تطبيق ميد برو', 540, 1120, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
        if (lt > bio) K.pill('الرابط بالبايو', 540, 1225, 58, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + follow, 'pop', { gain: 0.7 }); cue(st + cases, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + app, 'pop'); cue(st + bio, 'pop', { gain: 0.8 });
  }

  return { shots: S, cues: CUES };
}
