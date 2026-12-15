// g601 cinnamon — Inside Out. 13 shots, one per line; reveals on Wd() word times (≤2.5s beats).
// Cast: دكتور ميدبرو (M, man) · زقزوق/قرفة السوق (F, woman + cinnamon prop).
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

  function sticks(x, y, s, rot = 0, face = false, smile = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    for (const [dx, r] of [[-46, -0.16], [0, 0.02], [46, 0.18]]) {
      ctx.save(); ctx.translate(dx, 0); ctx.rotate(r);
      rr(-30, -150, 60, 300, 28); ctx.fillStyle = '#A9713F'; ctx.fill();
      rr(-30, -150, 22, 300, 11); ctx.fillStyle = '#C98A52'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -150, 30, 16, 0, 0, TAU); ctx.fillStyle = '#E3B07A'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -150, 16, 8, 0, 0, TAU); ctx.fillStyle = '#A9713F'; ctx.fill();
      ctx.restore();
    }
    if (face) {
      circle(-16, -30, 9, C.ink); circle(18, -30, 9, C.ink);
      circle(-13, -34, 3, C.white); circle(21, -34, 3, C.white);
      ctx.strokeStyle = C.mouth; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, 6); ctx.quadraticCurveTo(2, 6 + 16 * smile + 8, 20, 4); ctx.stroke();
      ctx.globalAlpha = 0.35; ell(-30, -8, 12, 7, C.pink); ell(34, -8, 12, 7, C.pink); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  function steam(x, y, lt, a, hearts = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = hearts ? C.pink : '#B9A98F'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = (lt * 0.7 + i * 0.33) % 1, xx = x - 50 + i * 50 + Math.sin(lt * 3 + i) * 8;
      ctx.beginPath(); ctx.moveTo(xx, y - ph * 130);
      ctx.quadraticCurveTo(xx + 16, y - ph * 130 - 34, xx, y - ph * 130 - 66); ctx.stroke();
    }
    ctx.restore();
  }
  function sugarCube(x, y, s, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    rr(-42, -42, 84, 84, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gumEdge; ctx.stroke();
    rr(-42, -42, 84, 26, 12); ctx.fillStyle = '#EDE8DC'; ctx.fill();
    ctx.restore();
  }
  function liver(x, y, s, dots = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-190, -30); ctx.bezierCurveTo(-190, -120, -40, -140, 90, -105);
    ctx.bezierCurveTo(190, -80, 200, 10, 130, 55); ctx.bezierCurveTo(40, 105, -120, 95, -170, 45);
    ctx.bezierCurveTo(-195, 20, -192, -5, -190, -30); ctx.closePath();
    ctx.fillStyle = '#B84A5E'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.5; ell(-70, -60, 90, 34, C.pinkLight, -0.2); ctx.restore();
    ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 8; ctx.stroke();
    line([[30, -95], [10, 0], [40, 70]], C.pinkDark, 10);
    for (let i = 0; i < dots; i++) circle(-120 + (i % 5) * 55, -50 + Math.floor(i / 5) * 55, 13, C.yellow);
    ctx.restore();
  }
  function medBottle(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-58, -30, 116, 170, 20); ctx.fillStyle = C.sky; ctx.fill();
    rr(-40, -78, 80, 52, 10); ctx.fillStyle = C.watch; ctx.fill();
    rr(-58, 30, 116, 62, 8); ctx.fillStyle = C.white; ctx.fill();
    rr(-10, 42, 20, 38, 5); ctx.fillStyle = C.red; ctx.fill(); rr(-19, 51, 38, 20, 5); ctx.fill();
    ctx.restore();
  }
  function bowl(x, y, s, kind) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (kind === 'coffee') {
      rr(-70, -60, 140, 130, 18); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gumEdge; ctx.stroke();
      ell(0, -60, 70, 18, '#6B4A2F');
      ctx.beginPath(); ctx.arc(88, 0, 34, -1.2, 1.2); ctx.strokeStyle = C.white; ctx.lineWidth = 16; ctx.stroke();
    } else if (kind === 'apple') {
      circle(-26, 6, 52, C.red); circle(26, 6, 52, C.red); ell(-24, -18, 16, 10, C.pinkLight, -0.5);
      line([[0, -38], [8, -78]], C.hair, 10); ell(34, -66, 26, 12, C.leaf, 0.4);
    } else {
      ctx.beginPath(); ctx.moveTo(-110, -20); ctx.quadraticCurveTo(0, 95, 110, -20); ctx.closePath(); ctx.fillStyle = C.pot; ctx.fill();
      ell(0, -20, 110, 26, '#E8D9B8');
      for (const dx of [-50, 0, 50]) ell(dx, -26, 22, 10, '#D9C08F');
    }
    ctx.restore();
  }
  function checkMark(x, y, s, a) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    circle(0, 0, 62, C.leaf); ctx.strokeStyle = C.white; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 2); ctx.lineTo(-8, 26); ctx.lineTo(34, -26); ctx.stroke(); ctx.restore();
  }

  // ── S0 · market hook ──
  {
    const st = cut(0), cin = Wd('قرفة', 0) - st, sweet = Wd('حلو', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'market: sticks pop on قرفة, steam+tag on حلو',
      draw(lt) {
        K.room();
        const p = eob(seg(lt, cin, cin + 0.4));
        sticks(400, 760 + bob(lt), 1.15 * p, Math.sin(lt * 1.4) * 0.05);
        steam(400, 520, lt, clamp((lt - sweet) * 2));
        K.woman({ x: 790, y: 900 + bob(lt, 5), s: 1.0, eyes: lt > sweet ? 'wide' : 'n', brow: lt > sweet ? 1 : 0.3, mouth: lt > sweet ? 'o' : 'smile' });
        K.tag('القرفة · Cinnamon', 400, 300, 400, 540, 56, lt > sweet ? eob(seg(lt, sweet, sweet + 0.3)) : 0);
      } });
    cue(st + cin, 'pop'); cue(st + sweet, 'sparkle', { dur: 0.9, gain: 0.6 });
  }

  // ── S1 · cinnamon character intro ──
  {
    const st = cut(1), flav = Wd('نكهتي', 1) - st, sug = Wd('سكر', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 750], note: 'cinnamon character smiles on نكهتي, no-sugar pill on سكر',
      draw(lt) {
        bg();
        const bounce = lt > flav ? Math.abs(Math.sin((lt - flav) * 6)) * 22 * Math.max(0, 1 - (lt - flav) * 0.7) : 0;
        sticks(540, 720 - bounce + bob(lt, 5), 1.35, Math.sin(lt * 2) * 0.04, true, lt > flav ? 1 : 0.3);
        steam(540, 430, lt, 0.9);
        K.woman({ x: 215, y: 980, s: 0.8, eyes: 'n', mouth: 'smile', look: 1 });
        sugarCube(850, 640, 0.9, lt > sug ? 1 : 0);
        if (lt > sug) K.redX(850, 640, 0.34 * eob(seg(lt, sug, sug + 0.25)), 1);
        K.pill('بلا سكر مضاف · No added sugar', 540, 1120, 50, C.ink, C.yellow, lt > sug ? eob(seg(lt, sug + 0.15, sug + 0.45)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + flav, 'boing', { gain: 0.6 }); cue(st + sug, 'pop');
  }

  // ── S2 · زقزوق claim ──
  {
    const st = cut(2), low = Wd('تخفض', 2) - st, med = Wd('كالدواء', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'sugar meter drops on تخفض, ؟ on كالدواء',
      draw(lt) {
        bg();
        K.woman({ x: 330, y: 900, s: 1.05, arm: K.ARM.mouth, eyes: lt > med ? 'wide' : 'n', brow: lt > med ? 1 : 0.4, mouth: lt > med ? 'o' : 'smile', look: 1 });
        sticks(470, 560 + bob(lt), 0.55, 0.5);
        const drop = eio(seg(lt, low, low + 0.9));
        rr(620, 430, 300, 430, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
        K.pill('سكر الدم · Blood sugar', 770, 500, 40, C.ink, C.white, 1);
        rr(700, 560, 140, 220, 20); ctx.fillStyle = '#EDE8DC'; ctx.fill();
        const h = lerp(190, 60, drop); rr(700, 780 - h, 140, h, 16); ctx.fillStyle = C.red; ctx.fill();
        if (lt > low) K.arrow(770, 640, 150, Math.PI / 2, clamp((lt - low) * 3));
        if (lt > med) { bigText('؟', 770, 300, 190, C.yellow, 0.1, eob(seg(lt, med, med + 0.25))); K.shockLines(330, 480, 200, clamp((lt - med) * 5)); }
      } });
    cue(st, 'whoosh'); cue(st + low, 'slide', { dur: 0.9 }); cue(st + med, 'boing', { gain: 0.6 });
  }

  // ── S3 · doctor: limited evidence ──
  {
    const st = cut(3), ev = Wd('محدودة', 3) - st, cin = Wd('والقرفة', 3) - st, alt = Wd('بديل', 3) - st, trt = Wd('علاج', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'uneven evidence bars on محدودة, X on medicine at بديل',
      draw(lt) {
        K.room();
        K.man({ x: 330, y: 920, s: 1.05, arm: K.ARM.point, finger: Math.sin(lt * 9) * 0.3, brow: 0.7, mouth: 'flat', look: 1 });
        const bp = eio(seg(lt, ev, ev + 0.8));
        [150, 70, 200].forEach((h, i) => { rr(600 + i * 105, 780 - h * bp, 78, h * bp, 12); ctx.fillStyle = i === 1 ? C.pink : C.shirt; ctx.fill(); });
        K.tag('أدلة محدودة · Limited evidence', 755, 430, 755, 560, 46, lt > ev ? eob(seg(lt, ev, ev + 0.3)) : 0);
        if (lt > cin) { sticks(640, 1000 + bob(lt), 0.6 * eob(seg(lt, cin, cin + 0.35)), 0.15, true, 0.5); }
        medBottle(800, 980, 0.95);
        if (lt > alt) K.redX(800, 980, 0.42 * eob(seg(lt, alt, alt + 0.22)), 1);
        K.pill('بهار لا دواء · Spice, not medicine', 540, 1150, 48, C.ink, C.yellow, lt > trt ? eob(seg(lt, trt, trt + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ev, 'pop'); cue(st + alt, 'slam', { gain: 0.7 }); cue(st + trt, 'pop', { gain: 0.7 });
  }

  // ── S4 · sprinkle trio ──
  {
    const st = cut(4), oats = Wd('شوفان', 4) - st, cof = Wd('وقهوة', 4) - st, app = Wd('وتفاح', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 770], note: 'oats/coffee/apple appear on their words',
      draw(lt) {
        bg();
        K.woman({ x: 540, y: 1050, s: 0.92, arm: K.ARM.point, finger: 0.2, mouth: 'smile' });
        const items = [['oats', 235, oats], ['coffee', 540, cof], ['apple', 845, app]];
        for (const [kind, x, at] of items) {
          if (lt <= at) continue;
          const p = eob(seg(lt, at, at + 0.35));
          bowl(x, 640 + bob(lt + x, 6), 1.05 * p, kind);
          sticks(x, 430, 0.4 * p, 0.7);
          for (let i = 0; i < 6; i++) { const ph = (lt * 1.2 + i * 0.17) % 1; circle(x - 40 + i * 16, 470 + ph * 120, 5, '#A9713F'); }
        }
        K.pill('شوفان · قهوة · تفاح', 540, 300, 54, C.ink, C.white, lt > app ? eob(seg(lt, app, app + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + oats, 'pop'); cue(st + cof, 'pop'); cue(st + app, 'pop');
  }

  // ── S5 · doctor: cut added sugar ──
  {
    const st = cut(5), flav = Wd('نكهتها', 5) - st, cutS = Wd('تقليل', 5) - st, addS = Wd('المضاف', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'sugar stack shrinks on تقليل, tag on المضاف',
      draw(lt) {
        K.room();
        K.man({ x: 330, y: 920, s: 1.05, arm: K.ARM.point, finger: 0.15, mouth: 'smile', look: 1 });
        sticks(620, 600 + bob(lt), 0.9, 0.1, true, 1);
        if (lt > flav) K.burst(620, 520, 1.7, clamp(1 - (lt - flav) * 1.1));
        steam(620, 400, lt, 0.8);
        const sh = eio(seg(lt, cutS, cutS + 1.0));
        sugarCube(820, 900, 1.0, 1); sugarCube(820, 810, 1.0, 1 - sh); sugarCube(820, 720, 1.0, 1 - sh);
        K.tag('السكر المضاف · Added sugar', 800, 430, 820, 700, 48, lt > addS ? eob(seg(lt, addS, addS + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + cutS, 'slide', { dur: 0.8 }); cue(st + addS, 'pop');
  }

  // ── S6 · cassia question ──
  {
    const st = cut(6), cas = Wd('كاسيا', 6) - st, safe = Wd('آمنة', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'big cassia pile on كاسيا, ؟ burst on آمنة',
      draw(lt) {
        bg();
        const p = eob(seg(lt, cas, cas + 0.4));
        for (let i = 0; i < 5; i++) sticks(300 + i * 60, 780 - (i % 2) * 60 + bob(lt + i, 4), 0.95 * p, -0.5 + i * 0.25);
        K.tag('كاسيا · Cassia', 400, 380, 400, 560, 58, lt > cas ? eob(seg(lt, cas, cas + 0.3)) : 0);
        K.woman({ x: 800, y: 920, s: 1.0, eyes: lt > safe ? 'wide' : 'n', brow: lt > safe ? 1 : 0.4, mouth: lt > safe ? 'o' : 'flat', look: -1 });
        if (lt > safe) { bigText('؟', 800, 430, 200, C.yellow, -0.1, eob(seg(lt, safe, safe + 0.25))); K.burst(800, 430, 2.2, clamp(1 - (lt - safe) * 1.4)); }
      } });
    cue(st, 'whoosh'); cue(st + cas, 'pop'); cue(st + safe, 'boing', { gain: 0.6 });
  }

  // ── S7 · coumarin / liver warning ──
  {
    const st = cut(7), cou = Wd('كومارين', 7) - st, exc = Wd('وإفراط', 7) - st, liv = Wd('الكبد', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 750], note: 'coumarin dots fill liver on كومارين, warning on الكبد',
      draw(lt) {
        bg();
        const dots = Math.floor(eio(seg(lt, cou, cou + 1.4)) * 10);
        liver(540, 700 + bob(lt, 5) + (lt > exc ? Math.sin((lt - exc) * 18) * 5 * Math.max(0, 1 - (lt - exc) * 0.8) : 0), 1.25, dots);
        K.pill('إفراط طويل · Long excess', 540, 1030, 50, C.ink, C.white, lt > exc ? eob(seg(lt, exc, exc + 0.3)) : 0);
        K.tag('الكبد · Liver', 540, 330, 540, 540, 58, lt > liv ? eob(seg(lt, liv, liv + 0.3)) : 0);
        if (lt > liv) K.warning(855, 500, eob(seg(lt, liv, liv + 0.3)));
        K.man({ x: 215, y: 1020, s: 0.82, brow: 1, frown: true, mouth: 'flat', look: 1 });
        K.pill('كومارين · Coumarin', 800, 1080, 52, C.red, C.white, lt > cou ? eob(seg(lt, cou, cou + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + cou, 'pop'); cue(st + liv, 'alarm', { dur: 0.8, gain: 0.5 });
  }

  // ── S8 · choose ceylon ──
  {
    const st = cut(8), cey = Wd('سيلانية', 8) - st, amt = Wd('بالكمية', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'ceylon checked on سيلانية, balance settles on بالكمية',
      draw(lt) {
        bg();
        sticks(300, 680 + bob(lt), 1.0, -0.15); sticks(300, 680, 0.8, 0.4);
        K.pill('كاسيا · Cassia', 300, 400, 50, C.ink, C.white, 1);
        sticks(780, 680 + bob(lt, 5), 1.0, 0.1);
        K.pill('سيلانية · Ceylon', 780, 400, 50, C.leaf, C.white, 1);
        checkMark(780, 520, eob(seg(lt, cey, cey + 0.35)), lt > cey ? 1 : 0);
        const bal = eio(seg(lt, amt, amt + 0.8));
        line([[440, 1050], [640, 1050]], C.ink, 12);
        ctx.save(); ctx.translate(540, 1050); ctx.rotate(lerp(0.22, 0, bal));
        line([[-150, 0], [150, 0]], C.ink, 12); circle(-150, 26, 34, '#A9713F'); circle(150, 26, 34, C.leaf); ctx.restore();
        K.woman({ x: 540, y: 1180, s: 0.7, mouth: 'smile' });
      } });
    cue(st, 'whoosh'); cue(st + cey, 'pop'); cue(st + amt, 'sparkle', { dur: 0.8, gain: 0.6 });
  }

  // ── S9 · doctor: moderate daily pinch ──
  {
    const st = cut(9), mod = Wd('معتدلة', 9) - st, joy = Wd('والمتعة', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'daily pinch + sun cycle, pill on معتدلة',
      draw(lt) {
        K.room();
        K.man({ x: 330, y: 920, s: 1.05, mouth: 'smile', look: 1 });
        const cyc = (lt * 0.35) % 1;
        const sx = 700 + Math.cos(cyc * TAU) * 110, sy = 520 + Math.sin(cyc * TAU) * 60;
        circle(sx, sy, 52, C.yellow); K.burst(sx, sy, 1.4, 0.7);
        bowl(760, 860, 1.1, 'oats');
        sticks(760, 660 + bob(lt), 0.5, 0.6);
        for (let i = 0; i < 5; i++) { const ph = (lt * 1.1 + i * 0.2) % 1; circle(730 + i * 16, 700 + ph * 110, 5, '#A9713F'); }
        K.pill('رشة معتدلة · Moderate pinch', 700, 1080, 50, C.ink, C.yellow, lt > mod ? eob(seg(lt, mod, mod + 0.3)) : 0);
        if (lt > joy) K.burst(760, 860, 2.0, clamp(1 - (lt - joy) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + mod, 'pop'); cue(st + joy, 'sparkle', { dur: 0.9, gain: 0.6 });
  }

  // ── S10 · punchline ──
  {
    const st = cut(10), warm = Wd('حلو', 10) - st, doc = Wd('لطبيبك', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'woman happy with coffee on حلو, doctor pill on لطبيبك',
      draw(lt) {
        K.room();
        K.woman({ x: 400, y: 920, s: 1.05, arm: K.ARM.mouth, mouth: 'grin', eyes: 'closed' });
        bowl(560, 640, 1.0, 'coffee'); sticks(560, 470 + bob(lt), 0.45, 0.5);
        steam(560, 540, lt, lt > warm ? 1 : 0.3, true);
        medBottle(820, 820, 1.0);
        K.clinicCross(820, 560, 0.85, lt > doc ? eob(seg(lt, doc, doc + 0.35)) : 0);
        K.pill('دواء السكر لطبيبك · Ask your doctor', 540, 1130, 48, C.ink, C.yellow, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + warm, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + doc, 'pop');
  }

  // ── S11 · summary pills ──
  {
    const st = cut(11);
    const facts = [['قرفة دافئة', Wd('قرفة', 11) - st], ['حلاوة بلا سكر', Wd('حلاوة', 11) - st], ['بهار لا دواء', Wd('سكر', 11) - st + 0.4]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three summary pills on their words',
      draw(lt) {
        bg();
        sticks(540, 430 + bob(lt), 0.85, 0.05, true, 1); steam(540, 250, lt, 0.8);
        facts.forEach(([txt, at], i) => {
          const last = i === 2;
          K.pill(txt, 540, 730 + i * 145, last ? 66 : 62, last ? C.red : C.ink, last ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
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
        sticks(540, 500 + bob(lt), 1.0, 0.05, true, 1); steam(540, 320, lt, 0.9);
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
