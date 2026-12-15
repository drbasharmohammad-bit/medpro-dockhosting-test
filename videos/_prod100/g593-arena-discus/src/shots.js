// g593-arena-discus — Inside Out. 13 shots, reveals on Wd() word times.
// Cast: دكتور ميدبرو (M) · زقزوق heroine (F). Subject: discus throw mechanics (spin, release, gyro flight).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const arenaBg = () => { ctx.fillStyle = '#DDEEDD'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.fillStyle = '#BFE3F2'; ctx.fillRect(-300, -300, W + 600, 700); };

  // S0 hook: discus spinning in champion's hand in the circle
  {
    const st = cut(0), spin = Wd('يدور', 0) - st, circ = Wd('دائرة', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 780], note: 'athlete in circle, discus spins on يدور, circle label',
      draw(lt) {
        arenaBg();
        K.arenaCircle(540, 1130, 1.15);
        K.woman({ x: 540, y: 830, s: 1.05, arm: K.armPose(K.ARM.down, K.ARM.wave, eio(seg(lt, spin, spin + 0.5))), eyes: 'n', mouth: 'grin', brow: 0.4 });
        K.discus(540 + 300 * 1.05, 830 - 330 * 1.05, 0.85, lt * 6);
        K.spinArrows(855, 485, 0.55, lt > spin ? 0.9 : 0, lt * 3);
        K.pill('دائرة الرمي', 540, 300, 58, C.ink, C.yellow, lt > circ ? eob(seg(lt, circ, circ + 0.3)) : 0);
      } });
    cue(st + spin, 'slide', { dur: 0.8 }); cue(st + circ, 'pop');
  }

  // S1 doctor: spin fast, release at calculated angle
  {
    const st = cut(1), fast = Wd('بسرعة', 1) - st, ang = Wd('بزاوية', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], zoom: 0.16, note: 'athlete spin accelerates; angle arc + label on بزاوية',
      draw(lt) {
        arenaBg();
        K.arenaCircle(430, 1140, 1.0);
        const sp = lt > fast ? lt * 5 : lt * 1.5;
        ctx.save(); ctx.translate(430, 850); ctx.rotate(Math.sin(sp) * 0.22); ctx.translate(-430, -850);
        K.woman({ x: 430, y: 850, s: 1.0, arm: K.ARM.wave, mouth: 'grin', eyes: 'n' });
        ctx.restore();
        K.discus(730, 520, 0.8, lt * 7);
        if (lt > ang) {
          ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(730, 520, 150, -0.9, -0.15); ctx.stroke();
          K.arrow(880, 430, 190, -0.5, clamp((lt - ang) * 4)); ctx.restore();
        }
        K.tag('زاوية الإطلاق · Release angle', 700, 290, 760, 470, 48, lt > ang ? eob(seg(lt, ang, ang + 0.3)) : 0);
        K.doctor({ x: 900, y: 1030, s: 0.6, mouth: 'smile' });
      } });
    cue(st, 'whoosh'); cue(st + fast, 'slide', { dur: 1.0 }); cue(st + ang, 'pop');
  }

  // S2 زقزوق: arm only from standing?
  {
    const st = cut(2), arm = Wd('بذراعي', 2) - st, en = Wd('يكفي', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 780], note: 'heroine throws arm-only, discus flops short, ؟ on يكفي',
      draw(lt) {
        arenaBg();
        K.arenaCircle(380, 1140, 1.0);
        K.woman({ x: 380, y: 870, s: 1.0, arm: K.armPose(K.ARM.down, K.ARM.wave, eio(seg(lt, arm, arm + 0.4))), eyes: 'wide', brow: 0.8, mouth: 'o' });
        const u = eio(seg(lt, arm + 0.4, arm + 1.3));
        K.discus(lerp(680, 830, u), lerp(540, 1010, u * u), 0.7, lt * 4);
        if (lt > en) { bigText('؟', 830, 330, 170, C.yellow, 0.1, eob(seg(lt, en, en + 0.25))); K.burst(830, 330, 2, clamp(1 - (lt - en) * 1.4)); }
      } });
    cue(st, 'whoosh'); cue(st + arm, 'pop'); cue(st + arm + 0.4, 'slide', { dur: 0.7 }); cue(st + en, 'boing', { gain: 0.6 });
  }

  // S3 legs + trunk power transfers like a whip (x-ray body)
  {
    const st = cut(3), legs = Wd('ساقيك', 3) - st, whip = Wd('كالسوط', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray body: power path legs→trunk→arm lights up to كالسوط',
      draw(lt, d, t) {
        K.xray(t);
        K.man({ x: 470, y: 820, s: 1.05, xray: true, arm: K.ARM.wave, mouth: 'grin' });
        const p1 = eio(seg(lt, legs, legs + 0.6)), p2 = eio(seg(lt, legs + 0.6, whip)), p3 = eio(seg(lt, whip - 0.3, whip + 0.4));
        ctx.save(); ctx.lineCap = 'round';
        if (p1 > 0) { ctx.globalAlpha = p1; ctx.strokeStyle = C.yellow; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(400, 1330); ctx.quadraticCurveTo(450, 1150, 470, 1030); ctx.stroke(); }
        if (p2 > 0) { ctx.globalAlpha = p2; ctx.strokeStyle = C.yellow; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(470, 1030); ctx.quadraticCurveTo(500, 900, 540, 800); ctx.stroke(); }
        if (p3 > 0) { ctx.globalAlpha = p3; ctx.strokeStyle = C.yellow; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(540, 800); ctx.quadraticCurveTo(660, 650, 770, 520); ctx.stroke(); }
        ctx.restore();
        K.discus(800, 500, 0.75, lt * 6);
        K.tag('ساقان · Legs', 250, 560, 410, 1180, 48, lt > legs ? eob(seg(lt, legs, legs + 0.3)) : 0);
        K.tag('جذع · Trunk', 250, 330, 480, 930, 48, lt > legs + 0.6 ? eob(seg(lt, legs + 0.6, legs + 0.9)) : 0);
        K.pill('كالسوّط!', 800, 300, 60, C.red, C.white, lt > whip ? eob(seg(lt, whip, whip + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + legs, 'pop'); cue(st + whip, 'zip');
  }

  // S4 leave circle immediately?
  {
    const st = cut(4), leave = Wd('أخرج', 4) - st, imm = Wd('مباشرة', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 780], note: 'heroine steps out of circle, ؟ on مباشرة',
      draw(lt) {
        arenaBg();
        K.arenaCircle(430, 1140, 1.05);
        const u = eio(seg(lt, leave, leave + 0.9));
        K.woman({ x: lerp(430, 720, u), y: 870, s: 1.0, eyes: 'wide', brow: 0.8, mouth: 'o', look: 1 });
        K.discus(860, 980, 0.6, 0.3);
        if (lt > imm) bigText('؟', 720, 360, 170, C.yellow, -0.08, eob(seg(lt, imm, imm + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + leave, 'slide', { dur: 0.8 }); cue(st + imm, 'boing', { gain: 0.5 });
  }

  // S5 wrong exit voids throw — balance & wait
  {
    const st = cut(5), wrong = Wd('خاطئ', 5) - st, voidW = Wd('يلغي', 5) - st, wait = Wd('وانتظار', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'red X slams on يلغي; heroine balances back in circle',
      draw(lt) {
        arenaBg();
        K.arenaCircle(540, 1140, 1.1);
        const back = eio(seg(lt, wait - 0.4, wait + 0.7));
        K.woman({ x: lerp(730, 540, back), y: 870, s: 1.0, arm: K.ARM.hip, mouth: lt > wait ? 'smile' : 'flat', brow: lt > wait ? 0.1 : 0.7 });
        K.pill('رمية ملغاة', 540, 340, 62, C.ink, C.white, lt > wrong ? eob(seg(lt, wrong, wrong + 0.3)) : 0);
        if (lt > voidW) { const p = seg(lt, voidW, voidW + 0.2); K.redX(540, 340, lerp(0.8, 0.38, eo(p)), clamp(p * 3)); }
        K.pill('توازن وانتظار', 540, 520, 56, C.leaf, C.white, lt > wait ? eob(seg(lt, wait, wait + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wrong, 'pop'); cue(st + voidW + 0.05, 'slam'); cue(st + wait, 'pop');
  }

  // S6 discus flies like a stable UFO?
  {
    const st = cut(6), fly = Wd('يطير', 6) - st, stable = Wd('ثابت', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'discus sails across sky steady; ؟ on ثابت',
      draw(lt) {
        arenaBg();
        const u = (lt * 0.22) % 1.15;
        K.discus(lerp(-80, 1160, u), 560 + Math.sin(u * 6) * 26, 1.0, lt * 8);
        K.speedLines(lerp(-80, 1160, u) - 160, 560, 0.7);
        K.woman({ x: 540, y: 1020, s: 0.85, eyes: 'wide', brow: 0.9, mouth: 'o' });
        if (lt > stable) bigText('؟', 540, 300, 170, C.yellow, 0.1, eob(seg(lt, stable, stable + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fly, 'slide', { dur: 1.4 }); cue(st + stable, 'boing', { gain: 0.5 });
  }

  // S7 spin stabilizes like gyroscope
  {
    const st = cut(7), axis = Wd('محوره', 7) - st, gyro = Wd('كالجيروسكوب', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.18, note: 'discus close-up: axis line + spin arrows; gyro label',
      draw(lt) {
        bg();
        K.discus(540, 700, 1.9, lt * 5);
        ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.setLineDash([18, 14]);
        ctx.beginPath(); ctx.moveTo(540, 380); ctx.lineTo(540, 1020); ctx.stroke(); ctx.restore();
        K.spinArrows(540, 700, 1.6, lt > axis ? 0.95 : 0.3, lt * 2.4);
        K.tag('محور الدوران · Spin axis', 540, 300, 540, 430, 50, lt > axis ? eob(seg(lt, axis, axis + 0.3)) : 0);
        K.pill('جيروسكوب · Gyroscope', 540, 1080, 54, C.ink, C.yellow, lt > gyro ? eob(seg(lt, gyro, gyro + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + axis, 'pop'); cue(st + gyro, 'sparkle', { dur: 0.9 });
  }

  // S8 train alone in public park?
  {
    const st = cut(8), alone = Wd('وحدي', 8) - st, park = Wd('عامة', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 780], note: 'heroine alone with discus in park; bystander ducking cue',
      draw(lt) {
        arenaBg();
        K.woman({ x: 400, y: 890, s: 1.0, arm: K.ARM.wave, eyes: 'n', mouth: 'smile' });
        K.discus(700, 560, 0.75, lt * 5);
        K.man({ x: 850, y: 950, s: 0.85, eyes: 'wide', brow: 1, mouth: 'o', look: -1 });
        if (lt > park) { K.warning(850, 560, eob(seg(lt, park, park + 0.3))); }
        K.pill('حديقة عامة؟', 400, 340, 56, C.ink, C.white, lt > park ? eob(seg(lt, park, park + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + alone, 'pop'); cue(st + park, 'alarm', { dur: 0.8, gain: 0.5 });
  }

  // S9 safety net + coach + dedicated place
  {
    const st = cut(9), net = Wd('شبكة', 9) - st, danger = Wd('خطر', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'safety net rises on شبكة; danger pill on خطر',
      draw(lt) {
        arenaBg();
        K.arenaCircle(400, 1150, 0.95);
        K.woman({ x: 400, y: 890, s: 0.95, arm: K.ARM.wave, mouth: 'grin' });
        const np = eob(seg(lt, net, net + 0.5));
        ctx.save(); ctx.translate(760, 760); ctx.scale(1, Math.max(0.05, np)); ctx.translate(-760, -760);
        K.safetyNet(760, 700, 380, 520); ctx.restore();
        K.discus(760, 560, 0.6, 0.4);
        K.pill('قرص طائر خطر!', 540, 300, 60, C.red, C.white, lt > danger ? eob(seg(lt, danger, danger + 0.3)) : 0);
        K.pill('مدرب + مكان مخصص', 540, 1100, 54, C.leaf, C.white, lt > danger ? eob(seg(lt, danger, danger + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + net, 'pop'); cue(st + danger, 'slam', { gain: 0.6 });
  }

  // S10 spin + balance + angle = safe flight
  {
    const st = cut(10), spin = Wd('دوران', 10) - st, safe = Wd('بأمان', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 780], note: 'perfect throw: discus lands in sector, heroine celebrates',
      draw(lt) {
        arenaBg();
        K.arenaCircle(360, 1150, 0.95);
        K.woman({ x: 360, y: 890, s: 0.95, arm: K.ARM.wave, mouth: 'grin', eyes: 'n' });
        const u = eio(seg(lt, spin + 0.3, spin + 1.6));
        K.discus(lerp(640, 920, u), lerp(560, 1010, u * u), 0.7, lt * 7);
        if (lt > safe) { K.burst(920, 1010, 2.2, clamp(1 - (lt - safe) * 1.2)); K.pill('بأمان ✓', 720, 340, 62, C.leaf, C.white, eob(seg(lt, safe, safe + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + spin, 'slide', { dur: 1.2 }); cue(st + safe, 'thud');
  }

  // S11 خلاصة
  {
    const st = cut(11);
    const facts = [['جذع يدور', Wd('جذع', 11) - st], ['توازن في الدائرة', Wd('يدور', 11) - st], ['قرص يستقر', Wd('يستقر', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'fact pills build under discus',
      draw(lt) {
        bg();
        K.discus(540, 460, 1.7, lt * 3);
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
        K.discus(540, 500, 1.3, lt * 2.5);
        K.spinArrows(540, 500, 1.1, 0.8, lt * 2);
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
