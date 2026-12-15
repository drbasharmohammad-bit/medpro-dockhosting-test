// g608 syringe through time — Inside Out. 13 shots, one per dialogue line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, modern) · طبيبة قديمة (female, sepia era).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, rr, circle, ell, line, fillAll, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const sepia = () => { ctx.fillStyle = '#EFE3CC'; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── local props ──────────────────────────────────────────────────────────
  function syringeOld(x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    // glass barrel
    rr(-52, -170, 104, 250, 18); ctx.fillStyle = 'rgba(210,230,240,0.85)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#7A8A94'; ctx.stroke();
    rr(-52, -30, 104, 110, 14); ctx.fillStyle = '#C9A86A'; ctx.fill();
    for (let i = 0; i < 4; i++) line([[-52, -120 + i * 34], [-24, -120 + i * 34]], '#7A8A94', 5);
    // metal hub + thick needle
    rr(-20, 80, 40, 34, 6); ctx.fillStyle = '#9AA7B0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, 114); ctx.lineTo(7, 114); ctx.lineTo(2, 240); ctx.lineTo(-2, 240); ctx.closePath(); ctx.fillStyle = '#7A8A94'; ctx.fill();
    // plunger
    rr(-8, -240, 16, 74, 6); ctx.fillStyle = '#9AA7B0'; ctx.fill();
    rr(-44, -252, 88, 20, 9); ctx.fillStyle = '#7A8A94'; ctx.fill();
    ell(-20, -120, 12, 60, 'rgba(255,255,255,0.7)');
    ctx.restore();
  }
  function syringeNew(x, y, s, rot = 0, plunger = 0.5, cap = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(-40, -160, 80, 230, 14); ctx.fillStyle = 'rgba(240,248,252,0.95)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.cyan; ctx.stroke();
    const fillH = 230 * (1 - plunger) * 0.7;
    rr(-40, 70 - fillH, 80, fillH, 10); ctx.fillStyle = '#7FDDF2'; ctx.fill();
    for (let i = 0; i < 6; i++) line([[18, -120 + i * 32], [40, -120 + i * 32]], C.ink, 4);
    rr(-14, 70, 28, 26, 5); ctx.fillStyle = C.cyan; ctx.fill();
    if (cap) { rr(-16, 96, 32, 120, 10); ctx.fillStyle = C.red; ctx.fill(); }
    else { line([[0, 96], [0, 230]], '#B9CBD6', 5); }
    rr(-7, -230 + plunger * 40, 14, 74, 6); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.cyan; ctx.stroke();
    rr(-38, -242 + plunger * 40, 76, 18, 8); ctx.fillStyle = C.cyan; ctx.fill();
    ctx.restore();
  }
  function vial(x, y, s, col = '#9BC53D') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-36, -60, 72, 130, 14); ctx.fillStyle = 'rgba(240,248,252,0.95)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(-36, -6, 72, 76, 12); ctx.fillStyle = col; ctx.fill();
    rr(-26, -88, 52, 30, 8); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  function sharpsBox(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-110, -80, 220, 190, 18); ctx.fillStyle = '#F5C518'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(-110, -80, 220, 40, 16); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    rr(-60, -66, 120, 14, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.save(); ctx.translate(0, 30); ctx.rotate(0.6);
    rr(-34, -34, 68, 68, 10); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    line([[0, -34], [0, 34]], C.ink, 5); line([[-34, 0], [34, 0]], C.ink, 5); ctx.restore();
    ctx.restore();
  }
  function armMuscle(x, y, s, glow = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-240, -70, 430, 140, 66); ctx.fillStyle = C.skin; ctx.fill();
    ell(-60, -66, 130, 62, C.skin); // deltoid bump
    ctx.save(); ctx.globalAlpha = glow * 0.6; ell(-60, -40, 90, 60, C.cyan); ctx.restore();
    ctx.restore();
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

  // ── S0 · hook: old glass syringe beside modern sterile needle ───────────
  {
    const st = cut(0), glass = Wd('زجاجية', 0) - st, sterile = Wd('معقمة', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 750], note: 'museum shelf: old vs modern syringe, labels Old/Modern',
      draw(lt) {
        ctx.fillStyle = '#EFE3CC'; ctx.fillRect(-300, -300, W / 2 + 300, H + 600);
        ctx.fillStyle = '#EAF6FB'; ctx.fillRect(W / 2, -300, W / 2 + 300, H + 600);
        rr(90, 1010, 900, 34, 14); ctx.fillStyle = '#8A5A30'; ctx.fill();
        syringeOld(300, 680, 1.25, -0.06);
        syringeNew(780, 680, 1.25, 0.06, 0.5, true);
        K.pill('قديمة · Old', 300, 360, 54, C.ink, '#EFE3CC', lt > glass ? eob(seg(lt, glass, glass + 0.3)) : 0);
        K.pill('حديثة · Modern', 780, 360, 54, C.ink, C.cyan, lt > sterile ? eob(seg(lt, sterile, sterile + 0.3)) : 0);
        K.pill('لقاء عبر الزمن', 540, 1180, 58, C.ink, C.yellow, lt > sterile + 0.3 ? eob(seg(lt, sterile + 0.3, sterile + 0.6)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + glass, 'pop'); cue(st + sterile, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  // ── S1 · old doctor: medicine by mouth, or cauterize ────────────────────
  {
    const st = cut(1), mouth = Wd('بالفم', 1) - st, burn = Wd('نحرقه', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 770], note: 'sepia old doctor with spoon on بالفم, cautery flame on نحرقه',
      draw(lt) {
        sepia();
        K.woman({ x: 400, y: 930, s: 1.02, arm: K.ARM.mouth, eyes: 'n', mouth: 'flat', brow: 0.3 });
        // spoon with medicine
        ctx.save(); ctx.translate(560, 560); ctx.rotate(-0.4);
        ell(0, 0, 44, 20, '#B9CBD6'); line([[30, 8], [120, 60]], '#9AA7B0', 12);
        ell(-4, -4, 30, 12, '#9BC53D'); ctx.restore();
        // cautery flame
        const fk = eio(seg(lt, burn, burn + 0.5));
        if (fk > 0) {
          ctx.save(); ctx.translate(800, 620); ctx.scale(fk, fk);
          ctx.beginPath(); ctx.moveTo(0, -90); ctx.bezierCurveTo(44, -30, 40, 30, 0, 54); ctx.bezierCurveTo(-40, 30, -44, -30, 0, -90); ctx.closePath();
          ctx.fillStyle = '#E07B39'; ctx.fill();
          ctx.beginPath(); ctx.moveTo(0, -44); ctx.bezierCurveTo(24, -10, 20, 26, 0, 38); ctx.bezierCurveTo(-20, 26, -24, -10, 0, -44); ctx.closePath();
          ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
          K.redX(800, 620, eob(seg(lt, burn + 0.4, burn + 0.7)) * 0.4);
        }
        K.pill('دواء بالفم', 400, 360, 58, C.ink, C.white, lt > mouth ? eob(seg(lt, mouth, mouth + 0.3)) : 0);
        K.pill('كيّ على الجلد', 800, 400, 54, C.red, C.white, lt > burn ? eob(seg(lt, burn, burn + 0.3)) : 0);
        K.pill('طبيبة قديمة', 540, 1180, 56, C.ink, '#EFE3CC', eob(seg(lt, 0.15, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + mouth, 'gulp', { gain: 0.5 }); cue(st + burn, 'sizzle', { dur: 0.8, gain: 0.5 });
  }

  // ── S2 · modern doctor: injection reaches blood or muscle precisely ─────
  {
    const st = cut(2), inj = Wd('والحقنة', 2) - st, musc = Wd('العضلة', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 750], note: 'doctor, syringe to arm muscle on العضلة, label Injection',
      draw(lt) {
        bg();
        armMuscle(420, 900, 1.15, eio(seg(lt, musc, musc + 0.5)));
        const pk = eio(seg(lt, inj, inj + 0.6));
        syringeNew(360, lerp(430, 640, pk), 1.15, 0.12, lerp(0.2, 0.75, eio(seg(lt, musc, musc + 0.7))));
        doctor(820, 950, 0.95, { look: -1 });
        K.tag('حقنة · Injection', 360, 300, 360, 470, 54, lt > inj ? eob(seg(lt, inj, inj + 0.3)) : 0);
        K.pill('للدم أو العضلة بدقة', 540, 1180, 56, C.ink, C.cyan, lt > musc ? eob(seg(lt, musc, musc + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + inj, 'pop'); cue(st + musc, 'plop', { gain: 0.6 });
  }

  // ── S3 · one needle reused for many patients after boiling ──────────────
  {
    const st = cut(3), one = Wd('واحدة', 3) - st, boil = Wd('غليها', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'sepia: same needle, patient queue, boiling pot steam',
      draw(lt) {
        sepia();
        syringeOld(540, 560, 1.2, 0);
        // patient queue heads
        for (let i = 0; i < 3; i++) {
          const hx = 270 + i * 270, hy = 1010;
          circle(hx, hy, 74, C.skin); ell(hx, hy - 56, 76, 40, C.hair);
          circle(hx - 26, hy + 2, 8, C.ink); circle(hx + 26, hy + 2, 8, C.ink);
          ctx.beginPath(); ctx.arc(hx, hy + 34, 20, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.stroke();
          const ak = eio(seg(lt, one + i * 0.22, one + i * 0.22 + 0.3));
          if (ak > 0) K.arrow(hx, hy - 150, 90 * ak, Math.PI / 2, ak);
        }
        // boiling pot
        const bk = eio(seg(lt, boil, boil + 0.5));
        if (bk > 0) {
          ctx.save(); ctx.translate(850, 430); ctx.scale(bk, bk);
          rr(-84, -10, 168, 96, 18); ctx.fillStyle = '#5A6B76'; ctx.fill();
          ell(0, -12, 84, 18, '#BFE3F2');
          for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.7; ell(-40 + i * 40, -52 - Math.sin(lt * 3 + i) * 8, 16, 26, C.white); }
          ctx.restore();
        }
        K.warning(210, 400, eob(seg(lt, one, one + 0.3)) * 0.85);
        K.pill('إبرة واحدة لمرضى كثيرين', 540, 1180, 54, C.red, C.white, lt > one ? eob(seg(lt, one, one + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + one, 'pop'); cue(st + boil, 'bubbles', { dur: 1.2, gain: 0.5 });
  }

  // ── S4 · today: sterile single-use, then sharps container ───────────────
  {
    const st = cut(4), once = Wd('لمرة', 4) - st, box = Wd('حاوية', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 750], note: 'sterile syringe drops into sharps box on حاوية',
      draw(lt) {
        bg();
        sharpsBox(680, 920, 1.25);
        const dk = eio(seg(lt, box, box + 0.7));
        syringeNew(lerp(360, 680, dk), lerp(560, 760, dk * dk), 1.15, lerp(0.1, 0.5, dk), 0.8, false);
        if (lt > box + 0.5) K.burst(680, 800, 1.8, clamp(1 - (lt - box - 0.5) * 1.8));
        K.pill('مرة واحدة · Single Use', 380, 340, 52, C.ink, C.cyan, lt > once ? eob(seg(lt, once, once + 0.3)) : 0);
        K.tag('حاوية حادة · Sharps Box', 680, 560, 680, 800, 48, lt > box ? eob(seg(lt, box, box + 0.3)) : 0);
        K.pill('معقمة وآمنة', 540, 1180, 58, C.ink, C.yellow, lt > box + 0.4 ? eob(seg(lt, box + 0.4, box + 0.7)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + once, 'pop'); cue(st + box, 'slide', { dur: 0.7 }); cue(st + box + 0.6, 'thud', { gain: 0.6 });
  }

  // ── S5 · vaccines, insulin, local anesthesia ────────────────────────────
  {
    const st = cut(5), vac = Wd('ولقاحات', 5) - st, ins = Wd('وأنسيولين', 5) - st, loc = Wd('موضعي', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 750], note: 'three icons: vaccine vial, insulin pen, numbing patch',
      draw(lt) {
        bg();
        const v1 = eob(seg(lt, vac, vac + 0.35)); if (v1 > 0) { vial(270, 640, 1.5 * v1, '#9BC53D'); syringeNew(360, 560, 0.8 * v1, -0.4, 0.3); }
        const v2 = eob(seg(lt, ins, ins + 0.35));
        if (v2 > 0) { ctx.save(); ctx.translate(560, 640); ctx.rotate(-0.5); ctx.scale(v2, v2);
          rr(-30, -190, 60, 300, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
          rr(-30, -190, 60, 80, 22); ctx.fillStyle = C.cyan; ctx.fill();
          line([[0, 110], [0, 180]], '#B9CBD6', 5); ctx.restore(); }
        const v3 = eob(seg(lt, loc, loc + 0.35));
        if (v3 > 0) { ctx.save(); ctx.translate(830, 640); ctx.scale(v3, v3);
          armMuscle(0, 30, 0.62, 0.6); rr(-70, -66, 140, 76, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.cyan; ctx.stroke();
          circle(0, -28, 12, C.cyan); ctx.restore(); }
        K.pill('لقاحات · Vaccines', 255, 380, 38, C.ink, C.white, lt > vac ? eob(seg(lt, vac, vac + 0.3)) : 0);
        K.pill('أنسيولين · Insulin', 550, 380, 38, C.ink, C.white, lt > ins ? eob(seg(lt, ins, ins + 0.3)) : 0);
        K.pill('تخدير موضعي', 835, 380, 42, C.ink, C.white, lt > loc ? eob(seg(lt, loc, loc + 0.3)) : 0);
        K.pill('كلها بالحقنة', 540, 1180, 58, C.ink, C.yellow, lt > loc + 0.4 ? eob(seg(lt, loc + 0.4, loc + 0.7)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + vac, 'pop'); cue(st + ins, 'pop', { gain: 0.7 }); cue(st + loc, 'pop', { gain: 0.7 });
  }

  // ── S6 · measured dose in millilitres ───────────────────────────────────
  {
    const st = cut(6), meas = Wd('محسوبة', 6) - st, ml = Wd('بالملي', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 740], zoom: 0.18, note: 'barrel close-up, plunger stops at exact ml line',
      draw(lt) {
        bg();
        const pk = eio(seg(lt, ml, ml + 0.8));
        syringeNew(480, 760, 2.1, 0, lerp(0.15, 0.62, pk));
        // ml ruler
        ctx.save(); ctx.translate(700, 760);
        rr(-14, -330, 28, 560, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
        for (let i = 0; i < 6; i++) { line([[-14, -260 + i * 92], [i % 2 ? 8 : 22, -260 + i * 92]], C.ink, 5); }
        const ly = lerp(-260, -260 + 3 * 92, pk);
        line([[-120, ly], [60, ly]], C.red, 9);
        ctx.restore();
        K.pill('جرعة محسوبة', 480, 320, 60, C.ink, C.white, lt > meas ? eob(seg(lt, meas, meas + 0.3)) : 0);
        K.tag('بالملليلتر · mL', 720, 400, 660, 620, 54, lt > ml ? eob(seg(lt, ml, ml + 0.3)) : 0);
        K.pill('علاج أسرع وأدق', 540, 1180, 58, C.ink, C.cyan, lt > ml + 0.5 ? eob(seg(lt, ml + 0.5, ml + 0.8)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + meas, 'pop'); cue(st + ml, 'slide', { dur: 0.8, gain: 0.5 });
  }

  // ── S7 · fear of the needle ─────────────────────────────────────────────
  {
    const st = cut(7), fear = Wd('خوف', 7) - st, kids = Wd('الأطفال', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'worried child + adult, needle shadow looms',
      draw(lt) {
        bg();
        ctx.save(); ctx.globalAlpha = 0.16; syringeNew(830, 480, 2.6, 0.5, 0.4); ctx.restore();
        K.woman({ x: 330, y: 980, s: 0.66, eyes: 'wide', brow: 1, mouth: 'o', frown: true });
        K.man({ x: 700, y: 940, s: 0.95, arm: K.ARM.down, eyes: 'wide', brow: 1, mouth: 'flat', frown: true, look: -1 });
        K.shockLines(330, 640, 150, lt > fear ? clamp((lt - fear) * 4) : 0);
        K.shockLines(700, 560, 190, lt > kids ? clamp((lt - kids) * 4) : 0);
        K.pill('خوف الإبرة؟', 540, 330, 64, C.red, C.white, lt > fear ? eob(seg(lt, fear, fear + 0.3)) : 0);
        K.pill('عند الأطفال والكبار', 540, 1180, 56, C.ink, C.white, lt > kids ? eob(seg(lt, kids, kids + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fear, 'boing', { gain: 0.5 }); cue(st + kids, 'pop');
  }

  // ── S8 · numbing + distraction: mercy with little pain ──────────────────
  {
    const st = cut(8), numb = Wd('تخدير', 8) - st, distr = Wd('وتشتيت', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 750], note: 'numbing cream sparkles on تخدير, balloon distraction on تشتيت',
      draw(lt) {
        bg();
        armMuscle(430, 830, 1.2, eio(seg(lt, numb, numb + 0.5)));
        const nk = eio(seg(lt, numb, numb + 0.5));
        if (nk > 0) { ctx.save(); ctx.translate(360, 760); ctx.globalAlpha = nk;
          rr(-90, -46, 180, 92, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.cyan; ctx.stroke(); ctx.restore(); }
        syringeNew(360, 560, 0.95, 0.1, 0.6);
        // balloon distraction
        const bk = eob(seg(lt, distr, distr + 0.4));
        if (bk > 0) { ctx.save(); ctx.translate(800, 520 + Math.sin(lt * 2.2) * 16); ctx.scale(bk, bk);
          ell(0, 0, 96, 118, C.red); ell(-30, -40, 26, 40, C.pinkLight);
          ctx.beginPath(); ctx.moveTo(0, 118); ctx.quadraticCurveTo(20, 180, -6, 240); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
        K.woman({ x: 800, y: 1010, s: 0.78, look: 1, eyes: 'n', mouth: lt > distr ? 'grin' : 'smile' });
        K.tag('تخدير جلد · Numbing', 360, 340, 360, 700, 50, lt > numb ? eob(seg(lt, numb, numb + 0.3)) : 0);
        K.pill('تشتيت انتباه', 800, 330, 56, C.ink, C.yellow, lt > distr ? eob(seg(lt, distr, distr + 0.3)) : 0);
        K.pill('رحمة بلا ألم كبير', 540, 1180, 56, C.ink, C.white, lt > distr + 0.4 ? eob(seg(lt, distr + 0.4, distr + 0.7)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + numb, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + distr, 'pop');
  }

  // ── S9 · every precise dose saves time and life ─────────────────────────
  {
    const st = cut(9), prec = Wd('دقيقة', 9) - st, save = Wd('تنقذ', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 750], note: 'syringe + beating heart + stopwatch on تنقذ',
      draw(lt) {
        bg();
        syringeNew(300, 640, 1.3, -0.08, 0.55);
        K.heart(640, 620, 1.15, 0.5 + 0.5 * Math.sin(lt * 5.2));
        K.stopwatch(870, 860, 0.62, lt * 3.4);
        K.pill('جرعة دقيقة', 300, 350, 58, C.ink, C.cyan, lt > prec ? eob(seg(lt, prec, prec + 0.3)) : 0);
        K.pill('تنقذ وقتاً وحياة', 620, 350, 58, C.red, C.white, lt > save ? eob(seg(lt, save, save + 0.3)) : 0);
        K.tag('قلب · Heart', 640, 900, 640, 740, 52, lt > save ? eob(seg(lt, save, save + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + prec, 'pop'); cue(st + save, 'sparkle', { dur: 1, gain: 0.5 });
  }

  // ── S10 · a thin sterile needle changed all our medicine ────────────────
  {
    const st = cut(10), thin = Wd('رفيعة', 10) - st, med = Wd('طبنا', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 750], note: 'hero modern syringe glows, timeline old to new',
      draw(lt) {
        bg();
        syringeOld(240, 700, 0.85, -0.1);
        const ak = eio(seg(lt, thin, thin + 0.6));
        K.arrow(470, 700, 200 * ak, 0, ak);
        ctx.save(); ctx.globalAlpha = 0.35 + 0.2 * Math.sin(lt * 4); ell(760, 700, 190, 300, C.cyan); ctx.restore();
        syringeNew(760, 700, 1.5, 0.05, 0.5, true);
        K.pill('إبرة رفيعة معقمة', 760, 330, 56, C.ink, C.cyan, lt > thin ? eob(seg(lt, thin, thin + 0.3)) : 0);
        K.pill('غيّرت طبنا كله', 540, 1180, 62, C.ink, C.yellow, lt > med ? eob(seg(lt, med, med + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + thin, 'slide', { dur: 0.7 }); cue(st + med, 'sparkle', { dur: 1, gain: 0.6 });
  }

  // ── S11 · meeting through time ──────────────────────────────────────────
  {
    const st = cut(11), time = Wd('الزمن', 11) - st, prec = Wd('دقيقة', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'split eras, doctor centre, from mouth medicine to precise dose',
      draw(lt) {
        ctx.fillStyle = '#EFE3CC'; ctx.fillRect(-300, -300, W / 2 + 300, H + 600);
        ctx.fillStyle = '#EAF6FB'; ctx.fillRect(W / 2, -300, W / 2 + 300, H + 600);
        K.woman({ x: 260, y: 950, s: 0.85, eyes: 'n', mouth: 'smile' });
        syringeOld(145, 345, 0.62, -0.08);
        doctor(800, 950, 0.9, { look: -1 });
        syringeNew(935, 345, 0.7, 0.08, 0.5, true);
        const ak = eio(seg(lt, time, time + 0.7));
        K.arrow(540, 345, 300 * ak, 0, ak);
        K.pill('دواء فم', 260, 560, 56, C.ink, C.white, lt > time ? eob(seg(lt, time, time + 0.3)) : 0);
        K.pill('جرعة دقيقة', 800, 560, 56, C.ink, C.cyan, lt > prec ? eob(seg(lt, prec, prec + 0.3)) : 0);
        K.pill('لقاء عبر الزمن', 540, 1180, 60, C.ink, C.yellow, lt > prec + 0.3 ? eob(seg(lt, prec + 0.3, prec + 0.6)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + time, 'slide', { dur: 0.8 }); cue(st + prec, 'pop');
  }

  // ── S12 · brand end card ────────────────────────────────────────────────
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        syringeNew(540, 520, 1.3, 0.2, 0.5, true);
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
