// g573-arena-pole-vault — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, explanation lines) · زقزوق (female voice, questioner).
// Subject: pole vault — run energy → elastic pole → height; spine/core close-up; safe landing.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, ell, rr } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const arena = () => { ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900); ctx.fillStyle = '#F4E9D8'; ctx.fillRect(-300, 600, W + 600, H - 300); ell(200, 300, 90, 34, C.white); ell(880, 240, 110, 38, C.white); };

  // ── S0 · hook: زقزوق, long pole, bar in the sky ────────────────────────
  {
    const st = cut(0), pole = Wd('عصا', 0) - st, bar = Wd('عارضة', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'athlete runs in, bar glows on عارضة',
      draw(lt) {
        arena();
        const u = lerp(0.02, 0.26, eio(seg(lt, 0.2, 3.4)));
        K.vaultScene(540, 1080, 1.02, u, { t: lt });
        if (lt > pole) K.burst(300, 700, 1.8, clamp(1 - (lt - pole) * 1.4));
        K.pill('عارضة عالية · High bar', 790, 300, 54, C.ink, C.yellow, lt > bar ? eob(seg(lt, bar, bar + 0.3)) : 0);
        if (lt > bar) K.shockLines(790, 640, 150, clamp((lt - bar) * 2));
      } });
    cue(st + pole, 'pop'); cue(st + bar, 'pop'); cue(st + bar + 0.2, 'boing', { gain: 0.5 });
  }

  // ── S1 · doctor: run speed bends the pole, pole launches you ───────────
  {
    const st = cut(1), doc = Wd('ميدبرو', 1) - st, run = Wd('الركض', 1) - st, bend = Wd('تنحني', 1) - st, launch = Wd('تدفعك', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.14, note: 'plant and bend on تنحني, launch on تدفعك',
      draw(lt) {
        arena();
        const u = lt < bend ? lerp(0.24, 0.44, eio(seg(lt, 0.1, bend))) : lerp(0.44, 0.78, eio(seg(lt, bend, launch + 0.9)));
        K.vaultScene(540, 1080, 1.02, u, { t: lt });
        K.pill('دكتور ميدبرو', 540, 225, 56, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
        if (lt > run) K.speedLines(300, 880, clamp((lt - run) * 2));
        K.tag('العصا تنحني · Pole bends', 335, 360, 560, 700, 48, lt > bend ? eob(seg(lt, bend, bend + 0.3)) : 0);
        if (lt > launch) K.arrow(830, 480, 260, -Math.PI / 2, clamp((lt - launch) * 3));
      } });
    cue(st, 'whoosh'); cue(st + doc, 'pop', { gain: 0.7 }); cue(st + run, 'slide', { dur: 0.8, gain: 0.6 }); cue(st + bend, 'boing', { gain: 0.6 }); cue(st + launch, 'zip', { gain: 0.7 });
  }

  // ── S2 · زقزوق: slow run, pole carries me alone? ───────────────────────
  {
    const st = cut(2), slow = Wd('ببطء', 2) - st, carry = Wd('تحملني', 2) - st, alone = Wd('وحدها', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'slow-motion run, ؟ on وحدها',
      draw(lt) {
        arena();
        const u = lerp(0.02, 0.2, eio(seg(lt, 0.1, 3.2)));
        K.vaultScene(540, 1080, 1.02, u, { t: lt * 0.45 });
        K.pill('العصا تحملني؟', 540, 300, 62, C.ink, C.yellow, lt > carry ? eob(seg(lt, carry, carry + 0.3)) : 0);
        if (lt > alone) { bigText('؟', 540, 480, 180, C.yellow, -0.08, eob(seg(lt, alone, alone + 0.25))); K.burst(540, 480, 2.0, clamp(1 - (lt - alone) * 1.5)); }
        if (lt > slow) K.pill('ببطء · Slowly', 250, 880, 50, C.ink, C.white, eob(seg(lt, slow, slow + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + slow, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + carry, 'pop'); cue(st + alone, 'boing', { gain: 0.55 });
  }

  // ── S3 · doctor: kinetic → elastic → height ────────────────────────────
  {
    const st = cut(3), no = Wd('لا', 3) - st - 0.05, run = Wd('ركضك', 3) - st, elastic = Wd('مرنة', 3) - st, height = Wd('ارتفاع', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'X on لا, energy chain pills build',
      draw(lt) {
        arena();
        const u = lt < elastic ? lerp(0.3, 0.58, eio(seg(lt, run, elastic))) : lerp(0.58, 0.86, eio(seg(lt, elastic, height + 0.6)));
        K.vaultScene(540, 1100, 0.98, u, { t: lt });
        K.pill('العصا وحدها؟', 255, 255, 50, C.ink, C.yellow, eob(seg(lt, 0, 0.3)));
        if (lt > no) { const p = seg(lt, no, no + 0.2); K.redX(255, 255, lerp(0.7, 0.34, eo(p)), clamp(p * 3)); }
        K.pill('طاقة ركض · Kinetic', 255, 395, 48, C.ink, C.cyan, lt > run ? eob(seg(lt, run, run + 0.3)) : 0);
        K.pill('طاقة مرنة · Elastic', 560, 255, 48, C.ink, C.yellow, lt > elastic ? eob(seg(lt, elastic, elastic + 0.3)) : 0);
        K.pill('ارتفاع · Height', 830, 395, 48, C.red, C.white, lt > height ? eob(seg(lt, height, height + 0.3)) : 0);
        if (lt > run) K.arrow(395, 360, 120, -0.35, clamp((lt - run) * 3));
        if (lt > elastic) K.arrow(700, 320, 120, -0.45, clamp((lt - elastic) * 3));
      } });
    cue(st, 'whoosh'); cue(st + no + 0.08, 'slam'); cue(st + run, 'pop'); cue(st + elastic, 'boing', { gain: 0.6 }); cue(st + height, 'zip', { gain: 0.6 });
  }

  // ── S4 · زقزوق: where do my hands go? ──────────────────────────────────
  {
    const st = cut(4), hands = Wd('يدي', 4) - st, pole = Wd('العصا', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 740], zoom: 0.16, note: 'hands grip pole close-up',
      draw(lt) {
        bg();
        ctx.save(); ctx.translate(540, 720); ctx.rotate(0.5);
        rr(-16, -520, 32, 1040, 16); ctx.fillStyle = C.red; ctx.fill(); rr(-7, -520, 14, 1040, 7); ctx.fillStyle = C.yellow; ctx.fill();
        ctx.restore();
        const g1 = eio(seg(lt, hands, hands + 0.5)), g2 = eio(seg(lt, pole, pole + 0.5));
        if (g1 > 0) K.flatHand(lerp(300, 470, g1), lerp(900, 560, g1), 1.1, 0.5);
        if (g2 > 0) K.flatHand(lerp(780, 610, g2), lerp(980, 800, g2), 1.1, 0.5);
        if (lt > hands) bigText('؟', 540, 300, 180, C.yellow, 0.08, eob(seg(lt, hands, hands + 0.25)));
        K.tag('يدان على العصا · Grip', 540, 1080, 540, 700, 52, lt > pole ? eob(seg(lt, pole, pole + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + hands, 'pop'); cue(st + pole, 'pop');
  }

  // ── S5 · doctor: measured grip, precise plant in the box ───────────────
  {
    const st = cut(5), grip = Wd('قبضة', 5) - st, plant = Wd('غرس', 5) - st, box = Wd('الصندوق', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'plant moment, box ring on غرس',
      draw(lt) {
        arena();
        const u = lerp(0.3, 0.5, eio(seg(lt, 0.1, plant + 0.8)));
        K.vaultScene(540, 1080, 1.05, u, { t: lt });
        K.pill('قبضة مدروسة · Grip', 290, 300, 52, C.ink, C.yellow, lt > grip ? eob(seg(lt, grip, grip + 0.3)) : 0);
        if (lt > plant) { ctx.save(); ctx.globalAlpha = clamp((lt - plant) * 2); ctx.beginPath(); ctx.ellipse(510, 1052, 90, 34, 0, 0, Math.PI * 2); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); K.burst(510, 1052, 1.6, clamp(1 - (lt - plant) * 1.5)); }
        K.tag('صندوق الغرس · Plant box', 720, 880, 520, 1040, 48, lt > box ? eob(seg(lt, box, box + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + grip, 'pop'); cue(st + plant, 'thud', { gain: 0.7 }); cue(st + box, 'pop');
  }

  // ── S6 · زقزوق: land on my back anywhere? ──────────────────────────────
  {
    const st = cut(6), back = Wd('ظهري', 6) - st, anywhere = Wd('مكان', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'spine highlighted, danger ؟ on مكان',
      draw(lt, d, t) {
        K.xray(t);
        K.spineClose(400, 720, 0.95, { xray: true, muscle: eio(seg(lt, back, back + 0.5)) * 0.5 });
        K.tag('الظهر · Back', 400, 280, 400, 520, 54, lt > back ? eob(seg(lt, back, back + 0.3)) : 0);
        if (lt > anywhere) {
          ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = C.red; ctx.lineWidth = 10; rr(640, 900, 340, 130, 20); ctx.stroke(); ctx.restore();
          K.warning(810, 700, 0.9 * eob(seg(lt, anywhere, anywhere + 0.3)));
          bigText('؟', 810, 430, 170, C.yellow, 0.1, eob(seg(lt, anywhere, anywhere + 0.25)));
        }
      } });
    cue(st, 'whoosh'); cue(st + back, 'pop'); cue(st + anywhere, 'alarm', { dur: 0.8, gain: 0.5 });
  }

  // ── S7 · doctor: big landing mat, coach watching ───────────────────────
  {
    const st = cut(7), mat = Wd('هبوط', 7) - st, watch = Wd('يراقب', 7) - st, alone = Wd('وحدك', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'safe landing, coach pill, X on وحدك',
      draw(lt) {
        arena();
        const u = lerp(0.84, 1.0, eio(seg(lt, 0.1, mat + 1.0)));
        K.vaultScene(540, 1080, 1.02, u, { t: lt });
        K.pill('وسادة هبوط · Landing mat', 720, 880, 48, C.ink, C.cyan, lt > mat ? eob(seg(lt, mat, mat + 0.3)) : 0);
        if (lt > watch) { K.man({ x: 220, y: 900, s: 0.78, arm: K.ARM.point, finger: 0.2, eyes: 'n', brow: 0.4, mouth: 'smile', look: 1 }); K.pill('مدرب · Coach', 220, 430, 50, C.ink, C.white, eob(seg(lt, watch, watch + 0.3))); }
        K.pill('تجارب وحدك؟', 540, 280, 56, C.ink, C.yellow, eob(seg(lt, 0.2, 0.5)));
        if (lt > alone) { const p = seg(lt, alone, alone + 0.2); K.redX(540, 280, lerp(0.7, 0.34, eo(p)), clamp(p * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + mat, 'thud', { gain: 0.7 }); cue(st + watch, 'pop'); cue(st + alone + 0.08, 'slam', { gain: 0.65 });
  }

  // ── S8 · زقزوق: muscles need strength and speed? ───────────────────────
  {
    const st = cut(8), strength = Wd('قوة', 8) - st, speed = Wd('وسرعة', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'hero flexes, arm then leg muscles glow',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 380, y: 850, s: 1.05, arm: K.ARM.point, armL: K.ARM.hip, eyes: 'n', brow: 0.6, mouth: 'grin', look: 1 });
        K.spineClose(780, 700, 0.8, { xray: false, arms: eio(seg(lt, strength, strength + 0.5)), legs: eio(seg(lt, speed, speed + 0.5)), muscle: 0.3 });
        K.pill('قوة · Strength', 780, 300, 52, C.ink, C.yellow, lt > strength ? eob(seg(lt, strength, strength + 0.3)) : 0);
        if (lt > speed) { K.pill('سرعة · Speed', 780, 1080, 52, C.ink, C.cyan, eob(seg(lt, speed, speed + 0.3))); K.speedLines(700, 980, clamp((lt - speed) * 2)); }
      } });
    cue(st, 'whoosh'); cue(st + strength, 'pop'); cue(st + speed, 'zip', { gain: 0.6 });
  }

  // ── S9 · doctor: fast legs, strong arms, stable core ───────────────────
  {
    const st = cut(9), legs = Wd('سريعتان', 9) - st, arms = Wd('قويتان', 9) - st, core = Wd('ثابت', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], zoom: 0.14, note: 'x-ray spine: legs, arms, core light up',
      draw(lt, d, t) {
        K.xray(t);
        K.spineClose(540, 720, 1.0, { xray: true, legs: eio(seg(lt, legs, legs + 0.5)), arms: eio(seg(lt, arms, arms + 0.5)), muscle: eio(seg(lt, core, core + 0.5)) });
        K.tag('ساقان سريعتان · Legs', 300, 1040, 460, 1040, 48, lt > legs ? eob(seg(lt, legs, legs + 0.3)) : 0);
        K.tag('ذراعان قويتان · Arms', 765, 330, 740, 520, 48, lt > arms ? eob(seg(lt, arms, arms + 0.3)) : 0);
        K.tag('جذع ثابت · Core', 540, 225, 540, 500, 50, lt > core ? eob(seg(lt, core, core + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + legs, 'pop'); cue(st + arms, 'pop'); cue(st + core, 'pop');
  }

  // ── S10 · زقزوق conclusion: physics, speed, timing ─────────────────────
  {
    const st = cut(10), phys = Wd('فيزياء', 10) - st, spd = Wd('وسرعة', 10) - st, tim = Wd('وتوقيت', 10) - st, fly = Wd('نطير', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 740], note: 'full flight over the bar, three pills',
      draw(lt) {
        arena();
        const u = lerp(0.56, 0.93, eio(seg(lt, 0.1, fly + 0.8)));
        K.vaultScene(540, 1080, 1.02, u, { t: lt });
        K.pill('فيزياء · Physics', 230, 320, 46, C.ink, C.cyan, lt > phys ? eob(seg(lt, phys, phys + 0.3)) : 0);
        K.pill('سرعة · Speed', 540, 230, 46, C.ink, C.yellow, lt > spd ? eob(seg(lt, spd, spd + 0.3)) : 0);
        K.pill('توقيت · Timing', 850, 320, 46, C.ink, C.white, lt > tim ? eob(seg(lt, tim, tim + 0.3)) : 0);
        if (lt > fly) K.burst(800, 640, 2.4, clamp(1 - (lt - fly) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + phys, 'pop'); cue(st + spd, 'pop'); cue(st + tim, 'pop'); cue(st + fly, 'sparkle', { dur: 0.9, gain: 0.6 });
  }

  // ── S11 · doctor summary pills ─────────────────────────────────────────
  {
    const st = cut(11);
    const facts = [['طاقة ركض · Run energy', Wd('ركض', 11) - st], ['تتحول · Converts', Wd('تتحول', 11) - st], ['طيران آمن · Safe flight', Wd('آمن', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three fact pills build on their words',
      draw(lt) {
        arena();
        K.vaultScene(540, 640, 0.62, 0.86 + Math.sin(lt * 1.5) * 0.02, { t: lt });
        facts.forEach(([txt, at], i) => {
          const last = i === 2;
          K.pill(txt, 540, 760 + i * 150, last ? 62 : 56, last ? C.red : C.ink, last ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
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
        K.vaultScene(540, 620, 0.66, 0.86, { t: lt });
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 830, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > follow) K.pill('قناة ميد برو', 540, 935, 62, C.white, C.ink, eob(seg(lt, follow, follow + 0.3)));
        if (lt > cases) { K.pill('حالات أغرب', 540, 1030, 56, C.cyan, C.ink, eob(seg(lt, cases, cases + 0.3))); K.burst(800, 500, 2.4, clamp(1 - (lt - cases) * 1.2)); }
        if (lt > app) bigText('تطبيق ميد برو', 540, 1120, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
        if (lt > bio) K.pill('الرابط بالبايو', 540, 1225, 58, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + follow, 'pop', { gain: 0.7 }); cue(st + cases, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + app, 'pop'); cue(st + bio, 'pop', { gain: 0.8 });
  }

  return { shots: S, cues: CUES };
}
