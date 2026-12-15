// g583 artistic swimming — Inside Out. Cast: زقزوق (F) · بطلة الماء (object, F) · دكتور ميدبرو (M).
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
  const poolBg = (t) => { ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900); ctx.fillStyle = C.white; ctx.globalAlpha = 0.85; ctx.fillRect(-300, 520, W + 600, 90); ctx.globalAlpha = 1; K.poolWater(610, t, 1000); };

  // S0 hook: synchronized swimmers above water
  {
    const st = cut(0), sync = Wd('بتناسق', 0) - st, arena = Wd('حلبة', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'two swimmers synchronized, sparkle on بتناسق',
      draw(lt, d, t) {
        poolBg(t);
        K.swimmer(350, 610, 0.92, { kick: lt, armUp: eio(seg(lt, 0.2, 0.9)) });
        K.swimmer(730, 610, 0.92, { kick: lt, armUp: eio(seg(lt, 0.35, 1.05)) });
        if (lt > sync) { K.burst(540, 330, 2.8, clamp(1 - (lt - sync) * 1.2)); K.pill('تناسق مذهل', 540, 250, 62, C.ink, C.yellow, eob(seg(lt, sync, sync + 0.3))); }
        if (lt > arena) K.pill('حلبة ميد برو', 540, 1150, 58, C.ink, C.white, eob(seg(lt, arena, arena + 0.3)));
      } });
    cue(st + 0.3, 'bubbles', { dur: 1.2, gain: 0.5 }); cue(st + sync, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + arena, 'pop');
  }
  // S1 object intro: dance + swim + breath-hold icons
  {
    const st = cut(1), dance = Wd('أرقص', 1) - st, breath = Wd('نفسي', 1) - st, one = Wd('واحد', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'champion hero, breath bubbles on نفسي',
      draw(lt, d, t) {
        poolBg(t);
        K.swimmer(540, 620, 1.15, { kick: lt, armUp: 1 });
        K.tag('بطلة الماء · CHAMPION', 540, 230, 540, 330, 50, eob(seg(lt, 0.2, 0.5)));
        if (lt > dance) K.pill('أرقص وأسبح', 540, 1020, 58, C.ink, C.white, eob(seg(lt, dance, dance + 0.3)));
        if (lt > breath) for (let i = 0; i < 4; i++) K.drop(640 + i * 46, lerp(520, 300, clamp((lt - breath - i * 0.2) / 1.0)), 0.4, C.cyan, 0.85);
        K.pill('رقص + سباحة + حبس نفس', 540, 1120, 52, C.ink, C.yellow, lt > one ? eob(seg(lt, one, one + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + dance, 'pop', { gain: 0.7 }); cue(st + breath, 'inhale', { dur: 0.9, gain: 0.6 }); cue(st + one, 'pop');
  }
  // S2 looks easy?
  {
    const st = cut(2), easy = Wd('سهلة', 2) - st, grace = Wd('رشيقة', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'Zaqzouq unimpressed: just a smile?',
      draw(lt, d, t) {
        poolBg(t);
        K.swimmer(360, 610, 0.9, { kick: lt, armUp: 1 });
        zaq(820, 760, 0.95, { mouth: 'smirk', brow: 0.4, look: -1 });
        K.pill('سهلة؟', 360, 300, 66, C.ink, C.yellow, lt > easy ? eob(seg(lt, easy, easy + 0.3)) : 0);
        if (lt > grace) bigText('؟', 820, 380, 170, C.yellow, 0.08, eob(seg(lt, grace, grace + 0.25)));
        K.pill('ابتسامة فقط؟', 730, 1140, 56, C.ink, C.white, lt > grace ? eob(seg(lt, grace, grace + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + easy, 'pop'); cue(st + grace, 'boing', { gain: 0.5 });
  }
  // S3 doctor: underwater sculling, x-ray legs
  {
    const st = cut(3), under = Wd('الماء', 3) - st, scull = Wd('تجدف', 3) - st, floorW = Wd('القاع', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray swimmer sculling underwater, floor crossed out',
      draw(lt, d, t) {
        K.xray(t);
        K.swimmer(540, 560, 1.05, { kick: lt * 1.3, armUp: 0, xray: true });
        K.tag('تجديف خفي · SCULLING', 540, 220, 540, 420, 50, lt > scull ? eob(seg(lt, scull, scull + 0.3)) : 0);
        K.pill('تحت الماء', 540, 330, 56, C.cyan, C.ink, lt > under ? eob(seg(lt, under, under + 0.3)) : 0);
        ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.5; ctx.fillRect(-300, 1010, W + 600, 14); ctx.globalAlpha = 1;
        K.pill('بلا لمس القاع', 540, 1100, 60, C.yellow, C.ink, lt > floorW ? eob(seg(lt, floorW, floorW + 0.3)) : 0);
        if (lt > scull + 1.4) K.burst(700, 700, 1.8, clamp(1 - (lt - scull - 1.4) * 1.2));
        if (lt > floorW) K.redX(270, 1010, 0.34, clamp((lt - floorW) * 4));
      } });
    cue(st, 'whoosh'); cue(st + under, 'pop', { gain: 0.7 }); cue(st + scull, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + floorW, 'pop');
  }
  // S4 how long upside down? inverted swimmer + stopwatch
  {
    const st = cut(4), hold = Wd('تحبسين', 4) - st, inv = Wd('مقلوبة', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'inverted legs-up pose, stopwatch spins',
      draw(lt, d, t) {
        poolBg(t);
        ctx.save(); ctx.translate(420, 700); ctx.rotate(Math.PI); K.swimmer(0, 0, 0.95, { kick: lt, armUp: 0.4 }); ctx.restore();
        K.stopwatch(810, 520, 0.72, lt * 6);
        K.pill('مقلوبة!', 420, 300, 62, C.ink, C.yellow, lt > inv ? eob(seg(lt, inv, inv + 0.3)) : 0);
        if (lt > hold) bigText('؟', 810, 250, 160, C.yellow, -0.08, eob(seg(lt, hold, hold + 0.25)));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 3; i++) cue(st + 0.5 + i * 0.6, 'tock', { gain: 0.6 }); cue(st + inv, 'pop');
  }
  // S5 long seconds, years of training: lungs x-ray + calendar
  {
    const st = cut(5), secs = Wd('ثوان', 5) - st, precise = Wd('دقيقة', 5) - st, years = Wd('سنين', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], zoom: 0.18, note: 'lungs hold air, calendar years of training',
      draw(lt, d, t) {
        K.xray(t);
        K.lungs(420, 680, 1.05, 1 - 0.25 * eio(seg(lt, secs, years + 0.5)));
        K.tag('الرئتان · LUNGS', 420, 280, 420, 480, 54, eob(seg(lt, 0.2, 0.5)));
        K.pill('ثوانٍ طويلة', 420, 1030, 60, C.yellow, C.ink, lt > secs ? eob(seg(lt, secs, secs + 0.3)) : 0);
        if (lt > precise) K.pill('حركات دقيقة', 420, 1130, 56, C.ink, C.white, eob(seg(lt, precise, precise + 0.3)));
        if (lt > years) { K.calendar(830, 640, 0.5, '10', 'YEARS'); K.pill('تدريب سنين', 830, 970, 56, C.ink, C.white, eob(seg(lt, years, years + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + secs, 'inhale', { dur: 1.0, gain: 0.5 }); cue(st + precise, 'pop', { gain: 0.7 }); cue(st + years, 'thud', { gain: 0.6 });
  }
  // S6 synchronization how?
  {
    const st = cut(6), sync = Wd('والتزامن', 6) - st, how = Wd('يضبط', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'team of three slightly off-sync',
      draw(lt, d, t) {
        poolBg(t);
        K.swimmer(240, 610, 0.8, { kick: lt, armUp: 1 });
        K.swimmer(540, 610, 0.8, { kick: lt + 0.25, armUp: 1 });
        K.swimmer(840, 610, 0.8, { kick: lt - 0.2, armUp: 1 });
        K.pill('التزامن؟', 540, 280, 64, C.ink, C.yellow, lt > sync ? eob(seg(lt, sync, sync + 0.3)) : 0);
        if (lt > how) bigText('؟', 540, 430, 170, C.yellow, 0.06, eob(seg(lt, how, how + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sync, 'pop'); cue(st + how, 'boing', { gain: 0.5 });
  }
  // S7 rhythm + counting + daily training
  {
    const st = cut(7), music = Wd('موسيقى', 7) - st, count = Wd('وعد', 7) - st, daily = Wd('يومي', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'team locks into sync on the beat',
      draw(lt, d, t) {
        poolBg(t);
        const lock = eio(seg(lt, music, count + 0.5));
        K.swimmer(240, 610, 0.8, { kick: lt * (1 + lock * 0.0), armUp: 1 });
        K.swimmer(540, 610, 0.8, { kick: lt + 0.25 * (1 - lock), armUp: 1 });
        K.swimmer(840, 610, 0.8, { kick: lt - 0.2 * (1 - lock), armUp: 1 });
        if (lt > music) for (let i = 0; i < 4; i++) { const bx = 240 + i * 200; bigText('♪', bx, 300 + Math.sin(lt * 4 + i) * 16, 90, C.yellow, 0, eob(seg(lt, music + i * 0.15, music + i * 0.15 + 0.3))); }
        K.pill('عدّ داخلي', 540, 1050, 60, C.ink, C.white, lt > count ? eob(seg(lt, count, count + 0.3)) : 0);
        if (lt > daily) K.checkMark(540, 460, 0.9, clamp((lt - daily) * 4));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + music + i * 0.4, 'tock', { gain: 0.7 }); cue(st + daily, 'pop');
  }
  // S8 muscles nonstop?
  {
    const st = cut(8), musc = Wd('عضلاتك', 8) - st, stop = Wd('توقف', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'muscle highlights pulse on swimmer',
      draw(lt, d, t) {
        poolBg(t);
        K.swimmer(400, 610, 1.0, { kick: lt * 1.4, armUp: 0.2 });
        if (lt > musc) for (const [mx, my] of [[340, 470], [460, 470], [360, 820], [445, 820], [400, 600]]) K.burst(mx, my, 1.0, 0.5 + 0.5 * Math.sin(lt * 8 + mx));
        zaq(830, 780, 0.9, { eyes: 'wide', mouth: 'o', brow: 1, look: -1 });
        K.pill('بلا توقف؟', 830, 1060, 58, C.ink, C.yellow, lt > stop ? eob(seg(lt, stop, stop + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + musc, 'pop'); cue(st + stop, 'boing', { gain: 0.5 });
  }
  // S9 legs+arms+core, endurance: x-ray full body
  {
    const st = cut(9), legs = Wd('ساقان', 9) - st, core = Wd('وجذع', 9) - st, endur = Wd('تحمل', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray swimmer: legs, arms, core tags land in turn',
      draw(lt, d, t) {
        K.xray(t);
        K.swimmer(540, 580, 1.02, { kick: lt * 1.2, armUp: 0.3, xray: true });
        K.tag('ساقان', 250, 900, 470, 800, 54, lt > legs ? eob(seg(lt, legs, legs + 0.3)) : 0);
        K.tag('ذراعان', 830, 500, 660, 470, 54, lt > legs + 0.4 ? eob(seg(lt, legs + 0.4, legs + 0.7)) : 0);
        K.tag('جذع · CORE', 830, 760, 590, 620, 50, lt > core ? eob(seg(lt, core, core + 0.3)) : 0);
        K.pill('تحمل عالٍ', 540, 1100, 62, C.yellow, C.ink, lt > endur ? eob(seg(lt, endur, endur + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + legs, 'pop'); cue(st + core, 'pop', { gain: 0.8 }); cue(st + endur, 'heartbeat', { gain: 0.6 });
  }
  // S10 grace above, power below: split view
  {
    const st = cut(10), above = Wd('الماء', 10) - st, below = Wd('تحته', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'split: grace above waterline, power below',
      draw(lt, d, t) {
        poolBg(t);
        K.swimmer(540, 610, 1.1, { kick: lt * 1.3, armUp: 1 });
        K.pill('رشاقة فوق الماء', 540, 280, 60, C.ink, C.white, lt > above ? eob(seg(lt, above, above + 0.3)) : 0);
        if (lt > below) { K.pill('قوة خفية تحته', 540, 1080, 62, C.yellow, C.ink, eob(seg(lt, below, below + 0.3))); for (const [mx, my] of [[480, 800], [600, 800]]) K.burst(mx, my, 1.2, clamp(1 - (lt - below) * 0.8)); }
      } });
    cue(st, 'whoosh'); cue(st + above, 'pop'); cue(st + below, 'sparkle', { dur: 0.9, gain: 0.6 });
  }
  // S11 verdict: dance hiding iron muscles
  {
    const st = cut(11), hide = Wd('يخفي', 11) - st, iron = Wd('حديد', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'iron-muscle verdict pills build',
      draw(lt, d, t) {
        poolBg(t);
        K.swimmer(540, 600, 1.0, { kick: lt * 1.2, armUp: 1 });
        K.pill('رقص يخفي', 540, 280, 62, C.ink, C.white, lt > hide ? eob(seg(lt, hide, hide + 0.3)) : 0);
        K.pill('عضلات من حديد', 540, 1060, 64, C.red, C.white, lt > iron ? eob(seg(lt, iron, iron + 0.3)) : 0);
        if (lt > iron) K.burst(540, 700, 3.0, clamp(1 - (lt - iron) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + hide, 'pop'); cue(st + iron, 'slam', { gain: 0.6 });
  }
  // S12 end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card with swimmer',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.swimmer(540, 630, 0.95, { kick: lt, armUp: 1 });
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        if (lt > app + 1.2) K.burst(540, 420, 2.6, clamp(1 - (lt - app - 1.2) * 1.2));
        K.pill('Med Pro', 540, 140, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }
  return { shots: S, cues: CUES };
}
