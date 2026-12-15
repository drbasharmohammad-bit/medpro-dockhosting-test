// g597 share lipstick — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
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

  // S0 hook: lipstick passes between friends
  { const st = cut(0), yn = wAt('يتنقل', 0) - st, mh = wAt('محكمة', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'two friends, lipstick arcs between them on يتنقل',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 280, y: 900, s: 0.92, eyes: 'n', brow: 0.2, mouth: 'smile' });
        K.woman({ x: 800, y: 900, s: 0.92, eyes: 'n', brow: 0.2, mouth: 'smile' });
        const k = eio(seg(lt, yn, yn + 1.4));
        const lx = lerp(280, 800, k), ly = 560 - Math.sin(k * Math.PI) * 170;
        K.lipstick(lx, ly, 0.85, Math.sin(k * Math.PI) * 0.5, { germs: 0.5 * k }, t);
        K.pill('محكمة الجسم', 540, 300, 64, C.ink, C.yellow, lt > mh ? eob(seg(lt, mh, mh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + yn, 'slide', { dur: 1.2, gain: 0.5 }); cue(st + mh, 'pop'); }

  // S1 doctor: shared lipstick carries herpes virus
  { const st = cut(1), hr = wAt('الهربس', 1) - st, yn = wAt('ينقل', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 720], zoom: 0.2, note: 'lips + lipstick, virus dots swarm on الهربس',
      draw(lt, d, t) {
        bg();
        K.lips(540, 640, 1.25, { sore: eio(seg(lt, hr, hr + 1.0)) });
        K.lipstick(820, 430, 0.9, 0.5, { germs: eio(seg(lt, yn, yn + 0.8)) }, t);
        K.virusDots(540, 600, 1.0, 5, eio(seg(lt, yn, yn + 0.6)), t);
        K.tag('فيروس الهربس · Herpes virus', 540, 290, 700, 580, 54, lt > hr ? eob(seg(lt, hr, hr + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + yn, 'pop', { gain: 0.6 }); cue(st + hr, 'alarm', { dur: 0.8, gain: 0.4 }); }

  // S2 no visible sore, once is safe?
  { const st = cut(2), qr = wAt('قرح', 2) - st, am = wAt('آمنة', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'heroine shrugs, clean lips, big ? on آمنة',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 400, y: 900, s: 0.98, eyes: 'n', brow: 0.4, mouth: 'smirk' });
        K.lips(790, 560, 0.85, { sore: 0 });
        K.pill('بلا قرح ظاهرة', 790, 300, 56, C.ink, C.white, lt > qr ? eob(seg(lt, qr, qr + 0.3)) : 0);
        if (lt > am) { bigText('؟', 790, 860, 190, C.yellow, -0.08, eob(seg(lt, am, am + 0.25))); K.burst(790, 860, 2.2, clamp(1 - (lt - am) * 1.3)); }
      } });
    cue(st, 'whoosh'); cue(st + qr, 'pop'); cue(st + am, 'boing', { gain: 0.6 }); }

  // S3 herpes can spread with no visible sore
  { const st = cut(3), yn = wAt('ينتقل', 3) - st, qr = wAt('قرحة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 720], note: 'clean lips shed virus dots, tag spreads without sore',
      draw(lt, d, t) {
        bg();
        K.lips(540, 660, 1.3, { sore: 0 });
        K.virusDots(540, 620, 1.15, 6, eio(seg(lt, yn, yn + 0.7)), t);
        K.tag('ينتقل بلا قرحة · No sore needed', 540, 290, 640, 600, 52, lt > qr ? eob(seg(lt, qr, qr + 0.3)) : 0);
        K.pill('أحيانًا', 540, 1080, 62, C.red, C.white, lt > qr ? eob(seg(lt, qr + 0.3, qr + 0.6)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + yn, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + qr, 'pop'); }

  // S4 wipe the surface with a tissue?
  { const st = cut(4), ms = wAt('أمسح', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 720], note: 'tissue wipes lipstick tip back and forth',
      draw(lt, d, t) {
        bg();
        K.lipstick(540, 720, 1.5, 0, { germs: 0.9 }, t);
        const wipe = lt > ms ? Math.sin((lt - ms) * 7) * 120 * clamp(1 - (lt - ms) * 0.25) : 0;
        if (lt > ms) K.tissue(540 + wipe, 470, 0.95, wipe * 0.002);
        K.pill('مسح بمنديل؟', 540, 290, 64, C.ink, C.white, lt > ms ? eob(seg(lt, ms, ms + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ms, 'slide', { dur: 0.9, gain: 0.5 }); }

  // S5 surface wipe does not sterilize; germs stay in cracks
  { const st = cut(5), aq = wAt('يعقم', 5) - st, sh = wAt('الشقوق', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 720], zoom: 0.22, note: 'lipstick macro, germs glow in cracks, red X on لا يعقم',
      draw(lt, d, t) {
        bg();
        K.lipstick(540, 740, 1.7, 0, { germs: 1 }, t);
        K.virusDots(540, 520, 0.9, 4, eio(seg(lt, sh, sh + 0.6)), t);
        K.pill('لا يعقّم', 300, 300, 64, C.red, C.white, lt > aq ? eob(seg(lt, aq, aq + 0.3)) : 0);
        if (lt > aq) K.redX(300, 300, 0.42, clamp((lt - aq) * 3));
        K.tag('الجراثيم في الشقوق · Germs in cracks', 700, 1020, 560, 560, 50, lt > sh ? eob(seg(lt, sh, sh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + aq, 'slam', { gain: 0.6 }); cue(st + sh, 'pop'); }

  // S6 single-use brush
  { const st = cut(6), fr = wAt('فرشاة', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 740], note: 'clean single-use brush pops with shield',
      draw(lt, d, t) {
        bg();
        K.lips(540, 760, 1.1, { sore: 0 });
        if (lt > fr) K.brush(790, 520, 0.95 * eob(seg(lt, fr, fr + 0.3)), 0.5);
        K.shield(270, 480, 0.62, lt > fr ? eob(seg(lt, fr + 0.2, fr + 0.5)) : 0);
        K.pill('فرشاة لمرة واحدة', 540, 290, 62, C.ink, C.yellow, lt > fr ? eob(seg(lt, fr, fr + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fr, 'pop', { gain: 0.6 }); }

  // S7 or a fresh sample for one person
  { const st = cut(7), ay = wAt('عينة', 7) - st, sh = wAt('لشخص', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'shared lipstick crossed, personal one shielded',
      draw(lt, d, t) {
        bg();
        K.lipstick(300, 640, 1.0, -0.15, { germs: 0.8 }, t);
        K.redX(300, 560, 0.55, eio(seg(lt, 0.3, 0.6)));
        K.lipstick(780, 640, 1.0, 0.15, { germs: 0 }, t);
        K.shield(780, 420, 0.6, lt > ay ? eob(seg(lt, ay, ay + 0.3)) : 0);
        K.pill('عينة لشخص واحد', 540, 300, 62, C.ink, C.yellow, lt > sh ? eob(seg(lt, sh, sh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ay, 'pop'); cue(st + sh, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // S8 sharing mascara too?
  { const st = cut(8), ms = wAt('مسكرة', 8) - st, ay = wAt('أيضا', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 740], note: 'mascara + eye, question mark on أيضًا',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 360, y: 920, s: 0.95, eyes: 'n', brow: 0.4, mouth: 'flat' });
        if (lt > ms) K.mascara(760, 620, 1.0 * eob(seg(lt, ms, ms + 0.3)), 0.1);
        K.eye(760, 350, 0.7, { red: 0.15, look: -0.5 });
        if (lt > ay) bigText('؟', 900, 900, 170, C.yellow, 0.08, eob(seg(lt, ay, ay + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ms, 'pop'); cue(st + ay, 'boing', { gain: 0.5 }); }

  // S9 eye infection + bacteria: eye makeup is personal
  { const st = cut(9), il = wAt('التهاب', 9) - st, sh = wAt('شخصي', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 720], zoom: 0.2, note: 'eye turns red, bacteria swarm, personal pill',
      draw(lt, d, t) {
        bg();
        const red = eio(seg(lt, il, il + 1.0));
        K.eye(540, 640, 1.5, { red, look: Math.sin(t * 2) * 0.4 });
        K.bacteriaRods(540, 620, 1.1, 5, eio(seg(lt, il, il + 0.6)), t);
        K.tag('التهاب عين · Eye infection', 540, 290, 540, 560, 54, lt > il ? eob(seg(lt, il, il + 0.3)) : 0);
        K.pill('مكياج العين شخصي', 540, 1080, 62, C.red, C.white, lt > sh ? eob(seg(lt, sh, sh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + il, 'alarm', { dur: 0.7, gain: 0.4 }); cue(st + sh, 'pop'); }

  // S10 court verdict: gavel strikes
  { const st = cut(10), th = wAt('تحكم', 10) - st, mk = wAt('مكياجك', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 740], note: 'gavel strikes on تحكم, shielded lipstick',
      draw(lt, d, t) {
        bg();
        const strike = lt > th ? -0.7 + eio(seg(lt, th, th + 0.22)) * 0.75 : -0.7;
        K.gavel(330, 430, 1.0, strike);
        if (lt > th + 0.2) K.burst(330, 680, 2.0, clamp(1 - (lt - th - 0.2) * 2));
        K.lipstick(790, 700, 1.05, 0.1, { germs: 0 }, t);
        K.shield(790, 450, 0.55, lt > mk ? eob(seg(lt, mk, mk + 0.3)) : 0);
        K.pill('مكياجك لك وحدك', 540, 1080, 64, C.ink, C.yellow, lt > mk ? eob(seg(lt, mk, mk + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + th + 0.18, 'slam', { gain: 0.7 }); cue(st + mk, 'pop'); }

  // S11 verdict: beauty without infection
  { const st = cut(11), jm = wAt('جمال', 11) - st, ad = wAt('عدوى', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 740], note: 'healthy lips + shield, verdict pill',
      draw(lt, d, t) {
        K.room();
        K.woman({ x: 400, y: 900, s: 0.98, eyes: 'n', brow: 0, mouth: 'smile' });
        K.lips(800, 560, 0.9, { sore: 0 });
        K.shield(800, 330, 0.5, lt > jm ? eob(seg(lt, jm, jm + 0.3)) : 0);
        K.pill('جمال بلا عدوى', 540, 1080, 66, C.ink, C.yellow, lt > ad ? eob(seg(lt, ad, ad + 0.3)) : 0);
        if (lt > ad) K.burst(800, 560, 2.2, clamp(1 - (lt - ad) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + jm, 'pop'); cue(st + ad, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S12 brand end card
  { const st = cut(12), sub = wAt('اشتركوا', 12) - st, app = wAt('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card over healthy lips + lipstick',
      draw(lt, d, t) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.lips(440, 500, 0.85, { sore: 0 });
        K.lipstick(800, 520, 0.8, 0.3, { germs: 0 }, t);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
      } });
    cue(st, 'whoosh'); cue(st + sub, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
