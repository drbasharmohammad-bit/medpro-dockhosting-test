// g594-myth-swim-after-eating — Inside Out. 13 shots, reveals on Wd() word times.
// Cast: دكتور ميدبرو (M) · زقزوق heroine (F). X-ray subject: stomach / cramp leg / real risks.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: heroine waits a full hour by the pool, stopwatch spinning
  {
    const st = cut(0), hour = Wd('ساعة', 0) - st, pool = Wd('المسبح', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 780], note: 'stopwatch spins on ساعة; heroine waits at pool edge',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.stopwatch(320, 560, 0.8, lt * 5);
        K.woman({ x: 780, y: 760, s: 0.95, arm: K.ARM.hip, eyes: 'n', mouth: 'flat', brow: 0.5, look: -1 });
        K.poolWater(t, 1080);
        K.pill('ساعة كاملة!', 320, 960, 60, C.red, C.white, lt > hour ? eob(seg(lt, hour, hour + 0.3)) : 0);
        K.pill('ماء المسبح', 780, 300, 56, C.ink, C.yellow, lt > pool ? eob(seg(lt, pool, pool + 0.3)) : 0);
      } });
    cue(st + hour, 'tock', { gain: 0.8 }); cue(st + hour + 0.5, 'tock', { gain: 0.8 }); cue(st + pool, 'pop');
  }

  // S1 doctor: no evidence food causes drowning (x-ray stomach calm)
  {
    const st = cut(1), ev = Wd('دليل', 1) - st, drown = Wd('غرقا', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray stomach digesting calmly; لا دليل pill, غرق crossed',
      draw(lt, d, t) {
        K.xray(t);
        K.man({ x: 480, y: 760, s: 0.95, xray: true, pulse: 0.35 + 0.2 * Math.sin(lt * 3), mouth: 'smile' });
        K.tag('المعدة · Stomach', 300, 330, 430, 760, 50, lt > ev ? eob(seg(lt, ev, ev + 0.3)) : 0);
        K.pill('لا دليل', 760, 420, 64, C.leaf, C.white, lt > ev ? eob(seg(lt, ev, ev + 0.3)) : 0);
        K.pill('غرق بسبب الأكل', 760, 560, 52, C.ink, C.white, lt > drown - 0.4 ? eob(seg(lt, drown - 0.4, drown - 0.1)) : 0);
        if (lt > drown) { const p = seg(lt, drown, drown + 0.2); K.redX(760, 560, lerp(0.65, 0.3, eo(p)), clamp(p * 3)); }
        K.doctor({ x: 880, y: 1040, s: 0.6, mouth: 'smile' });
      } });
    cue(st, 'whoosh'); cue(st + ev, 'pop'); cue(st + drown + 0.05, 'slam');
  }

  // S2 grandma says wait or cramp
  {
    const st = cut(2), gran = Wd('جدتي', 2) - st, cramp = Wd('تشنجت', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 780], note: 'heroine mimics grandma warning; cramp leg flashes on تشنجت',
      draw(lt) {
        K.room();
        K.woman({ x: 380, y: 880, s: 1.05, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, gran, gran + 0.4))), finger: lt > gran ? -0.3 + Math.sin(lt * 11) * 0.3 : null, eyes: 'wide', brow: 1, mouth: 'o' });
        K.crampLeg(780, 760, 1.15, lt > cramp ? 0.7 + 0.3 * Math.sin(lt * 8) : 0);
        K.pill('انتظر ساعة!', 770, 330, 60, C.red, C.white, lt > gran ? eob(seg(lt, gran, gran + 0.3)) : 0);
        K.pill('تشنج ساقك!', 780, 1050, 56, C.red, C.white, lt > cramp ? eob(seg(lt, cramp, cramp + 0.3)) : 0);
        if (lt > cramp) K.shockLines(770, 560, 170, clamp((lt - cramp) * 5));
      } });
    cue(st, 'whoosh'); cue(st + gran, 'pop'); cue(st + cramp, 'alarm', { dur: 0.7, gain: 0.5 });
  }

  // S3 cramps from effort/cold/dehydration — not a normal meal
  {
    const st = cut(3), cramp = Wd('تشنج', 3) - st, meal = Wd('وجبة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray leg cramp; three cause pills; وجبة عادية crossed',
      draw(lt, d, t) {
        K.xray(t);
        K.crampLeg(400, 740, 1.45, 0.8 + 0.2 * Math.sin(lt * 7));
        K.tag('عضلة الساق · Calf', 400, 300, 400, 520, 50, lt > cramp ? eob(seg(lt, cramp, cramp + 0.3)) : 0);
        const causes = [['جهد · Effort', Wd('جهد', 3) - st], ['برد · Cold', Wd('وبرد', 3) - st], ['جفاف · Dehydration', Wd('وجفاف', 3) - st]];
        causes.forEach(([txt, at], i) => {
          K.pill(txt, 790, 430 + i * 140, 48, C.ink, C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
        K.pill('وجبة عادية', 790, 900, 54, C.ink, C.white, lt > meal - 0.3 ? eob(seg(lt, meal - 0.3, meal)) : 0);
        if (lt > meal + 0.3) { const p = seg(lt, meal + 0.3, meal + 0.5); K.redX(790, 900, lerp(0.6, 0.28, eo(p)), clamp(p * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + cramp, 'pop'); cue(st + meal + 0.35, 'slam');
  }

  // S4 swim right after a heavy feast then?
  {
    const st = cut(4), feast = Wd('وليمة', 4) - st, imm = Wd('مباشرة', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 780], note: 'heroine with full belly at pool edge, ؟ on مباشرة',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.woman({ x: 420, y: 760, s: 1.0, eyes: 'wide', brow: 0.8, mouth: 'o' });
        ctx.save(); ctx.globalAlpha = eio(seg(lt, feast, feast + 0.5)); ctx.fillStyle = C.pink;
        ctx.beginPath(); ctx.ellipse(420, 880, 95, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        K.poolWater(t, 1080);
        K.swimmer(800, 1010, 0.9, lt * 0.5, false);
        if (lt > imm) bigText('؟', 420, 330, 170, C.yellow, -0.08, eob(seg(lt, imm, imm + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + feast, 'plop'); cue(st + imm, 'boing', { gain: 0.5 });
  }

  // S5 heaviness/nausea — lighten meal or wait a little for comfort
  {
    const st = cut(5), heavy = Wd('بثقل', 5) - st, light = Wd('خفف', 5) - st, comfort = Wd('لراحتك', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray full stomach pulses on بثقل, then settles; comfort pill',
      draw(lt, d, t) {
        K.xray(t);
        const full = 1 - eio(seg(lt, light, comfort + 0.4)) * 0.7;
        K.stomach(540, 700, 1.7, full * (0.6 + 0.25 * Math.sin(lt * 4)));
        K.tag('المعدة · Stomach', 540, 300, 500, 580, 54, lt > heavy ? eob(seg(lt, heavy, heavy + 0.3)) : 0);
        K.pill('ثقل وغثيان', 300, 1060, 56, C.red, C.white, lt > heavy ? eob(seg(lt, heavy, heavy + 0.3)) : 0);
        K.pill('خفف أو انتظر قليلًا', 780, 1060, 52, C.leaf, C.white, lt > light ? eob(seg(lt, light, light + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + heavy, 'plop'); cue(st + light, 'pop'); cue(st + comfort, 'sparkle', { dur: 0.8 });
  }

  // S6 what is the real danger then?
  {
    const st = cut(6), danger = Wd('خطر', 6) - st, real = Wd('الحقيقي', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 780], note: 'heroine asks over pool; big ؟ on الحقيقي',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.woman({ x: 540, y: 740, s: 1.0, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, danger, danger + 0.4))), finger: lt > danger ? -0.2 + Math.sin(lt * 10) * 0.2 : null, eyes: 'wide', brow: 1, mouth: 'o' });
        K.poolWater(t, 1080);
        if (lt > real) { bigText('؟', 540, 300, 200, C.yellow, 0.08, eob(seg(lt, real, real + 0.25))); K.burst(540, 300, 2.4, clamp(1 - (lt - real) * 1.3)); }
      } });
    cue(st, 'whoosh'); cue(st + danger, 'pop'); cue(st + real, 'boing', { gain: 0.6 });
  }

  // S7 real risks: alone, alcohol, currents, unknown depth
  {
    const st = cut(7);
    const risks = [['سباحة وحيدًا', Wd('وحيدا', 7) - st], ['كحول', Wd('وكحول', 7) - st], ['تيارات', Wd('وتيارات', 7) - st], ['عمق مجهول', Wd('العمق', 7) - st]];
    add({ id: 'S7', at: st, cam: [540, 760], note: 'four red risk pills build over dark water; lone swimmer',
      draw(lt, d, t) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.poolWater(t, 1150);
        K.swimmer(540, 1080, 0.95, lt * 0.45, true);
        risks.forEach(([txt, at], i) => {
          K.pill(txt, 540, 330 + i * 140, 58, C.red, C.white, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
        K.warning(880, 300, eob(seg(lt, risks[0][1], risks[0][1] + 0.3)));
      } });
    cue(st, 'whoosh'); risks.forEach(([, at]) => cue(st + at, 'alarm', { dur: 0.5, gain: 0.45 }));
  }

  // S8 learn to swim, buddy + lifeguard?
  {
    const st = cut(8), learn = Wd('أتعلم', 8) - st, buddy = Wd('رفيق', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 780], note: 'two swimmers together + lifebuoy on رفيق',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.poolWater(t, 1000);
        K.swimmer(360, 950, 0.95, lt * 0.5, false);
        K.swimmer(640, 950, 0.95, lt * 0.5 + 0.4, false);
        K.lifebuoy(880, 620, eob(seg(lt, buddy, buddy + 0.35)));
        K.pill('رفيق + مراقب', 540, 340, 60, C.leaf, C.white, lt > buddy ? eob(seg(lt, buddy, buddy + 0.3)) : 0);
        K.pill('تعلم السباحة', 540, 500, 54, C.ink, C.yellow, lt > learn ? eob(seg(lt, learn, learn + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + learn, 'pop'); cue(st + buddy, 'sparkle', { dur: 0.9 });
  }

  // S9 real safety, not an hour wait — X over stopwatch
  {
    const st = cut(9), safety = Wd('أمان', 9) - st, wait = Wd('انتظار', 9) - st, ev = Wd('دليل', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'stopwatch crossed on انتظار; أمان حقيقي pill',
      draw(lt) {
        bg();
        K.doctor({ x: 300, y: 920, s: 0.95, mouth: 'smile', brow: 0.2 });
        K.stopwatch(720, 600, 0.85, lt * 4);
        K.pill('انتظار ساعة', 720, 300, 58, C.ink, C.white, lt > wait - 0.3 ? eob(seg(lt, wait - 0.3, wait)) : 0);
        if (lt > ev) { const p = seg(lt, ev, ev + 0.2); K.redX(720, 600, lerp(0.85, 0.4, eo(p)), clamp(p * 3)); }
        K.pill('أمان حقيقي ✓', 720, 1020, 62, C.leaf, C.white, lt > safety ? eob(seg(lt, safety, safety + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + safety, 'pop'); cue(st + ev + 0.05, 'slam');
  }

  // S10 light meal + buddy = safe swim
  {
    const st = cut(10), meal = Wd('وجبة', 10) - st, safe = Wd('آمنة', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 780], note: 'happy pair swimming; safe pill on آمنة',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.poolWater(t, 1020);
        K.swimmer(380, 970, 1.0, lt * 0.55, false);
        K.swimmer(680, 970, 1.0, lt * 0.55 + 0.5, false);
        K.pill('وجبة خفيفة', 380, 420, 56, C.ink, C.yellow, lt > meal ? eob(seg(lt, meal, meal + 0.3)) : 0);
        K.pill('سباحة آمنة ✓', 680, 420, 58, C.leaf, C.white, lt > safe ? eob(seg(lt, safe, safe + 0.3)) : 0);
        if (lt > safe) K.burst(540, 700, 2.2, clamp(1 - (lt - safe) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + meal, 'pop'); cue(st + safe, 'sparkle', { dur: 0.9 });
  }

  // S11 خلاصة
  {
    const st = cut(11);
    const facts = [['خطر حقيقي', Wd('خطر', 11) - st], ['رفيق ومراقب', Wd('حقيقي', 11) - st], ['لا ساعة انتظار', Wd('انتظار', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'fact pills build over lifebuoy',
      draw(lt) {
        bg();
        K.lifebuoy(540, 430, 1.15);
        facts.forEach(([txt, at], i) => {
          K.pill(txt, 540, 720 + i * 150, i === 2 ? 66 : 60, i === 2 ? C.leaf : C.ink, i === 2 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // S12 end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.lifebuoy(540, 500, 1.25);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) {
          bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55)));
        }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
