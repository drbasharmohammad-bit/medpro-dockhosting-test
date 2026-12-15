// g587 sharing bottle germs — Inside Out. 13 shots, Wd() anchors, AR+EN labels.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  { const st = cut(0), sip = Wd('جرعة', 0) - st, germ = Wd('عدوى', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'friend offers bottle, germs pop on عدوى',
      draw(lt) { K.room();
        K.woman({ x: 360, y: 880, s: 1.0, eyes: lt > germ ? 'wide' : 'n', mouth: lt > germ ? 'o' : 'smile', brow: lt > germ ? 1 : 0.3, look: 1 });
        K.bottle(740, 720, 1.05, 0.7, lt > germ ? eio(seg(lt, germ, germ + 0.5)) : 0);
        if (lt > germ) { K.germ(860, 480, 0.7 * eob(seg(lt, germ, germ + 0.3)), 1); K.germ(620, 440, 0.55 * eob(seg(lt, germ + 0.15, germ + 0.45)), 3); }
        K.tag('قارورة مشتركة · SHARED BOTTLE', 540, 280, 740, 540, 50, lt > sip ? eob(seg(lt, sip, sip + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + sip, 'pop'); cue(st + germ, 'boing', { gain: 0.6 }); }

  { const st = cut(1), germs = Wd('جراثيم', 1) - st, saliva = Wd('واللعاب', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 730], zoom: 0.22, note: 'macro bottle mouth: saliva germs magnified',
      draw(lt, d, t) { K.xray(t);
        K.bottle(540, 760, 1.6, 0.7, eio(seg(lt, germs, germs + 0.6)));
        const gs = eob(seg(lt, saliva, saliva + 0.35));
        K.germ(300, 420, 1.0 * gs, 0); K.germ(800, 400, 0.8 * gs, 2); K.germ(540, 300, 0.65 * gs, 4);
        K.tag('جراثيم الفم · MOUTH GERMS', 540, 1080, 540, 560, 50, lt > germs ? eob(seg(lt, germs, germs + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + germs, 'sparkle', { dur: 0.9, gain: 0.5 }); cue(st + saliva, 'pop'); }

  { const st = cut(2), mouth = Wd('الفوهة', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'quick sip without touching mouth?',
      draw(lt) { bg();
        K.bottle(540, 720, 1.35, 0.65, 0.4);
        K.arrow(300, 480, 220, -0.5, clamp(lt * 2));
        if (lt > mouth) { bigText('؟', 820, 350, 190, C.yellow, 0.1, eob(seg(lt, mouth, mouth + 0.25))); K.burst(820, 350, 2.0, clamp(1 - (lt - mouth) * 1.4)); }
        K.pill('بلا لمس الفوهة؟', 540, 1120, 58, C.ink, C.white, eob(seg(lt, 0.25, 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + mouth, 'boing', { gain: 0.55 }); }

  { const st = cut(3), less = Wd('أقل', 3) - st, stay = Wd('يبقى', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 730], note: 'risk lower but saliva stays on rim: zoom rim',
      draw(lt, d, t) { K.xray(t);
        K.bottle(540, 820, 1.9, 0.6, eio(seg(lt, stay, stay + 0.6)));
        K.pill('الخطر أقل ↓ · LOWER RISK', 540, 300, 52, C.ink, C.yellow, lt > less ? eob(seg(lt, less, less + 0.3)) : 0);
        K.tag('اللعاب يبقى على الحافة', 540, 1150, 540, 470, 52, lt > stay ? eob(seg(lt, stay, stay + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + less, 'pop'); cue(st + stay, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  { const st = cut(4), straw = Wd('والقشة', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'shared straw: same verdict?',
      draw(lt) { bg();
        K.bottle(540, 760, 1.3, 0.65, 0, true);
        if (lt > straw) { K.germ(430, 360, 0.7 * eob(seg(lt, straw, straw + 0.3)), 5); bigText('؟', 820, 330, 180, C.yellow, -0.08, eob(seg(lt, straw, straw + 0.25))); }
        K.pill('قشة مشتركة · SHARED STRAW', 540, 1140, 52, C.ink, C.white, eob(seg(lt, 0.25, 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + straw, 'boing', { gain: 0.55 }); }

  { const st = cut(5), mouth2 = Wd('فم', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'straw carries saliva mouth to mouth: two heads + straw path',
      draw(lt) { bg();
        K.woman({ x: 300, y: 760, s: 0.9, eyes: 'n', mouth: 'o', look: 1 });
        K.man({ x: 790, y: 760, s: 0.9, eyes: 'n', mouth: 'o', look: -1 });
        const k = eio(seg(lt, 0.3, mouth2 + 0.6));
        ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 26; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(390, 500); ctx.quadraticCurveTo(540, 380, 700, 500); ctx.stroke(); ctx.restore();
        K.germ(lerp(400, 690, k), 470 - Math.sin(k * Math.PI) * 60, 0.6, 1);
        K.pill('من فم إلى فم · MOUTH TO MOUTH', 540, 300, 50, C.red, C.white, lt > mouth2 ? eob(seg(lt, mouth2, mouth2 + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + mouth2, 'slide', { dur: 0.9, gain: 0.6 }); }

  { const st = cut(6), dis = Wd('الأمراض', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'which diseases? germ crowd gathers',
      draw(lt) { bg();
        K.bottle(540, 780, 1.15, 0.6, 0.8);
        const gs = eob(seg(lt, dis, dis + 0.4));
        K.germ(250, 450, 0.85 * gs, 0); K.germ(830, 440, 0.75 * gs, 2); K.germ(540, 340, 0.65 * gs, 4);
        K.pill('شو الأمراض؟ · WHICH DISEASES?', 540, 1150, 50, C.ink, C.yellow, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + dis, 'pop'); }

  { const st = cut(7), flu = Wd('والإنفلونزا', 7) - st, herpes = Wd('والهربس', 7) - st, throat = Wd('الحلق', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'disease pills build: cold/flu, herpes, throat',
      draw(lt) { bg();
        K.germ(540, 430, 1.2, 3);
        K.pill('نزلات برد وإنفلونزا · FLU', 540, 700, 50, C.ink, C.white, lt > flu ? eob(seg(lt, flu, flu + 0.3)) : 0);
        K.pill('هربس فموي · HERPES', 540, 860, 50, C.ink, C.yellow, lt > herpes ? eob(seg(lt, herpes, herpes + 0.3)) : 0);
        K.pill('التهاب حلق · SORE THROAT', 540, 1020, 50, C.red, C.white, lt > throat ? eob(seg(lt, throat, throat + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + flu, 'pop'); cue(st + herpes, 'pop'); cue(st + throat, 'pop'); }

  { const st = cut(8), must = Wd('اضطررت', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'if I must share, what is safest?',
      draw(lt) { K.room();
        K.woman({ x: 420, y: 880, s: 1.0, eyes: 'wide', mouth: 'o', brow: 1, look: 1 });
        K.bottle(780, 760, 1.0, 0.7, 0.5);
        if (lt > must) bigText('؟', 780, 380, 180, C.yellow, 0.08, eob(seg(lt, must, must + 0.25)));
        K.pill('شو الأأمن؟ · SAFEST?', 540, 300, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + must, 'boing', { gain: 0.5 }); }

  { const st = cut(9), pour = Wd('اسكب', 9) - st, noTouch = Wd('تلمس', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'pour into clean cup, do not touch mouth to bottle',
      draw(lt) { bg();
        const tilt = eio(seg(lt, pour, pour + 0.7)) * 0.9;
        ctx.save(); ctx.translate(400, 520); ctx.rotate(-tilt); ctx.translate(-400, -520);
        K.bottle(400, 520, 1.0, 0.7, 0); ctx.restore();
        if (lt > pour + 0.4) { ctx.save(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 16; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(560, 420); ctx.quadraticCurveTo(640, 560, 660, 720); ctx.stroke(); ctx.restore(); }
        K.cup(680, 830, 1.15, eio(seg(lt, pour + 0.4, pour + 1.6)) * 0.8);
        K.checkBadge(680, 560, 0.8, lt > pour + 0.8 ? eob(seg(lt, pour + 0.8, pour + 1.1)) : 0);
        K.pill('كوب نظيف · CLEAN CUP', 540, 300, 54, C.ink, C.yellow, lt > pour ? eob(seg(lt, pour, pour + 0.3)) : 0);
        K.pill('لا تلمس الفوهة بفمك', 540, 1130, 52, C.red, C.white, lt > noTouch ? eob(seg(lt, noTouch, noTouch + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + pour, 'slide', { dur: 1.0, gain: 0.55 }); cue(st + pour + 0.8, 'plop', { gain: 0.6 }); cue(st + noTouch, 'pop'); }

  { const st = cut(10), clean = Wd('أنظفها', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'my own bottle: how to clean it?',
      draw(lt) { bg();
        K.bottle(540, 760, 1.3, 0.3, 0.6);
        K.soap(540, 480, lt, 8, 300);
        if (lt > clean) bigText('؟', 840, 350, 180, C.yellow, -0.08, eob(seg(lt, clean, clean + 0.25)));
        K.pill('قارورتي الخاصة · MY BOTTLE', 540, 1140, 52, C.ink, C.white, eob(seg(lt, 0.25, 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + clean, 'boing', { gain: 0.5 }); }

  { const st = cut(11), wash = Wd('اغسلها', 11) - st, dry = Wd('وجففها', 11) - st, moist = Wd('فالرطوبة', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'wash + dry: germs fade as moisture leaves',
      draw(lt) { bg();
        const cleanK = eio(seg(lt, wash, dry + 0.8));
        K.bottle(540, 760, 1.35, 0.2, 0.8 * (1 - cleanK));
        K.soap(540, 500, lt, 12, 340);
        if (lt > dry) { ctx.save(); ctx.globalAlpha = clamp((lt - dry) * 2); K.speedLines(300, 700, 0.8); ctx.restore(); }
        K.pill('اغسلها · WASH', 300, 1140, 50, C.ink, C.yellow, lt > wash ? eob(seg(lt, wash, wash + 0.3)) : 0);
        K.pill('جففها جيدًا · DRY', 760, 1140, 50, C.ink, C.white, lt > dry ? eob(seg(lt, dry, dry + 0.3)) : 0);
        K.pill('الرطوبة تساعد الجراثيم', 540, 300, 52, C.red, C.white, lt > moist ? eob(seg(lt, moist, moist + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wash, 'bubbles', { dur: 1.4, gain: 0.5 }); cue(st + dry, 'zip', { gain: 0.5 }); cue(st + moist, 'pop'); }

  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card',
      draw(lt) { ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.bottle(540, 540, 1.1, 0.8, 0); K.checkBadge(760, 400, 0.9, eob(seg(lt, 0.3, 0.6)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 900, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1030, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1150, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); }

  return { shots: S, cues: CUES };
}
