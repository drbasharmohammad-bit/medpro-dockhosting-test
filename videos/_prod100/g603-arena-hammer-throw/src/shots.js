// g603 hammer throw — Inside Out. 13 shots, reveals on Wd() anchors (≤2.5s beats).
// Cast: دكتور ميدبرو (M, man) · زقزوق/بطلة المطرقة (F, woman athlete).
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

  function cage(x, y, w, h, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = '#5B6B7C'; ctx.lineWidth = 7;
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.lineWidth = 3;
    for (let gx = x - w / 2 + 40; gx < x + w / 2; gx += 40) line([[gx, y - h / 2], [gx, y + h / 2]], '#5B6B7C', 3);
    for (let gy = y - h / 2 + 40; gy < y + h / 2; gy += 40) line([[x - w / 2, gy], [x + w / 2, gy]], '#5B6B7C', 3);
    ctx.restore();
  }
  function hammerAt(cx, cy, ang, len, ballR = 46) {
    const bx = cx + Math.cos(ang) * len, by = cy + Math.sin(ang) * len * 0.55;
    line([[cx, cy], [bx, by]], C.ink, 7);
    circle(bx, by, ballR, C.watch); ell(bx - ballR * 0.3, by - ballR * 0.35, ballR * 0.35, ballR * 0.2, '#8FA3B8', -0.4);
    return [bx, by];
  }
  function athlete(x, y, s, lt, spin = 1, opts = {}) {
    // woman athlete spinning: body sway + hammer orbit around hands
    const sway = Math.sin(lt * 5 * spin) * 10;
    K.woman({ x: x + sway * 0.4, y: y + bob(lt, 4), s, arm: K.ARM.point, finger: null, mouth: opts.mouth || 'grin', eyes: opts.eyes || 'n', brow: opts.brow || 0.4, look: Math.sin(lt * 5 * spin) > 0 ? 1 : -1 });
    const hx = x + sway * 0.4 + 120 * s, hy = y - 300 * s;
    const ang = lt * 5.2 * spin;
    ctx.save(); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(hx, hy, 240 * s, 132 * s, 0, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    hammerAt(hx, hy, ang, 240 * s, 44 * s);
    return [hx, hy];
  }
  function foot(x, y, s, heel = true, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(-30, -90); ctx.quadraticCurveTo(46, -90, 40, 0); ctx.quadraticCurveTo(38, 80, 0, 95);
    ctx.quadraticCurveTo(-38, 80, -36, 0); ctx.quadraticCurveTo(-38, -70, -30, -90); ctx.closePath();
    ctx.fillStyle = C.skin; ctx.fill();
    if (heel) circle(0, 62, 26, C.red); else circle(0, -58, 26, C.red);
    for (let i = 0; i < 4; i++) circle(-24 + i * 16, -96, 9, C.skin);
    ctx.restore();
  }
  function arcArrow(x, y, r, a0, a1, col, wdt = 12) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
    const ex = x + Math.cos(a1) * r, ey = y + Math.sin(a1) * r;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ex, ey);
    ctx.lineTo(ex - Math.cos(a1 - 0.5) * 34, ey - Math.sin(a1 - 0.5) * 34);
    ctx.lineTo(ex - Math.cos(a1 + 0.5) * 34, ey - Math.sin(a1 + 0.5) * 34); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ── S0 · arena hook: ball orbits inside cage ──
  {
    const st = cut(0), iron = Wd('حديد', 0) - st, spin = Wd('تدور', 0) - st, net = Wd('شبكي', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'athlete spins, ball highlight on حديد, cage on شبكي',
      draw(lt) {
        bg();
        ctx.fillStyle = '#DDE8D2'; ctx.fillRect(-300, 1180, W + 600, 500);
        ell(540, 1180, 330, 60, C.white);
        const [hx, hy] = athlete(540, 900, 1.05, lt, 1);
        if (lt > iron) K.burst(hx + 200, hy - 60, 1.6, clamp(1 - (lt - iron) * 1.0));
        if (lt > spin) K.burst(hx, hy, 2.0, clamp(1 - (lt - spin) * 1.1));
        cage(540, 760, 860, 980, eio(seg(lt, net, net + 0.7)));
        K.tag('رمي المطرقة · Hammer throw', 540, 270, 540, 420, 52, lt > iron ? eob(seg(lt, iron, iron + 0.3)) : 0);
      } });
    cue(st + iron, 'pop'); cue(st + net, 'slide', { dur: 0.6 });
  }

  // ── S1 · athlete intro: release at precise angle ──
  {
    const st = cut(1), spin = Wd('أدور', 1) - st, rel = Wd('وأطلقها', 1) - st, ang = Wd('دقيقة', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'release arc on وأطلقها, angle tag on دقيقة',
      draw(lt) {
        bg();
        ctx.fillStyle = '#DDE8D2'; ctx.fillRect(-300, 1180, W + 600, 500);
        cage(540, 760, 860, 980, 0.55);
        const [hx, hy] = athlete(430, 920, 1.0, lt, lt > rel ? 0.4 : 1.1);
        if (lt > spin && lt < rel) K.speedLines(hx + 220, hy - 40, clamp((lt - spin) * 2) * 0.8);
        if (lt > rel) {
          const fp = eio(seg(lt, rel, rel + 1.1));
          const bx = lerp(hx + 200, 920, fp), by = lerp(hy - 60, 380, fp) - Math.sin(fp * Math.PI) * 120;
          ctx.save(); ctx.setLineDash([16, 14]); ctx.strokeStyle = C.red; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(hx + 200, hy - 60); ctx.quadraticCurveTo(700, 260, 920, 380); ctx.stroke(); ctx.restore();
          circle(bx, by, 44, C.watch); ell(bx - 14, by - 16, 15, 9, '#8FA3B8', -0.4);
          K.speedLines(bx, by, clamp(1 - fp) * 0.8);
        }
        if (lt > ang) arcArrow(660, 640, 150, -0.4, -1.5, C.red);
        K.tag('زاوية دقيقة · Precise angle', 760, 330, 720, 500, 50, lt > ang ? eob(seg(lt, ang, ang + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + rel, 'zip'); cue(st + ang, 'pop');
  }

  // ── S2 · زقزوق: pull with arms only? ──
  {
    const st = cut(2), arms = Wd('بذراعي', 2) - st, spot = Wd('مكاني', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'arm-pull barely moves ball on بذراعي, ؟ on مكاني',
      draw(lt) {
        bg();
        ctx.fillStyle = '#DDE8D2'; ctx.fillRect(-300, 1180, W + 600, 500);
        K.woman({ x: 360, y: 920, s: 1.05, arm: K.ARM.point, eyes: lt > spot ? 'wide' : 'n', brow: lt > spot ? 1 : 0.5, mouth: lt > spot ? 'o' : 'flat', look: 1 });
        const pull = lt > arms ? Math.sin((lt - arms) * 4) * 14 : 0;
        hammerAt(560, 640, -0.5 + pull * 0.004, 250, 46);
        K.pill('ذراعان فقط؟', 700, 420, 54, C.ink, C.white, lt > arms ? eob(seg(lt, arms, arms + 0.3)) : 0);
        if (lt > spot) { bigText('؟', 700, 300, 180, C.yellow, 0.08, eob(seg(lt, spot, spot + 0.25))); K.shockLines(360, 500, 200, clamp((lt - spot) * 5)); }
      } });
    cue(st, 'whoosh'); cue(st + arms, 'slide', { dur: 0.7 }); cue(st + spot, 'boing', { gain: 0.6 });
  }

  // ── S3 · doctor: whole-body spin builds speed ──
  {
    const st = cut(3), spin = Wd('دوران', 3) - st, spd = Wd('سرعة', 3) - st, link = Wd('وصلة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'spin arrows on دوران, speed grows on سرعة, arm link on وصلة',
      draw(lt) {
        bg();
        K.man({ x: 250, y: 1020, s: 0.85, arm: K.ARM.point, finger: 0.15, mouth: 'smile', look: 1 });
        const [hx, hy] = athlete(640, 900, 0.95, lt, lt > spin ? 1.3 : 0.4, { mouth: 'grin' });
        if (lt > spin) { arcArrow(640, 700, 300, 2.6, 4.4, C.shirt); arcArrow(640, 700, 300, -0.5, 1.3, C.shirt); }
        if (lt > spd) { K.speedLines(hx + 230, hy - 40, clamp((lt - spd) * 2)); K.pill('سرعة · Speed', 830, 350, 52, C.red, C.white, eob(seg(lt, spd, spd + 0.3))); }
        if (lt > link) K.tag('الذراعان وصلة · Arms = link', 640, 1130, 700, 700, 48, eob(seg(lt, link, link + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + spin, 'slide', { dur: 1.0 }); cue(st + spd, 'zip', { gain: 0.7 }); cue(st + link, 'pop');
  }

  // ── S4 · why the huge cage? ──
  {
    const st = cut(4), net = Wd('شبكي', 4) - st, around = Wd('حولك', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], zoom: 0.2, note: 'cage pulses on شبكي, big ؟ on حولك',
      draw(lt) {
        bg();
        athlete(540, 920, 0.95, lt, 0.7);
        cage(540, 760, 880, 1000, lt > net ? 0.85 + 0.15 * Math.sin(lt * 4) : 0.4);
        if (lt > around) { bigText('؟', 540, 300, 220, C.yellow, -0.06, eob(seg(lt, around, around + 0.25))); K.burst(540, 300, 2.4, clamp(1 - (lt - around) * 1.3)); }
        K.pill('قفص شبكي · Safety cage', 540, 1140, 52, C.ink, C.white, lt > net ? eob(seg(lt, net, net + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + net, 'pop'); cue(st + around, 'boing', { gain: 0.6 });
  }

  // ── S5 · stray ball is lethal; cage guides it ──
  {
    const st = cut(5), deadly = Wd('قاتلة', 5) - st, guide = Wd('يوجهها', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'warning on قاتلة, ball deflects to safe field on يوجهها',
      draw(lt) {
        bg();
        ctx.fillStyle = '#DDE8D2'; ctx.fillRect(560, 900, 820, 780);
        ctx.fillStyle = '#F6D9D9'; ctx.fillRect(-300, 900, 560, 780);
        cage(430, 700, 620, 900, 0.9);
        const gp = eio(seg(lt, guide, guide + 1.1));
        const bx = lt < guide ? 430 + Math.sin(lt * 3) * 60 : lerp(430, 860, gp);
        const by = lt < guide ? 560 : lerp(560, 1050, gp) - Math.sin(gp * Math.PI) * 160;
        circle(bx, by, 46, C.watch); ell(bx - 15, by - 17, 16, 9, '#8FA3B8', -0.4);
        if (lt > guide) { ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = C.leaf; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(430, 560); ctx.quadraticCurveTo(660, 700, 860, 1050); ctx.stroke(); ctx.restore(); }
        if (lt > deadly) K.warning(250, 420, eob(seg(lt, deadly, deadly + 0.3)));
        K.pill('ميدان آمن · Safe field', 820, 1150, 50, C.leaf, C.white, lt > guide ? eob(seg(lt, guide, guide + 0.3)) : 0);
        K.pill('كرة طائشة قاتلة', 260, 1150, 50, C.red, C.white, lt > deadly ? eob(seg(lt, deadly, deadly + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + deadly, 'alarm', { dur: 0.7, gain: 0.5 }); cue(st + guide, 'zip');
  }

  // ── S6 · footwork: heel and toe alternate ──
  {
    const st = cut(6), heel = Wd('كعب', 6) - st, alt = Wd('بتناوب', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'heel lights on كعب, toe alternates on بتناوب',
      draw(lt) {
        bg();
        ctx.beginPath(); ctx.arc(540, 760, 330, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
        ctx.beginPath(); ctx.arc(540, 760, 330, 0, TAU); ctx.fillStyle = '#EDE8DC'; ctx.fill();
        const phase = lt > alt ? (Math.sin((lt - alt) * 5) > 0) : true;
        foot(430, 760, 1.3, lt > heel ? phase : true);
        foot(650, 760, 1.3, lt > heel ? !phase : false);
        arcArrow(540, 760, 390, 2.8, 4.6, C.shirt);
        K.tag('كعب · Heel', 330, 380, 430, 800, 50, lt > heel ? eob(seg(lt, heel, heel + 0.3)) : 0);
        K.tag('مقدمة · Toe', 750, 380, 650, 700, 50, lt > alt ? eob(seg(lt, alt, alt + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + heel, 'tock'); cue(st + alt, 'tock');
  }

  // ── S7 · doctor: studied steps keep balance ──
  {
    const st = cut(7), steps = Wd('مدروسة', 7) - st, bal = Wd('توازنك', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'numbered steps on مدروسة, balance gauge on توازنك',
      draw(lt) {
        bg();
        K.man({ x: 250, y: 1020, s: 0.85, mouth: 'smile', look: 1 });
        [[430, 880, true], [560, 760, false], [690, 880, true]].forEach(([x, y, h], i) => {
          const at = steps + i * 0.35;
          foot(x, y, 1.0, h, lt > at ? 1 : 0);
          if (lt > at) K.pill(String(i + 1), x, y - 190, 52, C.red, C.white, eob(seg(lt, at, at + 0.3)));
        });
        if (lt > bal) {
          const tilt = Math.sin((lt - bal) * 3) * 0.08 * Math.max(0, 1 - (lt - bal) * 0.5);
          ctx.save(); ctx.translate(820, 480); ctx.rotate(tilt);
          rr(-130, -16, 260, 32, 16); ctx.fillStyle = C.ink; ctx.fill(); circle(0, 0, 30, C.yellow); ctx.restore();
          K.pill('توازن · Balance', 820, 360, 50, C.ink, C.yellow, eob(seg(lt, bal, bal + 0.3)));
        }
      } });
    cue(st, 'whoosh'); cue(st + steps, 'pop'); cue(st + steps + 0.35, 'pop', { gain: 0.8 }); cue(st + bal, 'sparkle', { dur: 0.8, gain: 0.6 });
  }

  // ── S8 · train in open field without cage? ──
  {
    const st = cut(8), open = Wd('مفتوحة', 8) - st, noCage = Wd('قفص', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'open field, wild dotted path on مفتوحة, ؟ on قفص',
      draw(lt) {
        bg();
        ctx.fillStyle = '#DDE8D2'; ctx.fillRect(-300, 1000, W + 600, 680);
        circle(880, 360, 70, C.yellow);
        athlete(430, 920, 0.95, lt, 0.9);
        if (lt > open) {
          ctx.save(); ctx.setLineDash([12, 14]); ctx.strokeStyle = C.red; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(560, 620); ctx.bezierCurveTo(760, 300, 300, 260, 860, 520); ctx.stroke(); ctx.restore();
          circle(860, 520, 42, C.watch);
        }
        if (lt > noCage) { bigText('؟', 760, 300, 190, C.yellow, 0.1, eob(seg(lt, noCage, noCage + 0.25))); K.burst(760, 300, 2.2, clamp(1 - (lt - noCage) * 1.3)); }
        K.pill('بلا قفص؟ · No cage?', 540, 1140, 52, C.ink, C.white, lt > noCage ? eob(seg(lt, noCage, noCage + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + open, 'zip'); cue(st + noCage, 'boing', { gain: 0.6 });
  }

  // ── S9 · doctor: never — coach, field, net required ──
  {
    const st = cut(9), never = Wd('أبدا', 9) - st, fld = Wd('وميدان', 9) - st, field = Wd('مخصص', 9) - st, cond = Wd('شرط', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'X slams on أبدا, coach/field/net icons on مخصص/شرط',
      draw(lt) {
        bg();
        K.man({ x: 300, y: 920, s: 1.05, arm: K.ARM.point, finger: Math.sin(lt * 9) * 0.3, brow: 1, mouth: 'flat', look: 1 });
        ctx.fillStyle = '#DDE8D2'; ctx.fillRect(540, 1000, 840, 680);
        if (lt > never) { const p = seg(lt, never, never + 0.2); K.redX(760, 620, lerp(0.9, 0.5, eo(p)), clamp(p * 3)); }
        cage(760, 620, 380, 460, lt > fld ? 0.35 + 0.65 * eio(seg(lt, field, field + 0.6)) : 0);
        K.pill('مدرب · Coach', 300, 350, 50, C.ink, C.white, eob(seg(lt, 0.15, 0.45)));
        K.pill('ميدان مخصص · Dedicated field', 760, 350, 46, C.ink, C.white, lt > field ? eob(seg(lt, field, field + 0.3)) : 0);
        K.pill('شبك أمان شرط · Safety net required', 540, 1130, 48, C.red, C.white, lt > cond ? eob(seg(lt, cond, cond + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + never, 'slam'); cue(st + field, 'pop'); cue(st + cond, 'pop');
  }

  // ── S10 · punchline: strong spin, safe flight ──
  {
    const st = cut(10), strong = Wd('قوية', 10) - st, fly = Wd('تطير', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'spin peaks on قوية, ball flies safe arc on تطير',
      draw(lt) {
        bg();
        ctx.fillStyle = '#DDE8D2'; ctx.fillRect(-300, 1180, W + 600, 500);
        cage(430, 760, 640, 940, 0.7);
        const [hx, hy] = athlete(430, 920, 1.0, lt, lt > strong ? 1.4 : 0.9);
        if (lt > fly) {
          const fp = eio(seg(lt, fly, fly + 1.0));
          const bx = lerp(hx + 220, 880, fp), by = lerp(hy - 40, 1080, fp) - Math.sin(fp * Math.PI) * 260;
          ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = C.leaf; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(hx + 220, hy - 40); ctx.quadraticCurveTo(700, 420, 880, 1080); ctx.stroke(); ctx.restore();
          circle(bx, by, 44, C.watch); ell(bx - 14, by - 16, 15, 9, '#8FA3B8', -0.4);
          if (fp > 0.9) K.burst(880, 1080, 2.0, clamp(1 - (fp - 0.9) * 6));
        }
        K.pill('تطير بأمان · Flies safely', 700, 330, 52, C.leaf, C.white, lt > fly ? eob(seg(lt, fly, fly + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + strong, 'slide', { dur: 0.9 }); cue(st + fly, 'zip');
  }

  // ── S11 · summary pills ──
  {
    const st = cut(11);
    const facts = [['دوران كامل', Wd('كامل', 11) - st], ['قفص أمان', Wd('أمان', 11) - st], ['مدرب وميدان', Wd('أمان', 11) - st + 0.45]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three summary pills on their words',
      draw(lt) {
        bg();
        cage(540, 430, 520, 380, 0.8);
        hammerAt(540, 430, lt * 2.4, 150, 38);
        facts.forEach(([txt, at], i) => {
          const last = i === 2;
          K.pill(txt, 540, 740 + i * 145, last ? 66 : 62, last ? C.red : C.ink, last ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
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
        cage(540, 500, 560, 420, 0.5);
        hammerAt(540, 500, lt * 2.2, 170, 42);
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
