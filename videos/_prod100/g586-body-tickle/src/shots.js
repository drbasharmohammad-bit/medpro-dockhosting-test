// g586 tickle neuroscience — Inside Out. 13 shots, Wd() anchors, AR+EN labels.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  { const st = cut(0), laughW = Wd('تضحكنا', 0) - st, hurt = Wd('وتوجعنا', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'heroine tickled by feather, laugh then wince',
      draw(lt) { K.room();
        const wig = Math.sin(lt * 9) * 26;
        K.feather(790 + wig, 700 + Math.sin(lt * 7) * 20, 0.95, 0.7 + Math.sin(lt * 9) * 0.12);
        K.woman({ x: 470, y: 870, s: 1.05, eyes: lt > hurt ? 'closed' : 'wide', brow: lt > hurt ? 0.3 : 1,
          mouth: lt > hurt ? 'flat' : 'grin', frown: lt > hurt, look: 1 });
        if (lt > laughW && lt < hurt + 0.4) K.laugh(720, 430, 1.1, clamp((lt - laughW) * 4));
        K.tag('الزغزغة · TICKLE', 540, 285, 700, 660, 58, eob(seg(lt, 0.25, 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + laughW, 'boing', { gain: 0.6 }); cue(st + hurt, 'pop', { gain: 0.6 }); }

  { const st = cut(1), nerveW = Wd('عصبي', 1) - st, skin = Wd('الجلد', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 730], zoom: 0.2, note: 'xray: skin receptor -> nerve pulse -> brain',
      draw(lt, d, t) { K.xray(t);
        K.man({ x: 330, y: 800, s: 0.95, xray: true, eyes: 'n', mouth: 'smile' });
        K.brain(800, 430, 0.85, eio(seg(lt, nerveW, nerveW + 0.6)));
        K.nerve(470, 560, 760, 470, (lt * 0.45) % 1, eio(seg(lt, skin - 1.0, skin)));
        K.tag('الدماغ · BRAIN', 800, 250, 800, 400, 56, lt > nerveW ? eob(seg(lt, nerveW, nerveW + 0.3)) : 0);
        K.pill('يبدأ من الجلد · SKIN', 330, 1180, 50, C.ink, C.white, lt > skin ? eob(seg(lt, skin, skin + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + nerveW, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + skin, 'pop'); }

  { const st = cut(2), always = Wd('دائمًا', 2) - st, fun = Wd('متعة', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'laugh pill, red X on always',
      draw(lt) { bg();
        K.woman({ x: 540, y: 880, s: 1.0, eyes: 'closed', mouth: 'grin', brow: 0.6 });
        K.pill('ضحك = متعة؟', 540, 300, 74, C.ink, C.yellow, eob(seg(lt, 0.2, 0.5)));
        if (lt > always) { const p = seg(lt, always, always + 0.2); K.redX(540, 300, lerp(1.0, 0.52, eo(p)), clamp(p * 3)); }
        if (lt > fun) bigText('؟', 830, 520, 180, C.yellow, 0.1, eob(seg(lt, fun, fun + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + always + 0.05, 'slam'); cue(st + fun, 'boing', { gain: 0.5 }); }

  { const st = cut(3), touch = Wd('اللمس', 3) - st, alert = Wd('انتباه', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 730], note: 'brain close-up: light touch flagged as alert',
      draw(lt, d, t) { K.xray(t);
        K.brain(540, 640, 1.5, 0.5 + 0.5 * Math.sin(lt * 4));
        K.feather(250, 1050, 0.8, 0.9);
        K.nerve(330, 1000, 470, 760, (lt * 0.5) % 1, eio(seg(lt, touch, touch + 0.4)));
        K.warning(830, 350, lt > alert ? eob(seg(lt, alert, alert + 0.3)) : 0);
        K.tag('لمس خفيف · LIGHT TOUCH', 540, 300, 540, 560, 52, lt > touch ? eob(seg(lt, touch, touch + 0.3)) : 0);
        K.pill('تنبيه! · ALERT', 830, 520, 52, C.red, C.white, lt > alert ? eob(seg(lt, alert, alert + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + touch, 'slide', { dur: 0.8, gain: 0.6 }); cue(st + alert, 'alarm', { dur: 0.8, gain: 0.5 }); }

  { const st = cut(4), self = Wd('نفسنا', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'heroine tickles own side, nothing happens',
      draw(lt) { K.room();
        K.woman({ x: 540, y: 880, s: 1.05, eyes: lt > self ? 'wide' : 'n', mouth: 'flat', brow: lt > self ? 1 : 0.3, look: 1 });
        K.feather(790 + Math.sin(lt * 8) * 18, 900, 0.85, 1.1);
        if (lt > self) { bigText('؟', 540, 320, 200, C.yellow, -0.08, eob(seg(lt, self, self + 0.25))); K.burst(540, 320, 2.0, clamp(1 - (lt - self) * 1.3)); }
        K.pill('أزغزغ نفسي؟', 540, 1180, 56, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + self, 'boing', { gain: 0.6 }); }

  { const st = cut(5), expect = Wd('يتوقع', 5) - st, damp = Wd('فيخفف', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 730], note: 'brain predicts own touch, signal damped',
      draw(lt, d, t) { K.xray(t);
        K.brain(540, 560, 1.35, 0.4);
        const dampK = eio(seg(lt, damp, damp + 1.2));
        K.nerve(300, 1020, 480, 720, (lt * 0.4) % 1, 1 - dampK * 0.75);
        ctx.save(); ctx.globalAlpha = 1 - dampK; K.feather(240, 1080, 0.8, 1.0); ctx.restore();
        K.tag('يتوقع اللمسة · PREDICTS', 540, 290, 540, 500, 52, lt > expect ? eob(seg(lt, expect, expect + 0.3)) : 0);
        K.pill('استجابة أضعف ↓', 540, 1150, 58, C.ink, C.yellow, lt > damp ? eob(seg(lt, damp, damp + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + expect, 'pop'); cue(st + damp, 'slide', { dur: 1.0, gain: 0.5 }); }

  { const st = cut(6), zones = Wd('المناطق', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'where are the sensitive zones?',
      draw(lt) { bg();
        K.man({ x: 540, y: 800, s: 1.0, eyes: 'wide', mouth: 'o', brow: 1 });
        if (lt > zones) { bigText('؟', 240, 380, 150, C.yellow, -0.1, eob(seg(lt, zones, zones + 0.25))); bigText('؟', 840, 380, 150, C.yellow, 0.1, eob(seg(lt, zones + 0.2, zones + 0.45))); }
        K.pill('وين الأكثر حساسية؟', 540, 300, 60, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + zones, 'boing', { gain: 0.5 }); }

  { const st = cut(7), feet = Wd('القدمين', 7) - st, neck = Wd('والرقبة', 7) - st, waist = Wd('والخصر', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], zoom: 0.18, note: 'zone dots: feet, neck/armpits, waist',
      draw(lt) { bg();
        K.man({ x: 540, y: 680, s: 0.85, eyes: 'closed', mouth: 'grin', brow: 0.5 });
        const idx = []; if (lt > feet) idx.push(4, 5); if (lt > neck) idx.push(0, 1, 2); if (lt > waist) idx.push(3);
        if (idx.length) K.zoneDots(540, 680, 0.85, lt, idx);
        K.pill('باطن القدمين · SOLES', 262, 1055, 46, C.ink, C.white, lt > feet ? eob(seg(lt, feet, feet + 0.3)) : 0);
        K.pill('الرقبة والإبطان', 540, 300, 52, C.ink, C.yellow, lt > neck ? eob(seg(lt, neck, neck + 0.3)) : 0);
        K.pill('الخصر · WAIST', 818, 1055, 46, C.ink, C.white, lt > waist ? eob(seg(lt, waist, waist + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + feet, 'pop'); cue(st + neck, 'pop'); cue(st + waist, 'pop'); }

  { const st = cut(8), protect = Wd('تحمي', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'does tickling protect? bug approaches',
      draw(lt) { bg();
        K.man({ x: 420, y: 820, s: 1.0, eyes: 'wide', mouth: 'o', brow: 1, look: 1 });
        const bugX = lerp(920, 680, eio(seg(lt, 0.3, protect + 0.8)));
        K.germ(bugX, 700 + Math.sin(lt * 6) * 16, 1.25, 2);
        K.pill('تحمي الجسم؟ · PROTECT?', 540, 300, 54, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        if (lt > protect) K.shockLines(420, 470, 200, clamp((lt - protect) * 4));
      } });
    cue(st, 'whoosh'); cue(st + protect, 'alarm', { dur: 0.7, gain: 0.45 }); }

  { const st = cut(9), att = Wd('الانتباه', 9) - st, notFull = Wd('ليست', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'alert helps, but not full protection',
      draw(lt) { bg();
        K.man({ x: 360, y: 830, s: 0.98, eyes: 'n', mouth: 'smile' });
        K.shield(760, 640, 1.15, lt > att ? eob(seg(lt, att, att + 0.35)) : 0);
        if (lt > notFull) { const p = seg(lt, notFull, notFull + 0.2); K.redX(760, 640, lerp(0.85, 0.45, eo(p)), clamp(p * 3)); }
        K.pill('انتباه للمس والحشرات', 540, 300, 54, C.ink, C.yellow, lt > att ? eob(seg(lt, att, att + 0.3)) : 0);
        K.pill('ليست حماية كاملة', 760, 1080, 52, C.red, C.white, lt > notFull ? eob(seg(lt, notFull, notFull + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + att, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + notFull + 0.05, 'slam', { gain: 0.7 }); }

  { const st = cut(10), stop = Wd('نوقف', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'laughter turns to distress: STOP',
      draw(lt) { K.room();
        K.woman({ x: 480, y: 870, s: 1.05, eyes: 'closed', mouth: lt > stop ? 'flat' : 'grin', frown: lt > stop, brow: lt > stop ? 0.2 : 0.7,
          arm: K.ARM.point, finger: lt > stop ? Math.sin(lt * 11) * 0.3 : null });
        K.pill('نوقف فورًا! · STOP', 540, 300, 68, C.red, C.white, lt > stop ? eob(seg(lt, stop, stop + 0.25)) : 0);
        if (lt > stop) K.burst(540, 300, 2.4, clamp(1 - (lt - stop) * 1.5));
      } });
    cue(st, 'whoosh'); cue(st + stop, 'slam', { gain: 0.7 }); }

  { const st = cut(11), nerveW = Wd('عصبي', 11) - st, distress = Wd('الضيق', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'summary pills build',
      draw(lt, d, t) { K.xray(t);
        K.brain(540, 480, 1.1, 0.6);
        K.pill('رد فعل عصبي · NERVE REFLEX', 540, 800, 52, C.ink, C.yellow, lt > nerveW ? eob(seg(lt, nerveW, nerveW + 0.3)) : 0);
        K.pill('المتعة تنتهي عند الضيق', 540, 980, 56, C.red, C.white, lt > distress ? eob(seg(lt, distress, distress + 0.3)) : 0);
        K.feather(220, 1080, 0.7, 1.0);
      } });
    cue(st, 'whoosh'); cue(st + nerveW, 'pop'); cue(st + distress, 'pop'); }

  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card',
      draw(lt) { ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.brain(540, 520, 1.15, 0.7);
        K.feather(800, 560, 0.8, 0.8);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 870, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1010, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); }

  return { shots: S, cues: CUES };
}
