// g606 contagious itch — Inside Out. 13 shots, one per dialogue line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, white coat) · زقزوق (female heroine).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, rr, circle, ell, line, fillAll, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── local props ──────────────────────────────────────────────────────────
  function ant(x, y, s, ph, col = C.ink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = Math.sin(ph) * 4;
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo((i - 1) * 10, 2); ctx.lineTo((i - 1) * 12 + w * sd, 14 * sd); ctx.stroke();
    }
    ell(-16, 0, 13, 9, col); ell(0, 0, 9, 7, col); ell(15, 0, 8, 6, col);
    ctx.restore();
  }
  function phone(x, y, w, h, lt, antsOn) {
    ctx.save(); ctx.translate(x, y);
    rr(-w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.ink; ctx.fill();
    rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 20); ctx.fillStyle = '#DFF3E4'; ctx.fill();
    if (antsOn > 0) for (let i = 0; i < 6; i++) {
      const ax = -w / 2 + 50 + ((i * 67 + lt * (40 + i * 9)) % (w - 90));
      const ay = -h / 2 + 60 + (i % 3) * (h / 3.4) + Math.sin(lt * 3 + i * 2) * 12;
      ctx.globalAlpha = antsOn; ant(ax, ay, 0.85, lt * 16 + i * 2); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  function brain(x, y, s, glow = 0, calm = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const base = calm > 0.5 ? '#F2B8C6' : C.pink;
    for (const [bx, by, r] of [[-60, -10, 62], [0, -38, 70], [62, -8, 60], [-30, 26, 56], [34, 28, 54], [0, 2, 66]]) circle(bx, by, r, base);
    ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-70, -20); ctx.quadraticCurveTo(-30, -44, 4, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 8); ctx.quadraticCurveTo(52, -14, 76, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-44, 26); ctx.quadraticCurveTo(-8, 44, 30, 26); ctx.stroke();
    if (glow > 0) for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.globalAlpha = glow * (0.55 + 0.35 * Math.sin(i * 2.1));
      circle(-70 + i * 34, -24 + (i % 2) * 44, 15, C.yellow); ctx.restore();
    }
    ctx.restore();
  }
  function forearm(x, y, s, red = 0, rash = 0, streaks = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-260, -62, 470, 124, 60); ctx.fillStyle = C.skin; ctx.fill();
    ctx.save(); ctx.globalAlpha = red * 0.55; rr(-260, -62, 470, 124, 60); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
    rr(196, -74, 120, 148, 46); ctx.fillStyle = C.skin; ctx.fill(); // hand
    for (let i = 0; i < 4; i++) { rr(300, -62 + i * 34, 58, 24, 12); ctx.fillStyle = C.skin; ctx.fill(); }
    if (streaks > 0) { ctx.save(); ctx.globalAlpha = streaks; for (let i = 0; i < 4; i++) line([[-150 + i * 46, -34], [-96 + i * 46, 30]], C.red, 9); ctx.restore(); }
    if (rash > 0) for (let i = 0; i < 14; i++) { ctx.save(); ctx.globalAlpha = rash; circle(-210 + rnd(i * 3) * 380, -40 + rnd(i * 7) * 80, 7 + rnd(i) * 7, C.red); ctx.restore(); }
    ctx.restore();
  }
  function doctor(x, y, s, o = {}) {
    K.man({ x, y, s, arm: o.arm || K.ARM.point, finger: o.finger ?? -0.4, eyes: o.eyes || 'n', brow: o.brow ?? 0.3, mouth: o.mouth || 'smile', look: o.look ?? -1 });
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // white coat over torso
    ctx.beginPath(); ctx.moveTo(-148, -206); ctx.lineTo(-40, -206); ctx.lineTo(-16, -60); ctx.lineTo(-16, 208); ctx.lineTo(-140, 208); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    ctx.beginPath(); ctx.moveTo(148, -206); ctx.lineTo(40, -206); ctx.lineTo(16, -60); ctx.lineTo(16, 208); ctx.lineTo(140, 208); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    ctx.strokeStyle = '#D8DEE6'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-16, -60); ctx.lineTo(-16, 208); ctx.moveTo(16, -60); ctx.lineTo(16, 208); ctx.stroke();
    // stethoscope
    ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, -196); ctx.quadraticCurveTo(-40, -96, 2, -84); ctx.stroke();
    circle(8, -78, 17, C.ink); circle(8, -78, 9, C.cyan);
    ctx.restore();
  }
  const scratchPose = (lt, amt) => ({ e: [215, 30], h: [-105, 66 + Math.sin(lt * 15) * 20 * amt] });

  // ── S0 · hook: ants on phone, زقزوق scratches ───────────────────────────
  {
    const st = cut(0), ants = Wd('نملا', 0) - st, scratch = Wd('فيحك', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'phone ants appear on نملا, heroine scratches on يحك',
      draw(lt) {
        K.room();
        phone(770, 480, 330, 470, lt, eio(seg(lt, ants, ants + 0.5)));
        const sc = eio(seg(lt, scratch, scratch + 0.4));
        K.woman({ x: 430, y: 900, s: 1.05, arm: scratchPose(lt, sc), eyes: lt > scratch ? 'wide' : 'n', brow: 0.6 * sc, mouth: lt > scratch ? 'o' : 'flat', frown: lt > scratch });
        ctx.save(); ctx.globalAlpha = sc * 0.5; ell(430 - 150 * 1.05, 900 + 66 * 1.05, 52, 44, C.red); ctx.restore();
        K.pill('يحك بلا توقف', 540, 1150, 62, C.red, C.white, lt > scratch ? eob(seg(lt, scratch, scratch + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ants, 'pop'); cue(st + scratch, 'zip', { gain: 0.6 });
  }

  // ── S1 · doctor: seeing insects wakes the brain ─────────────────────────
  {
    const st = cut(1), bugs = Wd('الحشرات', 1) - st, br = Wd('دماغك', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], note: 'doctor points, brain lights up on الحشرات, label Brain',
      draw(lt) {
        bg();
        brain(350, 560, 1.5, eio(seg(lt, bugs, bugs + 0.6)) * (0.7 + 0.3 * Math.sin(lt * 5)));
        if (lt > bugs) for (let i = 0; i < 3; i++) ant(240 + i * 110, 330 + Math.sin(lt * 4 + i) * 14, 0.9, lt * 14 + i * 2);
        doctor(760, 920, 1.0, { look: -1 });
        K.tag('الدماغ · Brain', 350, 300, 350, 470, 56, lt > bugs ? eob(seg(lt, bugs, bugs + 0.3)) : 0);
        K.pill('يوقظ مناطق الجلد', 540, 1150, 60, C.ink, C.yellow, lt > br ? eob(seg(lt, br, br + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + bugs, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + br, 'pop');
  }

  // ── S2 · nothing on my arm — why do I scratch? ──────────────────────────
  {
    const st = cut(2), armW = Wd('ذراعي', 2) - st, why = Wd('أحكها', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 740], note: 'clean forearm under magnifier, ؟ on أحكها',
      draw(lt) {
        bg();
        forearm(500, 700, 1.15, 0.15 * eio(seg(lt, armW, armW + 0.5)));
        // magnifier
        const mx = 500 + Math.sin(lt * 1.6) * 130;
        ctx.save(); ctx.beginPath(); ctx.arc(mx, 700, 150, 0, TAU); ctx.clip();
        forearm(500, 700, 1.7, 0.1); ctx.restore();
        ctx.beginPath(); ctx.arc(mx, 700, 150, 0, TAU); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke();
        line([[mx + 106, 806], [mx + 200, 920]], C.ink, 30);
        K.woman({ x: 820, y: 1010, s: 0.72, eyes: lt > why ? 'wide' : 'n', brow: lt > why ? 1 : 0.4, mouth: lt > why ? 'o' : 'flat' });
        K.tag('جلد نظيف · Clean Skin', 350, 340, 430, 660, 52, lt > armW ? eob(seg(lt, armW, armW + 0.3)) : 0);
        if (lt > why) bigText('؟', 250, 1010, 170, C.yellow, -0.1, eob(seg(lt, why, why + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + armW, 'pop'); cue(st + why, 'boing', { gain: 0.6 });
  }

  // ── S3 · brain imagines a touch, normal signals feel like itch ──────────
  {
    const st = cut(3), img = Wd('يتخيل', 3) - st, itch = Wd('كحكة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'imagined ant in thought bubble on يتخيل, skin dots flare on كحكة',
      draw(lt) {
        bg();
        brain(540, 520, 1.7, eio(seg(lt, img, img + 0.5)));
        // thought bubble with ghost ant
        const tb = eob(seg(lt, img, img + 0.35));
        if (tb > 0) {
          ctx.save(); ctx.translate(790, 330); ctx.scale(tb, tb);
          circle(0, 0, 105, C.white); circle(-70, 60, 44, C.white); circle(-120, 110, 26, C.white);
          ctx.globalAlpha = 0.55; ant(-6, -4, 1.5, lt * 10, C.pinkDark); ctx.restore();
        }
        forearm(540, 950, 1.05, eio(seg(lt, itch, itch + 0.6)) * 0.7);
        for (let i = 0; i < 6; i++) {
          const on = eio(seg(lt, itch + i * 0.09, itch + i * 0.09 + 0.25));
          ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * on; circle(330 + i * 84, 950 + Math.sin(i * 2.2) * 22, 11, on > 0.4 ? C.red : C.cyan); ctx.restore();
        }
        K.tag('إشارة عادية · Normal Signal', 540, 1160, 540, 1010, 50, lt > itch ? eob(seg(lt, itch, itch + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + img, 'pop'); cue(st + itch, 'plop', { gain: 0.6 });
  }

  // ── S4 · watching a friend scratch infects me ───────────────────────────
  {
    const st = cut(4), see = Wd('يحك', 4) - st, inf = Wd('تعديني', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 770], note: 'friend scratches, heroine mirrors on تعديني',
      draw(lt) {
        K.room();
        K.woman({ x: 770, y: 920, s: 0.92, arm: scratchPose(lt, 1), eyes: 'n', mouth: 'flat', frown: true });
        const mir = eio(seg(lt, inf, inf + 0.4));
        K.woman({ x: 320, y: 920, s: 0.92, arm: mir > 0 ? scratchPose(lt, mir) : K.ARM.down, look: 1, eyes: lt > inf ? 'wide' : 'n', brow: 0.7 * mir, mouth: lt > inf ? 'o' : 'smile' });
        if (lt > see) { ctx.save(); ctx.globalAlpha = clamp((lt - see) * 2) * 0.8; line([[430, 640], [640, 640]], C.yellow, 10); ctx.restore(); }
        K.pill('حكة معدية؟', 540, 320, 66, C.ink, C.yellow, lt > inf ? eob(seg(lt, inf, inf + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + see, 'zip', { gain: 0.5 }); cue(st + inf, 'boing', { gain: 0.6 });
  }

  // ── S5 · contagious like yawning: brain empathy ─────────────────────────
  {
    const st = cut(5), inf = Wd('معدية', 5) - st, yawn = Wd('كالتثاؤب', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 750], note: 'empathy waves between heads, yawn on كالتثاؤب',
      draw(lt) {
        bg();
        brain(300, 600, 1.15, eio(seg(lt, inf, inf + 0.5)));
        brain(780, 600, 1.15, eio(seg(lt, yawn, yawn + 0.5)));
        for (let i = 0; i < 3; i++) {
          const a = clamp(seg(lt, inf + i * 0.25, inf + i * 0.25 + 0.4)) * (1 - seg(lt, yawn + 0.4, yawn + 1.2) * 0.4);
          ctx.save(); ctx.globalAlpha = a * 0.75; ctx.strokeStyle = C.cyan; ctx.lineWidth = 9; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(540, 600, 60 + i * 44 + Math.sin(lt * 3 + i) * 6, -0.9, 0.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(540, 600, 60 + i * 44 + Math.sin(lt * 3 + i) * 6, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); ctx.restore();
        }
        K.woman({ x: 540, y: 1060, s: 0.8, arm: K.ARM.mouth, eyes: lt > yawn ? 'closed' : 'n', mouth: lt > yawn ? 'o' : 'smile' });
        K.tag('تعاطف دماغي · Empathy', 540, 300, 540, 470, 54, lt > inf ? eob(seg(lt, inf, inf + 0.3)) : 0);
        K.pill('كالتثاؤب تماماً', 540, 1180, 56, C.ink, C.white, lt > yawn ? eob(seg(lt, yawn, yawn + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + inf, 'sparkle', { dur: 1, gain: 0.5 }); cue(st + yawn, 'gulp', { gain: 0.5 });
  }

  // ── S6 · scratching hard until skin reddens ─────────────────────────────
  {
    const st = cut(6), hard = Wd('بقوة', 6) - st, red = Wd('يحمر', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 740], note: 'hard scratch streaks, skin reddens on يحمر',
      draw(lt) {
        bg();
        const r = eio(seg(lt, red, red + 0.7));
        forearm(540, 760, 1.25, r, 0, eio(seg(lt, hard, hard + 0.4)));
        K.speedLines(300, 640, eio(seg(lt, hard, hard + 0.3)) * 0.8);
        K.woman({ x: 540, y: 1080, s: 0.78, arm: scratchPose(lt, 1), eyes: 'wide', brow: 1, mouth: 'o', frown: true });
        K.warning(860, 380, eob(seg(lt, red, red + 0.3)) * 0.9);
        K.pill('يحمر الجلد!', 330, 380, 60, C.red, C.white, lt > red ? eob(seg(lt, red, red + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + hard, 'zip', { gain: 0.7 }); cue(st + red, 'thud', { gain: 0.6 });
  }

  // ── S7 · violent scratch wounds; gentle pat is better ───────────────────
  {
    const st = cut(7), wound = Wd('يجرح', 7) - st, pat = Wd('ربت', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'left violent scratch X on يجرح, right gentle pat on ربت',
      draw(lt) {
        bg();
        ctx.fillStyle = '#FBE9E9'; ctx.fillRect(-300, -300, W / 2 + 300, H + 600);
        ctx.fillStyle = '#E6F4EA'; ctx.fillRect(W / 2, -300, W / 2 + 300, H + 600);
        forearm(280, 760, 0.62, 0.9, 0, 1);
        forearm(800, 760, 0.62, 0.12, 0, 0);
        // patting hand
        const py = 640 + Math.abs(Math.sin(lt * 3.2)) * -26 * eio(seg(lt, pat, pat + 0.4));
        ell(800, py, 62, 44, C.skin); ell(800, py - 6, 62, 40, C.skinShade);
        if (lt > wound) K.redX(280, 760, eob(seg(lt, wound, wound + 0.3)) * 0.55);
        K.pill('حك عنيف يجرح', 280, 420, 50, C.red, C.white, lt > wound ? eob(seg(lt, wound, wound + 0.3)) : 0);
        K.pill('ربت لطيف · Gentle Pat', 800, 420, 48, C.ink, C.yellow, lt > pat ? eob(seg(lt, pat, pat + 0.3)) : 0);
        K.pill('الربت أفضل', 800, 1080, 56, C.ink, C.white, lt > pat + 0.4 ? eob(seg(lt, pat + 0.4, pat + 0.7)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wound, 'slam', { gain: 0.6 }); cue(st + pat, 'plop', { gain: 0.6 });
  }

  // ── S8 · real persistent itch with rash? ────────────────────────────────
  {
    const st = cut(8), pers = Wd('مستمرة', 8) - st, rash = Wd('طفح', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 750], note: 'rash dots spread on طفح, calendar on مستمرة',
      draw(lt) {
        bg();
        forearm(540, 780, 1.2, 0.45, eio(seg(lt, rash, rash + 0.8)));
        K.calendar(270, 420, 0.42, '7', 'DAYS', -0.06);
        K.woman({ x: 800, y: 1050, s: 0.8, eyes: lt > rash ? 'wide' : 'n', brow: 1, mouth: lt > rash ? 'o' : 'flat', frown: true });
        K.pill('حكة مستمرة + طفح؟', 540, 1150, 56, C.red, C.white, lt > pers ? eob(seg(lt, pers, pers + 0.3)) : 0);
        K.tag('طفح جلدي · Rash', 650, 380, 620, 740, 52, lt > rash ? eob(seg(lt, rash, rash + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + pers, 'tock', { gain: 0.6 }); cue(st + rash, 'pop');
  }

  // ── S9 · allergy or scabies: see a dermatologist ────────────────────────
  {
    const st = cut(9), alg = Wd('حساسية', 9) - st, scb = Wd('جربا', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 750], note: 'doctor, allergy + scabies pills, clinic cross',
      draw(lt) {
        bg();
        forearm(360, 820, 0.85, 0.4, 0.9);
        doctor(790, 940, 0.98, { look: -1 });
        K.clinicCross(250, 360, 0.85, eob(seg(lt, 0.2, 0.5)));
        K.pill('حساسية · Allergy', 540, 420, 54, C.ink, C.white, lt > alg ? eob(seg(lt, alg, alg + 0.3)) : 0);
        K.pill('جرب · Scabies', 540, 560, 54, C.red, C.white, lt > scb ? eob(seg(lt, scb, scb + 0.3)) : 0);
        K.pill('فحص جلدية', 540, 1170, 60, C.ink, C.yellow, lt > scb + 0.5 ? eob(seg(lt, scb + 0.5, scb + 0.8)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + alg, 'pop'); cue(st + scb, 'pop', { gain: 0.7 });
  }

  // ── S10 · imagined brain, innocent skin ─────────────────────────────────
  {
    const st = cut(10), img = Wd('متخيل', 10) - st, bug = Wd('حشرة', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 750], note: 'calm brain, ghost ant crossed out on حشرة, heroine relieved',
      draw(lt) {
        K.room();
        brain(330, 480, 1.25, 0.25, 1);
        const fade = 1 - eio(seg(lt, bug, bug + 0.6));
        if (fade > 0) { ctx.save(); ctx.globalAlpha = fade * 0.7; ant(760, 470, 1.6, lt * 8, C.pinkDark); ctx.restore(); }
        if (lt > bug) K.redX(760, 470, eob(seg(lt, bug, bug + 0.3)) * 0.5);
        K.woman({ x: 540, y: 960, s: 1.0, eyes: 'n', mouth: 'smile', brow: 0 });
        K.pill('جلد بريء', 540, 1180, 62, C.ink, C.yellow, lt > img ? eob(seg(lt, img, img + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + img, 'sparkle', { dur: 0.9, gain: 0.5 }); cue(st + bug, 'pop');
  }

  // ── S11 · recap: imagination wakes the skin ─────────────────────────────
  {
    const st = cut(11), img = Wd('خيال', 11) - st, skin = Wd('الجلد', 11) - st;
    const facts = [['رؤية حشرات', Wd('خيال', 11) - st], ['خيال دماغ', Wd('دماغ', 11) - st], ['حكة وهمية', Wd('الجلد', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'brain-to-skin sparkle path, three fact pills',
      draw(lt) {
        bg();
        brain(320, 470, 1.2, eio(seg(lt, img, img + 0.5)));
        forearm(700, 560, 0.72, eio(seg(lt, skin, skin + 0.5)) * 0.5);
        const pk = eio(seg(lt, img, skin + 0.4));
        for (let i = 0; i < 5; i++) {
          const u = clamp(pk * 1.2 - i * 0.05);
          circle(lerp(440, 600, u), 500 + Math.sin(u * 5 + i) * 26, 9, C.yellow);
        }
        doctor(540, 1080, 0.8, { arm: K.ARM.wave, finger: null, look: 0 });
        facts.forEach(([txt, at], i) => {
          K.pill(txt, 540, 760 + i * 118, 56, i === 2 ? C.red : C.ink, i === 2 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // ── S12 · brand end card ────────────────────────────────────────────────
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        brain(540, 520, 1.5, 0.5, 1);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) {
          bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55)));
        }
      } });
    cue(st, 'whoosh'); cue(st + sub, 'sparkle', { dur: 1, gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
