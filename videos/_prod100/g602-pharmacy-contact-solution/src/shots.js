// g602 contact-lens solution — Inside Out. 13 shots, reveals on Wd() anchors (≤2.5s beats).
// Cast: دكتور ميدبرو (M, man) · زقزوق/صيدلانية لمعة (F, woman) + lens/eye props.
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

  function lensCase(x, y, s, cloudy = 0, lt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-170, -40, 340, 150, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gumEdge; ctx.stroke();
    for (const dx of [-85, 85]) {
      circle(dx, 30, 62, cloudy > 0.5 ? '#C9C2B5' : C.sky);
      ctx.beginPath(); ctx.arc(dx, 30, 62, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.shirt; ctx.stroke();
      ctx.beginPath(); ctx.arc(dx, 22, 34, 0.3, 2.4); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.stroke();
      for (let i = 0; i < 3; i++) { const ph = (lt * 0.6 + i * 0.3 + dx) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.beginPath(); ctx.arc(dx - 20 + i * 18, 55 - ph * 45, 6, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    ctx.save(); ctx.translate(-170, -40); ctx.rotate(-0.5); rr(0, -22, 300, 44, 20); ctx.fillStyle = C.shirt; ctx.fill(); ctx.restore();
    ctx.restore();
  }
  function bottle(x, y, s, fill = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-62, -120, 124, 300, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.gumEdge; ctx.stroke();
    ctx.save(); rr(-62, -120, 124, 300, 26); ctx.clip();
    ctx.fillStyle = C.sky; ctx.fillRect(-62, 180 - 300 * fill, 124, 300 * fill); ctx.restore();
    rr(-30, -185, 60, 70, 12); ctx.fillStyle = C.shirt; ctx.fill();
    rr(-62, -30, 124, 90, 10); ctx.fillStyle = C.shirt; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = C.white; ctx.font = '900 44px ThmanyahSans, Inter'; ctx.textAlign = 'center'; ctx.fillText('محلول', 0, 28);
    ctx.restore();
  }
  function eye(x, y, s, red = 0, germs = 0, lt = 0, lens = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-210, 0); ctx.quadraticCurveTo(0, -150, 210, 0); ctx.quadraticCurveTo(0, 150, -210, 0); ctx.closePath();
    ctx.fillStyle = C.white; ctx.fill();
    ctx.save(); ctx.clip();
    if (red > 0) { ctx.globalAlpha = 0.55 * red; ell(-120, 0, 110, 70, C.red); ell(120, 0, 110, 70, C.red); ctx.globalAlpha = 1;
      ctx.strokeStyle = C.red; ctx.lineWidth = 5; for (const sx of [-150, 150]) for (let i = 0; i < 3; i++) line([[sx, -30 + i * 30], [sx * 0.45, -10 + i * 12]], C.red, 5); }
    circle(0, 0, 86, '#7A4A2B'); circle(0, 0, 52, '#4A2E18'); circle(0, 0, 26, C.ink); circle(16, -18, 10, C.white);
    if (lens) { ctx.beginPath(); ctx.arc(0, 0, 104, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.stroke(); ctx.globalAlpha = 0.25; circle(0, 0, 104, C.cyan); ctx.globalAlpha = 1; }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-210, 0); ctx.quadraticCurveTo(0, -150, 210, 0); ctx.quadraticCurveTo(0, 150, -210, 0); ctx.closePath();
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let i = 0; i < germs; i++) {
      const gx = -260 + (i % 4) * 40 + Math.sin(lt * 3 + i) * 8, gy = -140 + Math.floor(i / 4) * 90;
      circle(gx, gy, 20, C.leaf);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + lt; line([[gx + Math.cos(a) * 18, gy + Math.sin(a) * 18], [gx + Math.cos(a) * 32, gy + Math.sin(a) * 32]], C.leaf, 6); }
      circle(gx - 6, gy - 4, 4, C.ink); circle(gx + 8, gy - 4, 4, C.ink);
    }
    ctx.restore();
  }
  function faucet(x, y, s, flow = 1, lt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-90, -160, 60, 200, 16); ctx.fillStyle = '#9AA7B4'; ctx.fill();
    rr(-90, -160, 200, 54, 16); ctx.fill();
    rr(70, -160, 44, 90, 12); ctx.fill();
    circle(-60, -190, 34, C.red);
    if (flow > 0) { ctx.globalAlpha = 0.75 * flow; rr(78, -70, 28, 240, 12); ctx.fillStyle = C.sky; ctx.fill(); ctx.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { const ph = (lt * 1.4 + i * 0.2) % 1; circle(92 + Math.sin(i * 7) * 14, -50 + ph * 220, 7, C.sky); } }
    ctx.restore();
  }
  function hands(x, y, s, lt, soap = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(sd * 70 + Math.sin(lt * 7) * 10 * sd, Math.cos(lt * 7) * 8); ctx.rotate(sd * 0.4);
      ell(0, 0, 62, 78, C.skin);
      for (let i = 0; i < 4; i++) rr(-42 + i * 26, -118, 20, 52, 10), ctx.fillStyle = C.skin, ctx.fill();
      ctx.restore();
    }
    if (soap > 0) for (let i = 0; i < 9; i++) { const ph = (lt * 0.8 + i * 0.13) % 1; ctx.globalAlpha = 0.8 * (1 - ph) * soap; ctx.beginPath(); ctx.arc(-90 + i * 22, 30 - ph * 120, 10 + (i % 3) * 6, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.restore();
  }

  // ── S0 · pharmacy hook: lens case ──
  {
    const st = cut(0), lens = Wd('عدسات', 0) - st, sol = Wd('محلول', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'lens case pops on عدسات, tag on محلول',
      draw(lt, d, t) {
        K.room();
        const p = eob(seg(lt, lens, lens + 0.4));
        lensCase(450, 700 + bob(lt), 1.25 * p, 0, lt);
        bottle(820, 700, 0.95, 0.85);
        K.woman({ x: 230, y: 1020, s: 0.85, mouth: 'smile', look: 1 });
        K.tag('محلول العدسات · Lens solution', 520, 340, 520, 560, 52, lt > sol ? eob(seg(lt, sol, sol + 0.3)) : 0);
      } });
    cue(st + lens, 'pop'); cue(st + sol, 'sparkle', { dur: 0.8, gain: 0.6 });
  }

  // ── S1 · لمعة intro: disinfect + moisturize ──
  {
    const st = cut(1), sol = Wd('ومحلول', 1) - st, dis = Wd('يعقمها', 1) - st, moi = Wd('ويرطبها', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'lens sparkles on يعقمها, droplets on ويرطبها',
      draw(lt) {
        bg();
        K.woman({ x: 330, y: 920, s: 1.05, arm: K.ARM.point, finger: 0.15, mouth: 'smile', look: 1 });
        K.pill('صيدلانية لمعة', 330, 330, 54, C.pinkDark, C.white, eob(seg(lt, 0.1, 0.4)));
        lensCase(720, 760 + bob(lt), 1.15 * eob(seg(lt, sol, sol + 0.35)), 0, lt);
        bottle(880, 980, 0.8, 0.9);
        if (lt > dis) K.burst(650, 700, 1.8, clamp(1 - (lt - dis) * 1.1));
        if (lt > moi) for (let i = 0; i < 4; i++) { const ph = (lt * 1.1 + i * 0.22) % 1; ell(660 + i * 40, 560 + ph * 140, 9, 14, C.sky); }
        K.tag('يعقم ويرطب · Disinfects & moisturizes', 720, 420, 720, 620, 44, lt > dis ? eob(seg(lt, dis, dis + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + dis, 'sparkle', { dur: 0.8 }); cue(st + moi, 'plop', { gain: 0.7 });
  }

  // ── S2 · زقزوق: tap water for one night? ──
  {
    const st = cut(2), empty = Wd('نفد', 2) - st, tap = Wd('الصنبور', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'empty bottle on نفد, faucet+؟ on الصنبور',
      draw(lt) {
        bg();
        K.woman({ x: 320, y: 920, s: 1.05, eyes: lt > tap ? 'wide' : 'n', brow: lt > tap ? 1 : 0.4, mouth: lt > tap ? 'o' : 'flat', look: 1 });
        bottle(520, 620, 0.9, lt > empty ? 0.05 : 0.8);
        faucet(800, 560, 1.15, lt > tap ? 1 : 0, lt);
        lensCase(800, 920, 0.95, 0, lt);
        if (lt > tap) { bigText('؟', 800, 300, 190, C.yellow, 0.1, eob(seg(lt, tap, tap + 0.25))); K.shockLines(320, 500, 200, clamp((lt - tap) * 5)); }
      } });
    cue(st, 'whoosh'); cue(st + empty, 'pop'); cue(st + tap, 'boing', { gain: 0.6 });
  }

  // ── S3 · doctor: NO — germs threaten cornea ──
  {
    const st = cut(3), no = Wd('لا', 3) - st, wat = Wd('ماء', 3) - st, ger = Wd('جراثيم', 3) - st, cor = Wd('قرنية', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'red X slams on لا, germs approach cornea on قرنية',
      draw(lt) {
        bg();
        K.man({ x: 270, y: 950, s: 1.0, arm: K.ARM.point, finger: Math.sin(lt * 9) * 0.3, brow: 1, frown: true, mouth: 'flat', look: 1 });
        faucet(620, 480, 1.0, 1, lt);
        if (lt > no) K.redX(620, 560, 0.5 * eob(seg(lt, no, no + 0.22)), 1);
        eye(700, 920, 1.05 * eob(seg(lt, wat, wat + 0.35)), lt > cor ? 0.5 : 0, lt > ger ? Math.floor(eio(seg(lt, ger, ger + 1.0)) * 6) : 0, lt, true);
        K.tag('القرنية · Cornea', 780, 590, 720, 830, 54, lt > cor ? eob(seg(lt, cor, cor + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + no, 'slam'); cue(st + cor, 'alarm', { dur: 0.8, gain: 0.5 });
  }

  // ── S4 · reuse yesterday's solution? ──
  {
    const st = cut(4), yest = Wd('الأمس', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'cloudy old case, ؟ on الأمس',
      draw(lt) {
        bg();
        K.woman({ x: 340, y: 920, s: 1.05, eyes: lt > yest ? 'wide' : 'n', brow: lt > yest ? 1 : 0.4, mouth: lt > yest ? 'o' : 'flat', look: 1 });
        lensCase(720, 740 + bob(lt), 1.2, 1, lt);
        K.pill('محلول الأمس · Yesterday', 720, 430, 52, C.ink, C.white, eob(seg(lt, 0.15, 0.45)));
        if (lt > yest) { bigText('؟', 720, 300, 180, C.yellow, -0.08, eob(seg(lt, yest, yest + 0.25))); K.burst(720, 300, 2.0, clamp(1 - (lt - yest) * 1.4)); }
      } });
    cue(st, 'whoosh'); cue(st + yest, 'boing', { gain: 0.6 });
  }

  // ── S5 · fresh solution every time ──
  {
    const st = cut(5), fresh = Wd('جديد', 5) - st, dump = Wd('يرمى', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'fresh pour on جديد, old dumped on يرمى',
      draw(lt) {
        K.room();
        K.man({ x: 280, y: 950, s: 1.0, mouth: 'smile', look: 1 });
        lensCase(660, 860, 1.15, 0, lt);
        if (lt > fresh) {
          const pour = eio(seg(lt, fresh, fresh + 0.9));
          bottle(660, 520 - pour * 40, 0.95, 0.9);
          ctx.globalAlpha = 0.8; rr(652, 560, 16, 190 * pour, 8); ctx.fillStyle = C.sky; ctx.fill(); ctx.globalAlpha = 1;
        }
        if (lt > dump) {
          const dp = eio(seg(lt, dump, dump + 0.7));
          lensCase(660 + dp * 260, 860 + dp * 120, 0.8, 1, lt);
          K.redX(920, 980, 0.36 * eob(seg(lt, dump, dump + 0.25)), 1);
        }
        K.pill('محلول جديد · Fresh solution', 660, 350, 52, C.ink, C.yellow, lt > fresh ? eob(seg(lt, fresh, fresh + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fresh, 'plop'); cue(st + dump, 'thud', { gain: 0.7 });
  }

  // ── S6 · wash hands first? ──
  {
    const st = cut(6), hand = Wd('يدي', 6) - st, lens = Wd('العدسات', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'hands wash on يدي, lens waits on العدسات',
      draw(lt) {
        bg();
        faucet(540, 430, 1.2, lt > hand ? 1 : 0.3, lt);
        hands(540, 780, 1.25, lt, lt > hand ? 1 : 0);
        K.woman({ x: 215, y: 1040, s: 0.8, mouth: 'smile', look: 1 });
        if (lt > lens) { lensCase(830, 1020, 0.85, 0, lt); K.burst(830, 960, 1.6, clamp(1 - (lt - lens) * 1.2)); }
        K.pill('قبل لمس العدسات · Before touching lenses', 540, 1120, 46, C.ink, C.white, lt > lens ? eob(seg(lt, lens, lens + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + hand, 'bubbles', { dur: 1.2 }); cue(st + lens, 'pop');
  }

  // ── S7 · wash, dry, rub gently ──
  {
    const st = cut(7), soap = Wd('وصابون', 7) - st, dry = Wd('وتجفيف', 7) - st, rub = Wd('فرك', 7) - st, sol = Wd('بالمحلول', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'soap/dry/rub icons land on their words',
      draw(lt) {
        bg();
        K.man({ x: 180, y: 1180, s: 0.72, mouth: 'smile', look: 1 });
        const steps = [[280, soap, 'ماء وصابون'], [560, dry, 'تجفيف'], [840, rub, 'فرك لطيف']];
        steps.forEach(([x, at, txt], i) => {
          if (lt <= at) return;
          const p = eob(seg(lt, at, at + 0.35));
          if (i === 0) hands(x, 620, 1.0 * p, lt, 1);
          if (i === 1) { rr(x - 110 * p, 560, 220 * p, 200 * p, 24); ctx.fillStyle = C.pinkLight; ctx.fill(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 6; ctx.stroke(); for (let k = 0; k < 3; k++) line([[x - 80, 610 + k * 50], [x + 80, 610 + k * 50]], C.pink, 8); }
          if (i === 2) { lensCase(x, 700, 0.95 * p, 0, lt); circle(x + Math.sin(lt * 6) * 24, 640, 26, C.skin); }
          K.pill(txt, x, 950, 50, C.ink, C.yellow, p);
          K.pill(String(i + 1), x, 420, 54, C.red, C.white, p);
        });
        if (lt > sol) { K.burst(830, 640, 2.2, clamp(1 - (lt - sol) * 1.1)); K.pill('بالمحلول · With solution', 640, 1080, 50, C.ink, C.yellow, eob(seg(lt, sol, sol + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + soap, 'bubbles', { dur: 0.8 }); cue(st + dry, 'pop'); cue(st + rub, 'pop');
  }

  // ── S8 · red painful eye ──
  {
    const st = cut(8), red = Wd('حمراء', 8) - st, pain = Wd('مؤلمة', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 750], note: 'eye reddens on حمراء, pain burst on مؤلمة',
      draw(lt) {
        bg();
        const r = eio(seg(lt, red, red + 0.8));
        eye(540, 590 + bob(lt, 5), 1.45, r * (0.85 + 0.15 * Math.sin(lt * 6)), 0, lt, true);
        K.woman({ x: 540, y: 1180, s: 0.7, eyes: 'wide', brow: 1, mouth: 'o', frown: true });
        if (lt > pain) { K.burst(820, 520, 2.4, clamp(1 - (lt - pain) * 1.1)); K.warning(250, 500, eob(seg(lt, pain, pain + 0.3))); }
        K.tag('عين حمراء · Red eye', 540, 330, 540, 500, 54, lt > red ? eob(seg(lt, red, red + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + red, 'pop'); cue(st + pain, 'alarm', { dur: 0.8, gain: 0.5 });
  }

  // ── S9 · remove lens, see eye doctor today ──
  {
    const st = cut(9), now = Wd('فورا', 9) - st, doc = Wd('طبيب', 9) - st, today = Wd('اليوم', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'lens out on فورا, clinic cross on طبيب, same-day pill on اليوم',
      draw(lt) {
        bg();
        const out = eio(seg(lt, now, now + 0.7));
        eye(430, 700, 1.3, 1 - out * 0.6, 0, lt, out < 0.5);
        if (out > 0) { ctx.save(); ctx.translate(430 + out * 300, 700 - out * 160); ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
        K.clinicCross(830, 430, 0.95, lt > doc ? eob(seg(lt, doc, doc + 0.35)) : 0);
        K.man({ x: 830, y: 1010, s: 0.88, arm: K.ARM.point, finger: 0.1, brow: 0.8, mouth: 'flat', look: -1 });
        K.pill('نفس اليوم · Same day', 430, 1010, 56, C.red, C.white, lt > today ? eob(seg(lt, today, today + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + now, 'pop'); cue(st + doc, 'pop'); cue(st + today, 'slam', { gain: 0.6 });
  }

  // ── S10 · punchline: healthy eye, never tap water ──
  {
    const st = cut(10), ok = Wd('سليمة', 10) - st, never = Wd('أبدا', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'clear eye sparkles on سليمة, tap X on أبدا',
      draw(lt) {
        K.room();
        eye(430, 590 + bob(lt, 5), 1.3, 0, 0, lt, true);
        if (lt > ok) K.burst(430, 590, 2.2, clamp(1 - (lt - ok) * 1.0));
        K.woman({ x: 430, y: 1150, s: 0.74, mouth: 'grin', eyes: 'closed' });
        faucet(820, 600, 1.0, 0.4, lt);
        if (lt > never) K.redX(820, 680, 0.5 * eob(seg(lt, never, never + 0.22)), 1);
        K.pill('لا ماء صنبور أبداً · Never tap water', 540, 350, 50, C.ink, C.yellow, lt > never ? eob(seg(lt, never, never + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ok, 'sparkle', { dur: 0.9 }); cue(st + never, 'slam', { gain: 0.7 });
  }

  // ── S11 · summary pills ──
  {
    const st = cut(11);
    const facts = [['محلول جديد', Wd('جديد', 11) - st], ['يد نظيفة', Wd('نظيفة', 11) - st], ['عين آمنة', Wd('آمنة', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three summary pills on their words',
      draw(lt) {
        bg();
        eye(540, 450 + bob(lt), 1.2, 0, 0, lt, true);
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
        eye(540, 500 + bob(lt), 1.15, 0, 0, lt, true);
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
