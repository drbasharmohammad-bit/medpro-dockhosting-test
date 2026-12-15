// g596 crying voice — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (M) · زقزوق (F, heroine on screen).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const wAt = (w, i) => { try { return Wd(w, i); } catch { return L(i) + 0.8; } };
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: زقزوق crying, voice waves stutter
  { const st = cut(0), hz = wAt('يهتز', 0) - st, bk = wAt('باكيا', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'heroine crying, broken voice waves on يهتز, tears on باكيا',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 540, y: 860, s: 1.08, eyes: 'closed', brow: 0.8, mouth: 'o', frown: true });
        K.tears(540, 560, 1.0, eio(seg(lt, 0.3, 1.0)), t);
        K.voiceWaves(540, 540, 1.15, eio(seg(lt, hz, hz + 0.4)), t, 1);
        if (lt > bk) bigText('؟', 840, 420, 170, C.yellow, 0.1, eob(seg(lt, bk, bk + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + hz, 'boing', { gain: 0.5 }); cue(st + bk, 'pop', { gain: 0.6 }); }

  // S1 doctor: throat muscles tighten (x-ray larynx)
  { const st = cut(1), shd = wAt('يشد', 1) - st, hlk = wAt('حلقك', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 720], zoom: 0.2, note: 'x-ray larynx, muscle bands tighten on يشد',
      draw(lt, d, t) {
        K.xray(t);
        const ten = eio(seg(lt, shd, shd + 1.2));
        K.larynx(540, 700, 1.05, { vib: 0.4 + 0.5 * ten, tension: ten, glow: 0.3 * ten, air: 0.7 }, t);
        K.tag('عضلات الحلق · Throat muscles', 540, 290, 700, 640, 52, lt > hlk ? eob(seg(lt, hlk, hlk + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + shd, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + hlk, 'pop'); }

  // S2 words break apart
  { const st = cut(2), tt = wAt('تتقطع', 2) - st, jm = wAt('جملة', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'heroine, broken waves, pill on تتقطع',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 430, y: 880, s: 1.0, eyes: 'wide', brow: 0.9, mouth: 'o', frown: true });
        K.tears(430, 580, 0.9, 0.8, t);
        K.voiceWaves(430, 560, 1.0, eio(seg(lt, tt, tt + 0.3)), t, 1);
        K.pill('كلماتي تتقطع', 540, 300, 64, C.ink, C.yellow, lt > tt ? eob(seg(lt, tt, tt + 0.3)) : 0);
        if (lt > jm) bigText('؟', 820, 520, 180, C.yellow, -0.08, eob(seg(lt, jm, jm + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tt, 'boing', { gain: 0.6 }); cue(st + jm, 'pop', { gain: 0.5 }); }

  // S3 irregular breathing: lungs stutter
  { const st = cut(3), sh = wAt('شهيق', 3) - st, zf = wAt('وزفير', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 720], note: 'lungs breathe irregularly, inhale/exhale labels',
      draw(lt, d, t) {
        bg();
        K.lungs(540, 700, 1.15, { amp: 0.85, irregular: 1 }, t);
        K.tag('شهيق سريع · Inhale', 300, 300, 400, 520, 52, lt > sh ? eob(seg(lt, sh, sh + 0.3)) : 0);
        K.tag('زفير متقطع · Exhale', 790, 300, 690, 520, 52, lt > zf ? eob(seg(lt, zf, zf + 0.3)) : 0);
        if (lt > sh) K.arrow(400, 430, 150, Math.PI / 2, clamp((lt - sh) * 4));
        if (lt > zf) K.arrow(690, 430, 150, -Math.PI / 2, clamp((lt - zf) * 4));
      } });
    cue(st, 'whoosh'); cue(st + sh, 'pop'); cue(st + zf, 'pop', { gain: 0.7 }); }

  // S4 vocal cords vibrate irregularly (macro)
  { const st = cut(4), sw = wAt('الصوتية', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 720], zoom: 0.25, note: 'larynx macro, folds wobble irregularly, label vocal cords',
      draw(lt, d, t) {
        K.xray(t);
        K.larynx(540, 710, 1.25, { vib: 1, tension: 0.55, glow: 0.5, air: 1 }, t);
        K.tag('الحبال الصوتية · Vocal cords', 540, 290, 540, 700, 54, lt > sw ? eob(seg(lt, sw, sw + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + sw, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // S5 tension changes pitch: note wobbles
  { const st = cut(5), shd = wAt('شدها', 5) - st, ng = wAt('فترتجف', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 720], note: 'fold tension rises, pitch pill trembles',
      draw(lt, d, t) {
        bg();
        const ten = eio(seg(lt, shd, ng + 0.4));
        K.larynx(540, 730, 1.1, { vib: 0.3 + 0.7 * ten, tension: ten, glow: 0.4 * ten, air: 0.8 }, t);
        const trem = lt > ng ? Math.sin(t * 30) * 8 : 0;
        K.pill('ترتجف النغمة', 540 + trem, 300, 66, C.red, C.white, lt > ng ? eob(seg(lt, ng, ng + 0.3)) : 0);
        K.voiceWaves(540, 700, 1.3, eio(seg(lt, ng, ng + 0.4)), t, 1);
      } });
    cue(st, 'whoosh'); cue(st + ng, 'boing', { gain: 0.6 }); }

  // S6 water + slow breathing
  { const st = cut(6), ma = wAt('ماء', 6) - st, bt = wAt('ببطء', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'heroine calms, water glass pops on ماء',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 480, y: 880, s: 1.0, eyes: lt > bt ? 'closed' : 'n', brow: 0.3, mouth: 'flat', frown: lt <= bt });
        K.tears(480, 580, 0.85, 0.6 * (1 - seg(lt, bt, bt + 1.2)), t);
        if (lt > ma) K.waterGlass(800, 760, 0.9 * eob(seg(lt, ma, ma + 0.3)));
        K.pill('تنفس ببطء', 540, 300, 64, C.ink, C.cyan, lt > bt ? eob(seg(lt, bt, bt + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ma, 'plop', { gain: 0.6 }); cue(st + bt, 'pop'); }

  // S7 long slow exhale calms chest + throat
  { const st = cut(7), tw = wAt('طويل', 7) - st, hd = wAt('يهدئ', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 720], note: 'lungs slow down, larynx tension falls, long exhale arrow',
      draw(lt, d, t) {
        bg();
        const calm = eio(seg(lt, hd, hd + 1.6));
        K.lungs(360, 700, 0.85, { amp: 0.7, irregular: 1 - calm, calm }, t);
        K.larynx(770, 700, 0.8, { vib: 1 - calm, tension: 0.7 * (1 - calm), glow: 0.3 * calm, air: 0.6 }, t);
        if (lt > tw) K.arrow(540, 330, 320, 0, clamp((lt - tw) * 3));
        K.tag('زفير طويل · Long exhale', 540, 270, 540, 330, 52, lt > tw ? eob(seg(lt, tw, tw + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tw, 'slide', { dur: 1.2, gain: 0.5 }); cue(st + hd, 'sparkle', { dur: 1.0, gain: 0.5 }); }

  // S8 is crying useful? heart
  { const st = cut(8), mf = wAt('مفيد', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'heroine asks, heart beats on مفيد',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 430, y: 880, s: 1.0, eyes: 'n', brow: 0.5, mouth: 'flat' });
        K.tears(430, 580, 0.8, 0.45, t);
        if (lt > mf) K.heart(800, 560, 0.85 * eob(seg(lt, mf, mf + 0.3)), 0.5 + 0.5 * Math.sin(t * 5));
        if (lt > mf) bigText('؟', 800, 330, 150, C.yellow, 0.08, eob(seg(lt, mf, mf + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + mf, 'pop', { gain: 0.6 }); }

  // S9 honest tears are fine
  { const st = cut(9), dm = wAt('دموع', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'heroine softens, tears sparkle, pill honest tears',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 540, y: 880, s: 1.05, eyes: 'n', brow: 0.1, mouth: 'smile' });
        K.tears(540, 580, 0.9, 0.55, t);
        K.heart(540, 380, 0.6, 0.5 + 0.5 * Math.sin(t * 4));
        K.pill('دموع صادقة', 540, 1120, 66, C.ink, C.yellow, lt > dm ? eob(seg(lt, dm, dm + 0.3)) : 0);
        if (lt > dm) K.burst(540, 380, 2.2, clamp(1 - (lt - dm) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + dm, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // S10 recap: three fact pills
  { const st = cut(10);
    const facts = [['حلق مشدود', wAt('مشدود', 10) - st], ['نفس مضطرب', wAt('مضطرب', 10) - st], ['صوت يروي الحزن', wAt('الحزن', 10) - st]];
    add({ id: 'S10', at: st, cam: [540, 740], note: 'larynx + lungs small, three fact pills build',
      draw(lt, d, t) {
        bg();
        K.larynx(330, 420, 0.62, { vib: 0.6, tension: 0.5, air: 0.7 }, t);
        K.lungs(760, 420, 0.62, { amp: 0.7, irregular: 0.7 }, t);
        facts.forEach(([txt, at], i) => K.pill(txt, 540, 760 + i * 150, 64, i === 2 ? C.red : C.ink, i === 2 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 })); }

  // S11 larynx muscles cry with you — calm glow
  { const st = cut(11), hn = wAt('حنجرة', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 740], note: 'calm glowing larynx, heroine relieved',
      draw(lt, d, t) {
        K.room();
        K.larynx(350, 640, 0.85, { vib: 0.15, tension: 0.15, glow: 0.7, air: 0.5 }, t);
        K.woman({ x: 790, y: 900, s: 0.95, eyes: 'n', brow: 0, mouth: 'smile' });
        K.pill('عضلات حنجرة تبكي معك', 540, 290, 58, C.ink, C.yellow, lt > hn ? eob(seg(lt, hn, hn + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + hn, 'sparkle', { dur: 0.9, gain: 0.5 }); }

  // S12 brand end card
  { const st = cut(12), sub = wAt('اشتركوا', 12) - st, app = wAt('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card over calm larynx',
      draw(lt, d, t) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.larynx(540, 500, 0.7, { vib: 0.1, tension: 0.1, glow: 0.8, air: 0.5 }, t);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
      } });
    cue(st, 'whoosh'); cue(st + sub, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
