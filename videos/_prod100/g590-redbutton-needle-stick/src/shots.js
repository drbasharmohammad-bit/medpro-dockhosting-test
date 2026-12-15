// g590 needle-stick injury — Inside Out. 13 shots, Wd() anchors, AR+EN labels. No gore: danger = red glow/warning.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  { const st = cut(0), stick = Wd('وخزتني', 0) - st, forget = Wd('أنسى', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'needle prick moment (no gore): red pulse on hand, forget it?',
      draw(lt) { K.room();
        const hit = eio(seg(lt, stick, stick + 0.3));
        K.woman({ x: 460, y: 880, s: 1.05, eyes: lt > stick ? 'wide' : 'n', mouth: lt > stick ? 'o' : 'smile', brow: lt > stick ? 1 : 0.3, look: 1 });
        K.syringe(715, 700, 1.05, -0.5);
        if (lt > stick) { ctx.save(); ctx.globalAlpha = 0.4 * hit * (0.7 + 0.3 * Math.sin(lt * 6)); K.circle?.(640, 760, 90, C.red); ctx.restore();
          ctx.save(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(640, 760, 60, 0, Math.PI * 2); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
          K.shockLines(460, 500, 200, clamp((lt - stick) * 4)); }
        if (lt > forget) bigText('؟', 540, 300, 190, C.yellow, -0.08, eob(seg(lt, forget, forget + 0.25)));
        K.pill('وخزة إبرة · NEEDLE-STICK', 540, 1130, 52, C.ink, C.white, lt > stick ? eob(seg(lt, stick, stick + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + stick, 'alarm', { dur: 0.7, gain: 0.5 }); cue(st + forget, 'boing', { gain: 0.5 }); }

  { const st = cut(1), evalW = Wd('تقييمًا', 1) - st, today = Wd('اليوم', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'doctor: assessment today, clinic cross + calendar TODAY',
      draw(lt) { bg();
        K.clinicCross(540, 520, 1.25, eob(seg(lt, 0.2, 0.55)));
        K.calendar(820, 900, 0.5, 'NOW', 'TODAY');
        K.pill('تقييم في اليوم نفسه', 540, 300, 58, C.red, C.white, lt > evalW ? eob(seg(lt, evalW, evalW + 0.3)) : 0);
        K.pill('لا تنسى الأمر · DO NOT IGNORE', 540, 1130, 50, C.ink, C.yellow, lt > today ? eob(seg(lt, today, today + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + evalW, 'slam', { gain: 0.6 }); cue(st + today, 'pop'); }

  { const st = cut(2), first = Wd('أول', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'first step?',
      draw(lt) { bg();
        K.woman({ x: 540, y: 880, s: 1.05, eyes: 'wide', mouth: 'o', brow: 1 });
        K.pill('الخطوة 1 · STEP 1', 540, 300, 62, C.ink, C.yellow, eob(seg(lt, 0.2, 0.5)));
        if (lt > first) bigText('؟', 840, 480, 180, C.yellow, 0.1, eob(seg(lt, first, first + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + first, 'boing', { gain: 0.5 }); }

  { const st = cut(3), wash = Wd('اغسل', 3) - st, squeeze = Wd('تعصره', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'wash with water+soap, do not squeeze: red X on squeeze',
      draw(lt) { bg();
        K.soap(540, 640, lt, 18, 460);
        ctx.save(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(540, 760, 155, 0, Math.PI * 2); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore();
        ctx.save(); ctx.globalAlpha = 0.35 * (1 - eio(seg(lt, wash, wash + 1.2))); ctx.beginPath(); ctx.arc(540, 760, 70, 0, Math.PI * 2); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
        K.pill('ماء وصابون · SOAP + WATER', 540, 300, 52, C.ink, C.yellow, lt > wash ? eob(seg(lt, wash, wash + 0.3)) : 0);
        K.pill('لا تعصره بقوة', 540, 1080, 56, C.ink, C.white, lt > squeeze ? eob(seg(lt, squeeze, squeeze + 0.3)) : 0);
        if (lt > squeeze) { const p = seg(lt, squeeze, squeeze + 0.2); K.redX(540, 1080, lerp(0.9, 0.48, eo(p)), clamp(p * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + wash, 'bubbles', { dur: 1.5, gain: 0.55 }); cue(st + squeeze + 0.05, 'slam', { gain: 0.6 }); }

  { const st = cut(4), where = Wd('وين', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'where do I go after washing?',
      draw(lt) { K.room();
        K.woman({ x: 420, y: 880, s: 1.0, eyes: 'wide', mouth: 'o', brow: 1, look: 1 });
        K.arrow(700, 700, 240, 0, clamp(lt * 2));
        if (lt > where) bigText('؟', 800, 420, 180, C.yellow, -0.08, eob(seg(lt, where, where + 0.25)));
        K.pill('أروح وين؟ · WHERE?', 540, 300, 58, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + where, 'boing', { gain: 0.5 }); }

  { const st = cut(5), er = Wd('الطوارئ', 5) - st, risk = Wd('الخطر', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'ER / occupational health now, risk assessment',
      draw(lt) { bg();
        K.clinicCross(360, 560, 1.1, eob(seg(lt, 0.2, 0.55)));
        K.stopwatch(760, 620, 0.85, lt * 6);
        K.pill('الطوارئ · ER', 360, 880, 56, C.red, C.white, lt > er ? eob(seg(lt, er, er + 0.3)) : 0);
        K.pill('تقييم الخطر · RISK CHECK', 540, 1100, 50, C.ink, C.yellow, lt > risk ? eob(seg(lt, risk, risk + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + er, 'pop'); cue(st + risk, 'pop'); }

  { const st = cut(6), dis = Wd('الأمراض', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'which diseases do they test?',
      draw(lt, d, t) { K.xray(t);
        K.germ(540, 560, 1.25, 2);
        if (lt > dis) { bigText('؟', 830, 330, 180, C.yellow, 0.08, eob(seg(lt, dis, dis + 0.25))); }
        K.pill('شو يفحصون؟ · TESTS?', 540, 1100, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + dis, 'boing', { gain: 0.5 }); }

  { const st = cut(7), hep = Wd('الكبد', 7) - st, hiv = Wd('المناعة', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'tests: hepatitis B/C, HIV per source',
      draw(lt) { bg();
        K.pill('التهاب الكبد B · HEP B', 540, 460, 56, C.ink, C.white, lt > hep ? eob(seg(lt, hep, hep + 0.3)) : 0);
        K.pill('التهاب الكبد C · HEP C', 540, 640, 56, C.ink, C.yellow, lt > hep + 0.5 ? eob(seg(lt, hep + 0.5, hep + 0.8)) : 0);
        K.pill('فيروس نقص المناعة · HIV', 540, 820, 54, C.red, C.white, lt > hiv ? eob(seg(lt, hiv, hiv + 0.3)) : 0);
        K.pill('حسب مصدر الإبرة', 540, 985, 54, C.ink, C.white, eob(seg(lt, hiv + 0.6, hiv + 0.9)));
        K.syringe(540, 1130, 0.95, 0);
      } });
    cue(st, 'whoosh'); cue(st + hep, 'pop'); cue(st + hep + 0.5, 'pop'); cue(st + hiv, 'pop'); }

  { const st = cut(8), prev = Wd('وقائي', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'is there post-exposure prevention?',
      draw(lt) { bg();
        K.shield(540, 620, 1.3, eob(seg(lt, 0.2, 0.55)));
        if (lt > prev) bigText('؟', 830, 350, 180, C.yellow, -0.08, eob(seg(lt, prev, prev + 0.25)));
        K.pill('علاج وقائي؟ · PREVENTION?', 540, 1080, 54, C.ink, C.white, eob(seg(lt, 0.25, 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + prev, 'boing', { gain: 0.5 }); }

  { const st = cut(9), vaccine = Wd('لقاح', 9) - st, caseW = Wd('حالتك', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'vaccine or preventive treatment, decision per case+timing',
      draw(lt) { bg();
        K.shield(360, 600, 1.25, lt > vaccine ? eob(seg(lt, vaccine, vaccine + 0.35)) : 0);
        K.syringe(740, 620, 1.1, -0.4);
        K.pill('لقاح · VACCINE', 360, 920, 52, C.ink, C.yellow, lt > vaccine ? eob(seg(lt, vaccine, vaccine + 0.3)) : 0);
        K.pill('علاج وقائي · PEP', 740, 920, 50, C.ink, C.white, lt > vaccine + 0.6 ? eob(seg(lt, vaccine + 0.6, vaccine + 0.9)) : 0);
        K.pill('القرار حسب حالتك وتوقيتك', 540, 1100, 52, C.red, C.white, lt > caseW ? eob(seg(lt, caseW, caseW + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + vaccine, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + caseW, 'pop'); }

  { const st = cut(10), speed = Wd('السرعة', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'speed = better protection: stopwatch + shield',
      draw(lt) { bg();
        K.stopwatch(380, 620, 0.95, lt * 9);
        K.shield(760, 620, 1.1, eob(seg(lt, 0.3, 0.6)));
        K.pill('السرعة = حماية أفضل', 540, 300, 60, C.red, C.white, lt > speed ? eob(seg(lt, speed, speed + 0.25)) : 0);
        if (lt > speed) K.burst(540, 300, 2.2, clamp(1 - (lt - speed) * 1.5));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + 0.4 + i * 0.6, 'tock', { gain: 0.7 }); cue(st + speed, 'slam', { gain: 0.6 }); }

  { const st = cut(11), hour = Wd('ساعة', 11) - st, today = Wd('اليوم', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'every early hour helps: go today',
      draw(lt) { bg();
        K.stopwatch(540, 520, 0.9, lt * 5);
        K.pill('كل ساعة مبكرة تحسّن الوقاية', 540, 860, 52, C.ink, C.yellow, lt > hour ? eob(seg(lt, hour, hour + 0.3)) : 0);
        K.pill('راجع اليوم · GO TODAY', 540, 1040, 60, C.red, C.white, lt > today ? eob(seg(lt, today, today + 0.3)) : 0);
        K.clinicCross(240, 320, 0.7, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + hour, 'pop'); cue(st + today, 'slam', { gain: 0.6 }); }

  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card',
      draw(lt) { ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.shield(540, 520, 1.35, eob(seg(lt, 0.15, 0.5)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 880, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1010, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); }

  return { shots: S, cues: CUES };
}
