// g604 chocolate–acne myth — Inside Out. 13 shots, reveals on Wd() anchors (≤2.5s beats).
// Cast: دكتور ميدبرو (M, man) · زقزوق/محققة الأساطير (F, woman) + chocolate/face props.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, rr, circle, ell, line, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const bob = (lt, a = 8) => Math.sin(lt * 2.2) * a;

  function choc(x, y, s, rot = 0, bite = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(-110, -160, 220, 320, 26); ctx.fillStyle = '#5A3A22'; ctx.fill();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
      rr(-96 + c * 100, -146 + r * 76, 88, 64, 14); ctx.fillStyle = '#7A4E2C'; ctx.fill();
      ell(-70 + c * 100, -132 + r * 76, 18, 8, '#9A6A3E', -0.3);
    }
    if (bite > 0) { ctx.globalCompositeOperation = 'destination-out'; circle(112, -150, 52 * bite, '#000'); circle(120, -90, 36 * bite, '#000'); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
  }
  function face(x, y, s, pimples = 0, lt = 0, mood = 'flat') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ell(0, -120, 150, 120, C.hair);
    ell(0, 0, 135, 150, C.skin);
    ctx.beginPath(); ctx.moveTo(-135, -30); ctx.quadraticCurveTo(-140, -140, 0, -152); ctx.quadraticCurveTo(140, -140, 135, -30);
    ctx.quadraticCurveTo(90, -80, 0, -84); ctx.quadraticCurveTo(-90, -80, -135, -30); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
    for (const sd of [-1, 1]) { ell(sd * 52, -6, 13, 17, C.ink); circle(sd * 57, -12, 5, C.white); }
    ctx.strokeStyle = C.hair; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-78, -42); ctx.quadraticCurveTo(-52, -56, -26, -44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, -44); ctx.quadraticCurveTo(52, -56, 78, -42); ctx.stroke();
    ctx.strokeStyle = C.mouth; ctx.lineWidth = 8;
    if (mood === 'smile') { ctx.beginPath(); ctx.moveTo(-30, 66); ctx.quadraticCurveTo(0, 92, 30, 66); ctx.stroke(); }
    else if (mood === 'o') { ell(0, 76, 20, 26, C.mouth); }
    else { ctx.beginPath(); ctx.moveTo(-24, 74); ctx.lineTo(24, 74); ctx.stroke(); }
    const spots = [[-70, 40], [60, 30], [-30, 95], [85, 70], [-95, -5], [20, 45], [-55, 120], [70, 115]];
    for (let i = 0; i < Math.min(pimples, spots.length); i++) {
      const [px, py] = spots[i], pulse = 1 + 0.12 * Math.sin(lt * 5 + i);
      circle(px, py, 17 * pulse, C.red); circle(px, py, 8 * pulse, C.pinkLight);
    }
    ctx.restore();
  }
  function mirror(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-190, -280, 380, 560, 60); ctx.fillStyle = C.sky; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = '#8A6A3F'; ctx.stroke();
    ctx.globalAlpha = 0.5; ctx.save(); ctx.beginPath(); ctx.moveTo(-120, 260); ctx.lineTo(60, -260); ctx.lineTo(150, -260); ctx.lineTo(-30, 260); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
    ctx.restore();
  }
  function germ(x, y, s, lt = 0, col = C.leaf) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    circle(0, 0, 44, col);
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + lt * 1.5; line([[Math.cos(a) * 40, Math.sin(a) * 40], [Math.cos(a) * 64, Math.sin(a) * 64]], col, 9); }
    circle(-13, -8, 7, C.ink); circle(15, -8, 7, C.ink);
    ctx.restore();
  }
  function dna(x, y, s, lt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const ph of [0, Math.PI]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) { const yy = -110 + i * 9.2, xx = Math.sin(i * 0.55 + ph + lt) * 42; i === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
      ctx.strokeStyle = ph === 0 ? C.shirt : C.pink; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
    }
    for (let i = 0; i < 6; i++) { const yy = -100 + i * 40, xx = Math.sin(i * 2.2 + lt) * 42; line([[-xx, yy], [xx, yy]], C.ink, 6); }
    ctx.restore();
  }
  function checkMark(x, y, s, a) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    circle(0, 0, 62, C.leaf); ctx.strokeStyle = C.white; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 2); ctx.lineTo(-8, 26); ctx.lineTo(34, -26); ctx.stroke(); ctx.restore();
  }

  // ── S0 · mirror hook: chocolate accused ──
  {
    const st = cut(0), chocW = Wd('شوكولاتة', 0) - st, mir = Wd('مرآة', 0) - st, pim = Wd('بالبثور', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'chocolate pops on شوكولاتة, pimples on بالبثور',
      draw(lt) {
        K.room();
        mirror(640, 720, 1.0);
        face(640, 720, 1.05, lt > pim ? Math.floor(eio(seg(lt, pim, pim + 1.0)) * 6) : 0, lt, lt > pim ? 'o' : 'flat');
        const p = eob(seg(lt, chocW, chocW + 0.4));
        choc(260, 680 + bob(lt), 0.95 * p, -0.12);
        ctx.save(); ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.moveTo(260, 320); ctx.lineTo(150, 820); ctx.lineTo(380, 820); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
        K.tag('الشوكولاتة · Chocolate', 260, 330, 260, 500, 50, lt > chocW ? eob(seg(lt, chocW, chocW + 0.3)) : 0);
        if (lt > mir) K.burst(640, 560, 2.0, clamp(1 - (lt - mir) * 1.1));
      } });
    cue(st + chocW, 'pop'); cue(st + pim, 'pop', { gain: 0.7 });
  }

  // ── S1 · investigator: chocolate alone is not the cause ──
  {
    const st = cut(1), not = Wd('ليست', 1) - st, acne = Wd('شبابك', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'magnifier clears chocolate on ليست, acne tag on شبابك',
      draw(lt) {
        bg();
        K.woman({ x: 300, y: 920, s: 1.05, arm: K.ARM.point, finger: 0.1, mouth: 'smirk', smirk: true, look: 1 });
        K.pill('محققة الأساطير', 300, 330, 52, C.pinkDark, C.white, eob(seg(lt, 0.1, 0.4)));
        choc(720, 700 + bob(lt), 1.05, 0.08);
        const mx = 720 + Math.sin(lt * 2.4) * 60, my = 660 + Math.cos(lt * 2.4) * 50;
        circle(mx, my, 95, 'rgba(191,227,242,0.35)'); ctx.beginPath(); ctx.arc(mx, my, 95, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.stroke();
        line([[mx + 66, my + 66], [mx + 140, my + 140]], C.ink, 22);
        checkMark(860, 470, eob(seg(lt, not, not + 0.35)), lt > not ? 1 : 0);
        K.tag('حب الشباب · Acne', 720, 1080, 720, 900, 54, lt > acne ? eob(seg(lt, acne, acne + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + not, 'sparkle', { dur: 0.8 }); cue(st + acne, 'pop');
  }

  // ── S2 · زقزوق: every bite, a new pimple ──
  {
    const st = cut(2), ate = Wd('أكلتها', 2) - st, pim = Wd('بثرة', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'bite on أكلتها, pimple pops on بثرة',
      draw(lt) {
        bg();
        face(640, 700, 1.25, lt > pim ? 3 : 1, lt, lt > pim ? 'o' : 'flat');
        const bite = eio(seg(lt, ate, ate + 0.5));
        choc(250, 620 + bob(lt), 0.9, 0.25, bite);
        if (lt > pim) { K.burst(700, 640, 2.0, clamp(1 - (lt - pim) * 1.2)); K.shockLines(640, 480, 210, clamp((lt - pim) * 5)); }
        K.pill('بثرة جديدة؟ · New pimple?', 640, 1060, 52, C.red, C.white, lt > pim ? eob(seg(lt, pim, pim + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ate, 'gulp', { gain: 0.6 }); cue(st + pim, 'pop');
  }

  // ── S3 · doctor: the real causes ──
  {
    const st = cut(3), hor = Wd('هرمونات', 3) - st, bac = Wd('وبكتيريا', 3) - st, gen = Wd('ووراثة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'hormones/oil/bacteria/genes icons on their words',
      draw(lt) {
        bg();
        K.man({ x: 540, y: 1210, s: 0.68, arm: K.ARM.point, finger: 0.15, mouth: 'smile' });
        const cells = [
          [280, 470, hor, 'هرمونات · Hormones'], [800, 470, hor + 0.45, 'دهون جلد · Skin oil'],
          [280, 790, bac, 'بكتيريا · Bacteria'], [800, 790, gen, 'وراثة · Genetics'],
        ];
        cells.forEach(([x, y, at, txt], i) => {
          if (lt <= at) return;
          const p = eob(seg(lt, at, at + 0.35));
          if (i === 0) { ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.strokeStyle = C.pink; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const xx = -90 + k * 9, yy = Math.sin(k * 0.9 + lt * 4) * 34; k === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.stroke(); ctx.restore(); }
          if (i === 1) { ell(x, y, 52 * p, 68 * p, C.yellow); ell(x - 16, y - 22, 16, 24, C.white, -0.3); }
          if (i === 2) germ(x, y, p, lt);
          if (i === 3) dna(x, y, p, lt);
          K.pill(txt, x, y + 150, 42, C.ink, C.white, p);
        });
      } });
    cue(st, 'whoosh'); cue(st + hor, 'pop'); cue(st + bac, 'pop'); cue(st + gen, 'pop');
  }

  // ── S4 · high-sugar foods in general? ──
  {
    const st = cut(4), sug = Wd('السكر', 4) - st, gen = Wd('عموما', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'sugar foods on السكر, ؟ on عموما',
      draw(lt) {
        bg();
        K.woman({ x: 320, y: 920, s: 1.05, eyes: lt > gen ? 'wide' : 'n', brow: lt > gen ? 1 : 0.4, mouth: lt > gen ? 'o' : 'flat', look: 1 });
        const p = eob(seg(lt, sug, sug + 0.4));
        for (let i = 0; i < 3; i++) { rr(640 + i * 30, 820 - i * 80, 84, 84, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gumEdge; ctx.stroke(); }
        rr(820, 560, 110, 240, 24); ctx.fillStyle = C.red; ctx.fill(); rr(820, 640, 110, 70, 8); ctx.fillStyle = C.white; ctx.fill();
        ctx.fillStyle = C.red; ctx.font = '900 52px ThmanyahSans, Inter'; ctx.textAlign = 'center'; ctx.fillText('غازي', 875, 692);
        K.tag('سكر عالٍ · High sugar', 760, 420, 760, 560, 50, lt > sug ? eob(seg(lt, sug, sug + 0.3)) : 0);
        if (lt > gen) { bigText('؟', 760, 290, 180, C.yellow, 0.08, eob(seg(lt, gen, gen + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + sug, 'pop'); cue(st + gen, 'boing', { gain: 0.6 });
  }

  // ── S5 · doctor: may raise inflammation for some ──
  {
    const st = cut(5), inf = Wd('الالتهاب', 5) - st, some = Wd('البعض', 5) - st, per = Wd('الشخصي', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'inflammation meter rises on الالتهاب, personal chart on الشخصي',
      draw(lt) {
        K.room();
        K.man({ x: 300, y: 920, s: 1.05, arm: K.ARM.point, finger: 0.15, mouth: 'smile', look: 1 });
        const rise = eio(seg(lt, inf, inf + 1.0));
        rr(600, 460, 140, 340, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
        const h = lerp(90, 250, rise); rr(600, 800 - h, 140, h, 18); ctx.fillStyle = C.red; ctx.fill();
        K.pill('الالتهاب · Inflammation', 670, 390, 44, C.ink, C.white, lt > inf ? eob(seg(lt, inf, inf + 0.3)) : 0);
        if (lt > some) { face(890, 450, 0.55, 2, lt, 'flat'); K.pill('عند البعض · For some', 890, 570, 42, C.ink, C.white, eob(seg(lt, some, some + 0.3))); }
        if (lt > per) {
          rr(810, 640, 170, 220, 16); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.strokeStyle = C.shirt; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(830, 800); ctx.lineTo(865, 720); ctx.lineTo(900, 760); ctx.lineTo(950, 680); ctx.stroke();
          K.pill('نمطك الشخصي · Your pattern', 895, 930, 42, C.ink, C.yellow, eob(seg(lt, per, per + 0.3)));
        }
      } });
    cue(st, 'whoosh'); cue(st + inf, 'slide', { dur: 0.9 }); cue(st + per, 'pop');
  }

  // ── S6 · squeeze it away fast? ──
  {
    const st = cut(6), sq = Wd('أعصر', 6) - st, gone = Wd('لتختفي', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 750], zoom: 0.18, note: 'fingers approach pimple on أعصر, ؟ on لتختفي',
      draw(lt) {
        bg();
        face(540, 720, 1.45, 4, lt, 'flat');
        const ap = eio(seg(lt, sq, sq + 0.8));
        const fx = lerp(180, 430, ap), fy = lerp(500, 640, ap);
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.7); rr(-26, -130, 52, 150, 24); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(1080 - fx, fy); ctx.rotate(-0.7); rr(-26, -130, 52, 150, 24); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore();
        if (lt > gone) { bigText('؟', 540, 300, 200, C.yellow, -0.06, eob(seg(lt, gone, gone + 0.25))); K.burst(540, 300, 2.2, clamp(1 - (lt - gone) * 1.3)); }
        K.pill('أعصرها؟ · Squeeze it?', 540, 1120, 54, C.ink, C.white, lt > sq ? eob(seg(lt, sq, sq + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + sq, 'slide', { dur: 0.7 }); cue(st + gone, 'boing', { gain: 0.6 });
  }

  // ── S7 · squeezing scars and deepens inflammation ──
  {
    const st = cut(7), scar = Wd('ندبة', 7) - st, deep = Wd('أعمق', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 750], note: 'scar mark on ندبة, deep spread on أعمق',
      draw(lt) {
        bg();
        const spread = eio(seg(lt, deep, deep + 1.1));
        face(540, 720, 1.45, 4, lt, 'o');
        if (lt > scar) { ctx.save(); ctx.globalAlpha = 0.85; ell(470, 780, 46, 30, '#8A5A3A', 0.3); ctx.restore(); }
        if (lt > deep) { ctx.save(); ctx.globalAlpha = 0.4 * spread; ell(540, 760, 150 + spread * 120, 110 + spread * 80, C.red); ctx.restore(); }
        K.tag('ندبة · Scar', 330, 420, 470, 760, 52, lt > scar ? eob(seg(lt, scar, scar + 0.3)) : 0);
        if (lt > deep) K.warning(830, 480, eob(seg(lt, deep, deep + 0.3)));
        K.man({ x: 220, y: 1060, s: 0.8, brow: 1, frown: true, mouth: 'flat', look: 1 });
      } });
    cue(st, 'whoosh'); cue(st + scar, 'pop'); cue(st + deep, 'alarm', { dur: 0.8, gain: 0.5 });
  }

  // ── S8 · gentle wash, topical care, dermatologist? ──
  {
    const st = cut(8), gen = Wd('لطيف', 8) - st, top = Wd('موضعي', 8) - st, derm = Wd('جلدية', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'wash/cream/clinic icons on their words',
      draw(lt) {
        bg();
        K.woman({ x: 540, y: 1120, s: 0.8, mouth: 'smile' });
        const items = [[250, gen, 'غسل لطيف'], [540, top, 'علاج موضعي'], [830, derm, 'طبيب جلدية']];
        items.forEach(([x, at, txt], i) => {
          if (lt <= at) return;
          const p = eob(seg(lt, at, at + 0.35));
          if (i === 0) { face(x, 560, 0.85 * p, 1, lt, 'smile'); for (let k = 0; k < 6; k++) { const ph = (lt * 0.9 + k * 0.16) % 1; ctx.globalAlpha = 0.8 * (1 - ph); ctx.beginPath(); ctx.arc(x - 70 + k * 26, 500 - ph * 90, 11, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); } ctx.globalAlpha = 1; }
          if (i === 1) { rr(x - 55 * p, 460, 110 * p, 200 * p, 20); ctx.fillStyle = C.sky; ctx.fill(); rr(x - 34 * p, 410, 68 * p, 56 * p, 10); ctx.fillStyle = C.shirt; ctx.fill(); ell(x, 440, 26 * p, 14 * p, C.white); }
          if (i === 2) K.clinicCross(x, 560, 1.05 * p, 1);
          K.pill(txt, x, 830, 48, C.ink, C.yellow, p);
        });
      } });
    cue(st, 'whoosh'); cue(st + gen, 'bubbles', { dur: 0.8 }); cue(st + top, 'pop'); cue(st + derm, 'pop');
  }

  // ── S9 · doctor: right plan, no total ban ──
  {
    const st = cut(9), plan = Wd('صحيحة', 9) - st, ban = Wd('وحرمان', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'plan checked on صحيحة, ban crossed on حرمان',
      draw(lt) {
        K.room();
        K.man({ x: 300, y: 920, s: 1.05, arm: K.ARM.point, finger: 0.15, mouth: 'smile', look: 1 });
        rr(580, 440, 300, 380, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
        [0, 1, 2].forEach((i) => { line([[620, 530 + i * 90], [840, 530 + i * 90]], '#C9C2B5', 10); if (lt > plan + i * 0.3) checkMark(640, 530 + i * 90, 0.42 * eob(seg(lt, plan + i * 0.3, plan + i * 0.3 + 0.3)), 1); });
        choc(880, 980, 0.7, 0.15);
        if (lt > ban) K.redX(880, 980, 0.4 * eob(seg(lt, ban, ban + 0.22)), 1);
        K.pill('بلا حرمان كامل · No total ban', 700, 350, 48, C.ink, C.yellow, lt > ban ? eob(seg(lt, ban, ban + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + plan, 'pop'); cue(st + ban, 'slam', { gain: 0.6 });
  }

  // ── S10 · punchline: hormonal mostly, chocolate in moderation ──
  {
    const st = cut(10), hor = Wd('هرمونية', 10) - st, mod = Wd('باعتدال', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'calmer skin on هرمونية, small chocolate on باعتدال',
      draw(lt) {
        K.room();
        face(420, 700, 1.2, lt > hor ? 1 : 3, lt, 'smile');
        if (lt > hor) K.burst(420, 620, 1.8, clamp(1 - (lt - hor) * 1.1));
        choc(800, 720 + bob(lt), lt > mod ? 0.62 : 0.9, 0.1);
        checkMark(800, 520, eob(seg(lt, mod, mod + 0.35)), lt > mod ? 1 : 0);
        K.pill('شوكولاتة باعتدال · In moderation', 640, 1060, 52, C.ink, C.yellow, lt > mod ? eob(seg(lt, mod, mod + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + hor, 'sparkle', { dur: 0.8, gain: 0.6 }); cue(st + mod, 'pop');
  }

  // ── S11 · verdict pills ──
  {
    const st = cut(11);
    const facts = [['براءة شوكولاتة', Wd('براءة', 11) - st], ['إدانة هرمونات', Wd('وإدانة', 11) - st], ['لا عصر للبثور', Wd('هرمونات', 11) - st + 0.45]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'verdict pills on their words',
      draw(lt) {
        bg();
        choc(540, 420 + bob(lt), 0.8, 0.05);
        checkMark(660, 330, 0.9, eob(seg(lt, 0.2, 0.5)));
        facts.forEach(([txt, at], i) => {
          const last = i === 2;
          K.pill(txt, 540, 720 + i * 145, last ? 66 : 62, last ? C.red : C.ink, last ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // ── S12 · brand end card ──
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, fol = Wd('وتابع', 12) - st, cases = Wd('حالات', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('البايو', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        choc(540, 500 + bob(lt), 0.9, 0.05);
        checkMark(680, 400, 0.9, eob(seg(lt, 0.2, 0.5)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 905, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > fol) K.pill('قناة ميد برو', 540, 685, 54, C.white, C.ink, eob(seg(lt, fol, fol + 0.3)));
        if (lt > cases) K.pill('حالات أغرب · Stranger cases', 540, 775, 50, C.pinkDark, C.white, eob(seg(lt, cases, cases + 0.3)));
        if (lt > app) bigText('تطبيق ميد برو', 540, 1010, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
        if (lt > bio) { K.pill('الرابط بالبايو', 540, 1150, 60, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3))); K.burst(540, 1150, 2.0, clamp(1 - (lt - bio) * 1.2)); }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + fol, 'pop', { gain: 0.7 }); cue(st + cases, 'pop', { gain: 0.7 }); cue(st + app, 'pop'); cue(st + bio, 'sparkle', { dur: 1.0, gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
