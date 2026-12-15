// g607 wet socks court — Inside Out. 13 shots, one per dialogue line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, white coat + gavel) · زقزوق (female heroine).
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
  function sock(x, y, s, wet = 0, rot = 0, col = '#7FB2E5') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(-46, -150); ctx.lineTo(46, -150); ctx.lineTo(46, 30);
    ctx.bezierCurveTo(46, 78, 96, 84, 128, 112); ctx.bezierCurveTo(158, 138, 138, 178, 96, 178);
    ctx.lineTo(-10, 178); ctx.bezierCurveTo(-46, 178, -46, 140, -46, 100); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(-46, -150, 92, 34, 8); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.globalAlpha = wet * 0.45; ctx.beginPath();
    ctx.moveTo(-46, -20); ctx.lineTo(46, -20); ctx.lineTo(46, 30);
    ctx.bezierCurveTo(46, 78, 96, 84, 128, 112); ctx.bezierCurveTo(158, 138, 138, 178, 96, 178);
    ctx.lineTo(-10, 178); ctx.bezierCurveTo(-46, 178, -46, 140, -46, 100); ctx.closePath();
    ctx.fillStyle = '#2F67BE'; ctx.fill(); ctx.restore();
    ctx.restore();
  }
  function droplet(x, y, s, a = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(14, 2, 16, 10, 0, 20); ctx.bezierCurveTo(-16, 10, -14, 2, 0, -22); ctx.closePath();
    ctx.fillStyle = C.cyan; ctx.fill(); ctx.restore();
  }
  function footTop(x, y, s, fungus = 0, peel = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // sole + toes (top view)
    ctx.beginPath(); ctx.moveTo(-90, 190); ctx.bezierCurveTo(-110, 40, -96, -60, -60, -110);
    ctx.lineTo(70, -110); ctx.bezierCurveTo(104, -50, 104, 90, 84, 190); ctx.quadraticCurveTo(0, 222, -90, 190); ctx.closePath();
    ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.skinShade; ctx.stroke();
    const toes = [[-62, -128, 30], [-24, -142, 26], [12, -144, 23], [44, -138, 19], [70, -126, 15]];
    for (const [tx, ty, r] of toes) { circle(tx, ty, r, C.skin); ctx.beginPath(); ctx.arc(tx, ty, r, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = C.skinShade; ctx.stroke(); }
    if (fungus > 0) for (let i = 0; i < 4; i++) {
      const gx = -44 + i * 34, gy = -118 + (i % 2) * 8;
      ctx.save(); ctx.globalAlpha = fungus;
      circle(gx, gy, 13 + fungus * 8, '#9BC53D'); circle(gx + 9, gy + 12, 8, '#7FA32E'); circle(gx - 8, gy + 14, 6, C.red);
      ctx.restore();
    }
    if (peel > 0) for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.globalAlpha = peel; ctx.translate(-60 + rnd(i * 5) * 120, -90 + rnd(i * 9) * 60); ctx.rotate(rnd(i) * 2);
      rr(-14, -4, 28, 8, 4); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  function shoe(x, y, s, wet = 0, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-190, 60); ctx.lineTo(-190, -40); ctx.bezierCurveTo(-120, -70, -60, -60, -10, -30);
    ctx.bezierCurveTo(60, 8, 150, 22, 196, 44); ctx.lineTo(196, 60); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(-200, 56, 406, 30, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.globalAlpha = wet * 0.4; ctx.beginPath(); ctx.moveTo(-190, 20); ctx.lineTo(196, 44); ctx.lineTo(196, 60); ctx.lineTo(-190, 60); ctx.closePath(); ctx.fillStyle = '#7A1020'; ctx.fill(); ctx.restore();
    for (let i = 0; i < 3; i++) line([[-120 + i * 44, -44 + i * 6], [-84 + i * 44, -20 + i * 6]], C.white, 9);
    ctx.restore();
  }
  function gavel(x, y, s, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    rr(-14, -10, 28, 190, 12); ctx.fillStyle = '#8A5A30'; ctx.fill();
    rr(-78, -86, 156, 62, 16); ctx.fillStyle = '#6B4226'; ctx.fill();
    rr(-78, -86, 30, 62, 14); ctx.fillStyle = '#E2C27A'; ctx.fill(); rr(48, -86, 30, 62, 14); ctx.fill();
    ctx.restore();
    ell(x, y + 210 * s, 90 * s, 20 * s, '#6B4226');
  }
  function doctor(x, y, s, o = {}) {
    K.man({ x, y, s, arm: o.arm || K.ARM.point, finger: o.finger ?? -0.4, eyes: o.eyes || 'n', brow: o.brow ?? 0.3, mouth: o.mouth || 'smile', look: o.look ?? -1 });
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-148, -206); ctx.lineTo(-40, -206); ctx.lineTo(-16, -60); ctx.lineTo(-16, 208); ctx.lineTo(-140, 208); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    ctx.beginPath(); ctx.moveTo(148, -206); ctx.lineTo(40, -206); ctx.lineTo(16, -60); ctx.lineTo(16, 208); ctx.lineTo(140, 208); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    ctx.strokeStyle = '#D8DEE6'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-16, -60); ctx.lineTo(-16, 208); ctx.moveTo(16, -60); ctx.lineTo(16, 208); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, -196); ctx.quadraticCurveTo(-40, -96, 2, -84); ctx.stroke();
    circle(8, -78, 17, C.ink); circle(8, -78, 9, C.cyan);
    ctx.restore();
  }
  function rain(lt, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = rnd(i * 13) * W, y = ((rnd(i * 7) * H + lt * 900) % (H + 120)) - 60;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 52); ctx.stroke();
    }
    ctx.restore();
  }

  // ── S0 · hook: wet sock after heavy rain ────────────────────────────────
  {
    const st = cut(0), wet = Wd('مبلل', 0) - st, stick = Wd('يلتصق', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 770], note: 'rain, wet sock drips on مبلل, sticks to foot on يلتصق',
      draw(lt) {
        bg(); rain(lt, 0.85);
        ell(540, 1230, 340, 42, '#BFE3F2');
        K.woman({ x: 380, y: 900, s: 1.0, eyes: 'n', mouth: 'flat', frown: true, brow: 0.5 });
        sock(760, 700, 1.35, eio(seg(lt, wet, wet + 0.5)), Math.sin(lt * 2) * 0.05);
        for (let i = 0; i < 3; i++) droplet(700 + i * 55, 920 + ((lt * 160 + i * 90) % 200), 1, eio(seg(lt, wet, wet + 0.4)));
        K.pill('جورب مبلل', 760, 380, 62, C.ink, C.cyan, lt > wet ? eob(seg(lt, wet, wet + 0.3)) : 0);
        K.pill('يلتصق بالقدم', 540, 1180, 56, C.red, C.white, lt > stick ? eob(seg(lt, stick, stick + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wet, 'plop', { gain: 0.6 }); cue(st + stick, 'pop');
  }

  // ── S1 · doctor-judge: wet sock invites fungi ───────────────────────────
  {
    const st = cut(1), lng = Wd('طويلا', 1) - st, fungi = Wd('الفطريات', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 750], note: 'doctor with gavel, fungus spores fly to sock on الفطريات',
      draw(lt) {
        bg();
        sock(360, 640, 1.5, eio(seg(lt, lng, lng + 0.6)));
        const fk = eio(seg(lt, fungi, fungi + 0.7));
        for (let i = 0; i < 7; i++) {
          const u = clamp(fk * 1.3 - i * 0.06);
          circle(lerp(880, 380 + rnd(i * 3) * 90, u), lerp(360, 600 + rnd(i * 5) * 130, u) + Math.sin(lt * 4 + i) * 10, 10 + rnd(i) * 7, '#9BC53D');
        }
        doctor(800, 950, 0.98, { look: -1 });
        gavel(800, 560, 0.8, -0.5 + Math.sin(lt * 2.4) * 0.12);
        K.tag('الفطريات · Fungi', 360, 320, 360, 520, 54, lt > fungi ? eob(seg(lt, fungi, fungi + 0.3)) : 0);
        K.pill('يهيج الجلد', 540, 1180, 58, C.red, C.white, lt > lng ? eob(seg(lt, lng, lng + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + lng, 'tock', { gain: 0.6 }); cue(st + fungi, 'pop');
  }

  // ── S2 · "it will dry in my shoe" ───────────────────────────────────────
  {
    const st = cut(2), shoeW = Wd('حذائي', 2) - st, noCh = Wd('للتبديل', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 770], note: 'heroine walks in wet shoe, stopwatch spins, لا تبديل؟',
      draw(lt) {
        K.room();
        const bob = Math.abs(Math.sin(lt * 4.4)) * -16;
        K.woman({ x: 430, y: 900 + bob, s: 1.0, arm: K.ARM.hip, eyes: 'n', mouth: 'smirk', smirk: true });
        shoe(430, 1240, 1.0, 1);
        sock(430, 1080, 0.7, 1, 0.1);
        K.stopwatch(810, 560, 0.72, lt * 5);
        K.pill('سأجف في حذائي', 430, 360, 56, C.ink, C.white, lt > shoeW ? eob(seg(lt, shoeW, shoeW + 0.3)) : 0);
        K.pill('لا داعي للتبديل؟', 770, 950, 56, C.red, C.white, lt > noCh ? eob(seg(lt, noCh, noCh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + shoeW, 'pop'); cue(st + noCh, 'boing', { gain: 0.6 });
  }

  // ── S3 · moisture + warmth + darkness = athlete's foot ──────────────────
  {
    const st = cut(3), moist = Wd('رطوبة', 3) - st, warm = Wd('ودفء', 3) - st, dark = Wd('وظلام', 3) - st, ath = Wd('الرياضي', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'dark shoe interior, three condition pills, fungus grows',
      draw(lt) {
        fillAll('#241A12');
        footTop(540, 780, 1.5, eio(seg(lt, ath, ath + 0.7)));
        sock(540, 780, 1.9, 1, 0, 'rgba(127,178,229,0.35)');
        K.pill('رطوبة', 270, 360, 60, C.ink, C.cyan, lt > moist ? eob(seg(lt, moist, moist + 0.3)) : 0);
        K.pill('دفء', 540, 320, 60, C.ink, C.yellow, lt > warm ? eob(seg(lt, warm, warm + 0.3)) : 0);
        K.pill('ظلام', 810, 360, 60, C.white, C.ink, lt > dark ? eob(seg(lt, dark, dark + 0.3)) : 0);
        K.tag("قدم الرياضي · Athlete's Foot", 540, 1170, 540, 1000, 48, lt > ath ? eob(seg(lt, ath, ath + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + moist, 'pop'); cue(st + warm, 'pop', { gain: 0.7 }); cue(st + dark, 'pop', { gain: 0.7 }); cue(st + ath, 'plop', { gain: 0.6 });
  }

  // ── S4 · change sock, dry feet well ─────────────────────────────────────
  {
    const st = cut(4), chg = Wd('جوربي', 4) - st, dry = Wd('قدمي', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'wet sock tossed, dry sock on, towel dries foot',
      draw(lt) {
        K.room();
        const toss = eio(seg(lt, chg, chg + 0.8));
        sock(lerp(430, 150, toss), lerp(760, 1080, toss * toss), 1.0, 1, toss * 2.4);
        footTop(640, 820, 1.25, 0);
        sock(640, 820, 1.55, 1 - eio(seg(lt, dry, dry + 0.6)), 0, '#BFE3B8');
        // towel wipe
        const tw = eio(seg(lt, dry, dry + 0.8));
        if (tw > 0 && tw < 1) { ctx.save(); ctx.translate(640 + Math.sin(lt * 9) * 40, 700); rr(-120, -40, 240, 80, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.cyan; ctx.stroke(); ctx.restore(); }
        K.woman({ x: 250, y: 1010, s: 0.72, eyes: 'n', mouth: 'smile' });
        K.pill('جورب جاف', 640, 380, 60, C.ink, C.yellow, lt > chg ? eob(seg(lt, chg, chg + 0.3)) : 0);
        K.pill('تجفيف جيد', 640, 1170, 56, C.ink, C.white, lt > dry ? eob(seg(lt, dry, dry + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + chg, 'slide', { dur: 0.7 }); cue(st + dry, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  // ── S5 · between the toes the fungus hides ──────────────────────────────
  {
    const st = cut(5), toes = Wd('الأصابع', 5) - st, fung = Wd('الفطر', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], zoom: 0.2, note: 'foot close-up, fungus between toes multiplies',
      draw(lt) {
        bg();
        footTop(540, 800, 2.0, eio(seg(lt, fung, fung + 0.9)));
        const ring = eio(seg(lt, toes, toes + 0.4));
        if (ring > 0) { ctx.save(); ctx.globalAlpha = ring; ctx.beginPath(); ctx.ellipse(540, 800 - 118 * 2.0, 190, 80, 0, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
        K.tag('بين الأصابع · Between Toes', 540, 320, 540, 560, 50, lt > toes ? eob(seg(lt, toes, toes + 0.3)) : 0);
        K.pill('يختبئ ويتكاثر', 540, 1170, 58, C.red, C.white, lt > fung ? eob(seg(lt, fung, fung + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + toes, 'pop'); cue(st + fung, 'plop', { gain: 0.6 });
  }

  // ── S6 · wear the wet shoe tomorrow too? ────────────────────────────────
  {
    const st = cut(6), wet = Wd('مبلل', 6) - st, tom = Wd('غدا', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'wet shoe pair, calendar tomorrow, heroine shrugs',
      draw(lt) {
        bg();
        shoe(400, 900, 1.15, 1, -0.05); shoe(720, 980, 1.15, 1, 0.07);
        for (let i = 0; i < 3; i++) droplet(360 + i * 130, 1010 + ((lt * 140 + i * 80) % 160), 0.9, eio(seg(lt, wet, wet + 0.4)));
        K.calendar(300, 430, 0.46, '+1', 'DAY', 0.06);
        K.woman({ x: 800, y: 620, s: 0.78, arm: K.ARM.wave, armL: K.ARM.wave, finger: null, eyes: lt > tom ? 'wide' : 'n', brow: lt > tom ? 1 : 0.4, mouth: lt > tom ? 'o' : 'flat' });
        K.pill('ألبسه غداً أيضاً؟', 540, 1180, 58, C.red, C.white, lt > tom ? eob(seg(lt, tom, tom + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wet, 'plop', { gain: 0.5 }); cue(st + tom, 'boing', { gain: 0.6 });
  }

  // ── S7 · air-dry a full day, spare shoe is better ───────────────────────
  {
    const st = cut(7), air = Wd('بالهواء', 7) - st, spare = Wd('بديل', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 750], note: 'sun + wind dry the shoe, spare shoe appears on بديل',
      draw(lt) {
        bg();
        // sun
        ctx.save(); ctx.translate(270, 400); ctx.rotate(lt * 0.3);
        for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); rr(-8, -150, 16, 52, 8); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
        ctx.restore(); circle(270, 400, 78, C.yellow); circle(270, 400, 78, C.yellow);
        const wk = eio(seg(lt, air, air + 0.6));
        for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = wk * 0.8; line([[430, 430 + i * 60], [640 + Math.sin(lt * 3 + i) * 20, 430 + i * 60]], C.cyan, 10); ctx.restore(); }
        shoe(540, 860, 1.3, 1 - eio(seg(lt, air, air + 1.2)));
        const sk = eob(seg(lt, spare, spare + 0.4));
        if (sk > 0) shoe(810, 1080, 0.95 * sk, 0, 0.06);
        K.tag('حذاء بديل · Spare Shoes', 810, 880, 810, 1030, 48, lt > spare ? eob(seg(lt, spare, spare + 0.3)) : 0);
        K.pill('تجفيف بالهواء يوماً كاملاً', 430, 1170, 54, C.ink, C.white, lt > air ? eob(seg(lt, air, air + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + air, 'slide', { dur: 1, gain: 0.5 }); cue(st + spare, 'pop');
  }

  // ── S8 · itch and peeling between toes ──────────────────────────────────
  {
    const st = cut(8), itch = Wd('حكة', 8) - st, peel = Wd('وتقشر', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 750], note: 'itch glow + peeling flakes between toes',
      draw(lt) {
        bg();
        footTop(480, 800, 1.7, eio(seg(lt, itch, itch + 0.5)), eio(seg(lt, peel, peel + 0.8)));
        ctx.save(); ctx.globalAlpha = eio(seg(lt, itch, itch + 0.4)) * (0.4 + 0.2 * Math.sin(lt * 6));
        ell(480, 800 - 118 * 1.7, 170, 70, C.red); ctx.restore();
        K.woman({ x: 830, y: 1030, s: 0.76, eyes: 'wide', brow: 1, mouth: 'o', frown: true });
        K.pill('حكة وتقشر', 480, 360, 62, C.red, C.white, lt > itch ? eob(seg(lt, itch, itch + 0.3)) : 0);
        K.tag('تقشر · Peeling', 480, 1170, 480, 1000, 52, lt > peel ? eob(seg(lt, peel, peel + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + itch, 'pop'); cue(st + peel, 'zip', { gain: 0.5 });
  }

  // ── S9 · antifungal cream, dermatologist if spreading ───────────────────
  {
    const st = cut(9), anti = Wd('فطريات', 9) - st, spread = Wd('الانتشار', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 750], note: 'doctor applies antifungal tube, clinic cross on الانتشار',
      draw(lt) {
        bg();
        footTop(360, 830, 1.3, 1 - eio(seg(lt, anti, anti + 1.0)) * 0.8);
        // cream tube
        const tk = eio(seg(lt, anti, anti + 0.5));
        ctx.save(); ctx.translate(560, 560 + Math.sin(lt * 2.4) * 8); ctx.rotate(-0.7); ctx.globalAlpha = clamp(tk * 2);
        rr(-46, -150, 92, 220, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        rr(-46, -150, 92, 60, 18); ctx.fillStyle = '#9BC53D'; ctx.fill();
        rr(-20, 70, 40, 40, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
        if (tk > 0.4) { ctx.save(); ctx.globalAlpha = (tk - 0.4); ell(430, 700, 60, 26, C.white); ctx.restore(); }
        doctor(810, 950, 0.95, { look: -1 });
        K.clinicCross(250, 360, 0.85, eob(seg(lt, spread, spread + 0.35)));
        K.tag('مضاد فطريات · Antifungal', 560, 330, 540, 480, 48, lt > anti ? eob(seg(lt, anti, anti + 0.3)) : 0);
        K.pill('طبيب جلدية عند الانتشار', 540, 1180, 54, C.ink, C.yellow, lt > spread ? eob(seg(lt, spread, spread + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + anti, 'plop', { gain: 0.6 }); cue(st + spread, 'pop');
  }

  // ── S10 · the court rules: dry sock, dry foot ───────────────────────────
  {
    const st = cut(10), rule = Wd('تحكم', 10) - st, dry = Wd('جاف', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'gavel slams on تحكم, verdict pills on جاف',
      draw(lt) {
        bg();
        // bench
        rr(140, 980, 800, 190, 24); ctx.fillStyle = '#8A5A30'; ctx.fill();
        rr(140, 980, 800, 44, 20); ctx.fillStyle = '#6B4226'; ctx.fill();
        const slamK = eio(seg(lt, rule, rule + 0.35));
        gavel(540, 700, 1.1, lerp(-0.9, -0.15, slamK));
        if (lt > rule) K.burst(540, 940, 2.0, clamp(1 - (lt - rule) * 1.6));
        sock(300, 620, 1.0, 0, -0.08, '#BFE3B8');
        footTop(790, 640, 0.95, 0);
        K.pill('المحكمة تحكم!', 540, 330, 64, C.ink, C.yellow, lt > rule ? eob(seg(lt, rule, rule + 0.3)) : 0);
        K.pill('جورب جاف', 300, 420, 56, C.ink, C.white, lt > dry ? eob(seg(lt, dry, dry + 0.3)) : 0);
        K.pill('قدم جافة دائماً', 790, 420, 56, C.ink, C.white, lt > dry + 0.3 ? eob(seg(lt, dry + 0.3, dry + 0.6)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + rule, 'slam'); cue(st + dry, 'pop');
  }

  // ── S11 · verdict: moisture guilty, drying innocent ─────────────────────
  {
    const st = cut(11), guilty = Wd('متهمة', 11) - st, innocent = Wd('بريء', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'doctor-judge verdict pills',
      draw(lt) {
        bg();
        doctor(540, 1000, 0.92, { arm: K.ARM.point, look: 0 });
        gavel(790, 560, 0.85, -0.4 + Math.sin(lt * 2) * 0.1);
        sock(300, 600, 1.05, 1);
        ctx.save(); ctx.translate(300, 600);
        for (let i = 0; i < 5; i++) line([[-70, -190], [-70 + Math.cos(i * 1.26) * 6, -190]], C.ink, 4);
        ctx.restore();
        K.pill('رطوبة متهمة', 300, 380, 60, C.red, C.white, lt > guilty ? eob(seg(lt, guilty, guilty + 0.3)) : 0);
        K.pill('تجفيف بريء', 790, 380, 60, C.ink, C.yellow, lt > innocent ? eob(seg(lt, innocent, innocent + 0.3)) : 0);
        K.pill('حكم المحكمة', 540, 1200, 58, C.ink, C.white, lt > innocent + 0.3 ? eob(seg(lt, innocent + 0.3, innocent + 0.6)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + guilty, 'thud', { gain: 0.6 }); cue(st + innocent, 'sparkle', { dur: 0.9, gain: 0.5 });
  }

  // ── S12 · brand end card ────────────────────────────────────────────────
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        sock(540, 520, 1.5, 0, 0, '#BFE3B8');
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
