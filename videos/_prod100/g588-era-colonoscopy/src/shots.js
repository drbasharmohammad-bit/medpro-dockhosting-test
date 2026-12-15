// g588 colonoscopy history — Inside Out. 13 shots, Wd() anchors, AR+EN labels.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const gut = K.makeGut({ y0: 380, rows: 4 });

  { const st = cut(0), inside = Wd('داخل', 0) - st, colon = Wd('القولون', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'heroine wonders: how to see inside the colon?',
      draw(lt, d, t) { K.xray(t);
        K.man({ x: 420, y: 820, s: 1.0, xray: true, eyes: 'wide', mouth: 'o', brow: 1, look: 1 });
        if (lt > inside) { bigText('؟', 800, 380, 190, C.yellow, 0.1, eob(seg(lt, inside, inside + 0.25))); K.burst(800, 380, 2.0, clamp(1 - (lt - inside) * 1.3)); }
        K.tag('القولون · COLON', 540, 280, 430, 830, 56, lt > colon ? eob(seg(lt, colon, colon + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + inside, 'boing', { gain: 0.55 }); cue(st + colon, 'pop'); }

  { const st = cut(1), rigid = Wd('صلبة', 1) - st, limited = Wd('محدودة', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'old rigid tube scope, limited view cone',
      draw(lt) { bg();
        K.rigidScope(540, 600, 1.45, Math.sin(lt * 1.5) * 0.05);
        K.pill('أنابيب صلبة · RIGID TUBES', 540, 300, 54, C.ink, C.yellow, lt > rigid ? eob(seg(lt, rigid, rigid + 0.3)) : 0);
        K.pill('رؤية محدودة · LIMITED VIEW', 540, 1000, 52, C.red, C.white, lt > limited ? eob(seg(lt, limited, limited + 0.3)) : 0);
        K.calendar(300, 1020, 0.42, '1900', 'ERA');
      } });
    cue(st, 'whoosh'); cue(st + rigid, 'thud', { gain: 0.5 }); cue(st + limited, 'pop'); }

  { const st = cut(2), end = Wd('لنهاية', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 730], note: 'rigid tube stops short inside the gut',
      draw(lt, d, t) { K.xray(t); gut.draw();
        const k = eio(seg(lt, 0.3, end + 0.5));
        K.rigidScope(lerp(180, 330, k), 330, 0.8, 0.15);
        if (lt > end) { bigText('✕', 700, 330, 170, C.red, 0, eob(seg(lt, end, end + 0.25))); }
        K.pill('لا يصل للنهاية', 540, 1080, 56, C.ink, C.white, lt > end ? eob(seg(lt, end, end + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + end, 'thud', { gain: 0.6 }); }

  { const st = cut(3), short = Wd('قصيرة', 3) - st, steer = Wd('التوجيه', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'short + hard to steer: tube wobbles at a bend',
      draw(lt) { bg(); gut.draw();
        K.rigidScope(330 + Math.sin(lt * 7) * 10, 330, 0.8, 0.15 + Math.sin(lt * 7) * 0.04);
        K.pill('قصيرة · SHORT', 300, 1080, 52, C.ink, C.yellow, lt > short ? eob(seg(lt, short, short + 0.3)) : 0);
        K.pill('صعبة التوجيه · HARD TO STEER', 700, 1080, 48, C.red, C.white, lt > steer ? eob(seg(lt, steer, steer + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + short, 'pop'); cue(st + steer, 'pop'); }

  { const st = cut(4), when = Wd('متى', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'when did the story change? calendar flips',
      draw(lt) { bg();
        K.calendar(540, 660, 0.82, lt > when ? '1960' : '1900', 'ERA', Math.sin(lt * 3) * 0.03);
        if (lt > when) { bigText('؟', 850, 330, 170, C.yellow, 0.1, eob(seg(lt, when, when + 0.25))); K.burst(850, 330, 2.0, clamp(1 - (lt - when) * 1.3)); }
        K.pill('متى تغيرت القصة؟', 540, 1140, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + when, 'boing', { gain: 0.55 }); }

  { const st = cut(5), fiber = Wd('البصرية', 5) - st, flex = Wd('المرنة', 5) - st, cam = Wd('بالكاميرا', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 730], zoom: 0.18, note: 'fiber optics -> flexible lit scope bends',
      draw(lt, d, t) { K.xray(t); gut.draw();
        const bend = eio(seg(lt, flex, flex + 1.0));
        K.scope(470, 520, 1.05, 0.25 + bend * 0.65, eio(seg(lt, cam, cam + 0.5)));
        K.pill('ألياف بصرية · FIBER OPTICS', 540, 300, 50, C.ink, C.yellow, lt > fiber ? eob(seg(lt, fiber, fiber + 0.3)) : 0);
        K.pill('منظار مرن مضاء · FLEXIBLE + LIT', 540, 1100, 48, C.ink, C.white, lt > flex ? eob(seg(lt, flex, flex + 0.3)) : 0);
        if (lt > cam) K.sparkleFx?.(700, 420, lt);
      } });
    cue(st, 'whoosh'); cue(st + fiber, 'sparkle', { dur: 0.9, gain: 0.5 }); cue(st + flex, 'slide', { dur: 1.0, gain: 0.55 }); cue(st + cam, 'pop'); }

  { const st = cut(6), today = Wd('اليوم', 6) - st, see = Wd('يشوف', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'the scope today: what does it see?',
      draw(lt, d, t) { K.xray(t); gut.draw();
        K.scope(470, 520, 1.05, 0.75 + Math.sin(lt * 2) * 0.08, 1);
        if (lt > see) bigText('؟', 830, 330, 180, C.yellow, -0.08, eob(seg(lt, see, see + 0.25)));
        K.pill('المنظار اليوم · TODAY', 540, 1100, 54, C.ink, C.yellow, lt > today ? eob(seg(lt, today, today + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + see, 'boing', { gain: 0.5 }); }

  { const st = cut(7), lining = Wd('بطانة', 7) - st, polypW = Wd('والزوائد', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 730], zoom: 0.2, note: 'camera view: colon lining, polyp revealed in light',
      draw(lt, d, t) { K.xray(t); gut.draw();
        K.scope(450, 500, 1.0, 0.8, 1);
        const rev = eio(seg(lt, polypW, polypW + 0.6));
        if (rev > 0) K.polyp(760, 430, 1.1 * rev, 0);
        K.tag('بطانة القولون · LINING', 540, 300, 620, 430, 50, lt > lining ? eob(seg(lt, lining, lining + 0.3)) : 0);
        K.tag('زائدة لحمية · POLYP', 760, 700, 760, 460, 50, lt > polypW ? eob(seg(lt, polypW, polypW + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + lining, 'pop'); cue(st + polypW, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  { const st = cut(8), remove = Wd('يزيل', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'can it remove polyps in the same exam?',
      draw(lt, d, t) { K.xray(t); gut.draw();
        K.scope(450, 500, 1.0, 0.8, 1);
        K.polyp(760, 430, 1.1, 0);
        if (lt > remove) { bigText('؟', 300, 300, 170, C.yellow, 0.08, eob(seg(lt, remove, remove + 0.25))); }
        K.pill('إزالة بنفس الفحص؟ · SAME EXAM?', 540, 1100, 50, C.ink, C.white, eob(seg(lt, 0.25, 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + remove, 'boing', { gain: 0.5 }); }

  { const st = cut(9), removed = Wd('تُزال', 9) - st, before = Wd('تتطور', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 730], note: 'snare removes polyp before it develops',
      draw(lt, d, t) { K.xray(t); gut.draw();
        K.scope(450, 500, 1.0, 0.8, 1);
        const rm = eio(seg(lt, removed, removed + 0.9));
        K.polyp(760, 430, 1.1, rm);
        if (rm > 0.1 && rm < 0.95) { ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(760, 415, 80, 60, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        if (lt > before) K.checkBadge(760, 640, 0.85, eob(seg(lt, before, before + 0.3)));
        K.pill('تُزال أثناء المنظار · REMOVED', 540, 300, 50, C.ink, C.yellow, lt > removed ? eob(seg(lt, removed, removed + 0.3)) : 0);
        K.pill('قبل أن تتطور', 540, 1100, 54, C.ink, C.white, lt > before ? eob(seg(lt, before, before + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + removed, 'slide', { dur: 0.9, gain: 0.55 }); cue(st + before, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  { const st = cut(10), earlier = Wd('أبكر', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'who needs earlier screening?',
      draw(lt) { bg();
        K.woman({ x: 420, y: 880, s: 1.0, eyes: 'wide', mouth: 'o', brow: 1, look: 1 });
        K.calendar(790, 620, 0.55, '؟', 'EARLIER');
        if (lt > earlier) bigText('؟', 790, 330, 170, C.yellow, -0.08, eob(seg(lt, earlier, earlier + 0.25)));
        K.pill('من يفحص أبكر؟ · EARLIER?', 540, 300, 54, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + earlier, 'boing', { gain: 0.5 }); }

  { const st = cut(11), family = Wd('عائلي', 11) - st, doctor = Wd('الطبيب', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'family history -> see doctor earlier: family tree + clinic',
      draw(lt) { bg();
        K.clinicCross(235, 540, 0.95, lt > doctor ? eob(seg(lt, doctor, doctor + 0.35)) : 0);
        K.man({ x: 720, y: 860, s: 0.95, eyes: 'n', mouth: 'smile' });
        K.woman({ x: 860, y: 900, s: 0.8, eyes: 'n', mouth: 'smile' });
        K.pill('تاريخ عائلي · FAMILY HISTORY', 540, 300, 50, C.ink, C.yellow, lt > family ? eob(seg(lt, family, family + 0.3)) : 0);
        K.pill('راجع الطبيب لفحص أبكر', 540, 1130, 54, C.red, C.white, lt > doctor ? eob(seg(lt, doctor, doctor + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + family, 'pop'); cue(st + doctor, 'pop'); }

  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card',
      draw(lt, d, t) { ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        gut.draw(); K.scope(420, 520, 1.0, 0.8, 1);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 950, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) { bigText('تطبيق ميد برو', 540, 1080, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1200, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55))); }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); }

  return { shots: S, cues: CUES };
}
