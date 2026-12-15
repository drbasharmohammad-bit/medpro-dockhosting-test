// g605 mansaf — Inside Out. 13 shots, reveals on Wd() anchors (≤2.5s beats).
// Cast: دكتور ميدبرو (M, man) · زقزوق/شيف أبو جميد (F, woman) + mansaf tray props.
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

  function tray(x, y, s, opts = {}) {
    const ghee = opts.ghee ?? 1, nuts = opts.nuts ?? 1, lt = opts.lt || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ell(0, 60, 330, 90, '#C9C2B5'); ell(0, 48, 330, 88, '#E8E2D2');
    ell(0, 30, 270, 70, '#F3EAD2'); // rice
    for (let i = 0; i < 14; i++) ell(-200 + (i % 7) * 66, 8 + Math.floor(i / 7) * 34, 20, 8, '#E3D3A8');
    // meat pieces
    for (const [mx, my] of [[-150, -6], [-40, -26], [80, -16], [170, 4], [10, 18]]) {
      ell(mx, my, 52, 30, '#8A5A3A', 0.3); ell(mx - 12, my - 10, 20, 10, '#A9713F', -0.3);
      line([[mx + 30, my - 18], [mx + 58, my - 40]], C.white, 12); circle(mx + 62, my - 44, 12, C.white);
    }
    // jameed sauce pool
    ell(-190, 44, 62, 26, '#EFE6CC');
    if (ghee > 0) { ctx.globalAlpha = 0.75 * ghee; ell(120, 30, 90, 26, C.yellow); ctx.globalAlpha = 1; }
    if (nuts > 0) for (let i = 0; i < 8; i++) ell(-160 + i * 44, -34 + (i % 2) * 22, 13, 7, '#D9B26A', 0.4);
    // steam
    ctx.strokeStyle = '#B9A98F'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const ph = (lt * 0.7 + i * 0.33) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.beginPath(); ctx.moveTo(-90 + i * 90, -60 - ph * 90); ctx.quadraticCurveTo(-74 + i * 90, -95 - ph * 90, -90 + i * 90, -125 - ph * 90); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  function jameedBowl(x, y, s, lt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-95, -10); ctx.quadraticCurveTo(0, 80, 95, -10); ctx.closePath(); ctx.fillStyle = C.pot; ctx.fill();
    ell(0, -10, 95, 24, '#F3EAD2');
    ctx.strokeStyle = '#B9A98F'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const ph = (lt * 0.8) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.beginPath(); ctx.moveTo(0, -40 - ph * 60); ctx.quadraticCurveTo(14, -70 - ph * 60, 0, -95 - ph * 60); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.restore();
  }
  function salad(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-110, -10); ctx.quadraticCurveTo(0, 85, 110, -10); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gumEdge; ctx.stroke();
    for (let i = 0; i < 7; i++) ell(-70 + i * 24, -22 - (i % 2) * 14, 22, 13, C.leaf, i * 0.4);
    circle(-40, -30, 16, C.red); circle(30, -36, 16, C.red); circle(66, -24, 13, C.red);
    ctx.restore();
  }
  function meter(x, y, s, frac, col, label) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-70, -170, 140, 340, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    const h = 300 * clamp(frac); rr(-70, 170 - h, 140, h, 18); ctx.fillStyle = col; ctx.fill();
    ctx.restore();
    K.pill(label, x, y + 230 * s, 44, C.ink, C.white, 1);
  }
  function soda(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-55, -120, 110, 240, 22); ctx.fillStyle = C.red; ctx.fill();
    rr(-55, -40, 110, 70, 8); ctx.fillStyle = C.white; ctx.fill();
    ctx.fillStyle = C.red; ctx.font = '900 46px ThmanyahSans, Inter'; ctx.textAlign = 'center'; ctx.fillText('غازي', 0, 10);
    ctx.restore();
  }
  function waterGlass(x, y, s, lt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-62, -120); ctx.lineTo(62, -120); ctx.lineTo(48, 120); ctx.lineTo(-48, 120); ctx.closePath();
    ctx.fillStyle = 'rgba(191,227,242,0.5)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#9AA7B4'; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = C.sky; ctx.fillRect(-62, -50 + Math.sin(lt * 3) * 5, 124, 180); ctx.restore();
    ell(0, -50 + Math.sin(lt * 3) * 5, 58, 12, C.white);
    ctx.restore();
  }

  // ── S0 · kitchen hook: giant mansaf tray ──
  {
    const st = cut(0), man = Wd('منسف', 0) - st, nut = Wd('ومكسرات', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'tray pops on منسف, nuts sprinkle on ومكسرات',
      draw(lt) {
        K.room();
        const p = eob(seg(lt, man, man + 0.4));
        tray(540, 760 + bob(lt, 5), 1.25 * p, { nuts: lt > nut ? 1 : 0, lt });
        if (lt > nut) for (let i = 0; i < 6; i++) { const ph = (lt * 1.2 + i * 0.16) % 1; ell(380 + i * 60, 560 + ph * 140, 12, 7, '#D9B26A', 0.4); }
        K.woman({ x: 215, y: 1020, s: 0.85, eyes: 'wide', brow: 1, mouth: 'o', look: 1 });
        K.tag('المنسف · Mansaf', 540, 330, 540, 580, 56, lt > man ? eob(seg(lt, man, man + 0.3)) : 0);
      } });
    cue(st + man, 'pop'); cue(st + nut, 'sparkle', { dur: 0.8, gain: 0.6 });
  }

  // ── S1 · chef intro ──
  {
    const st = cut(1), jam = Wd('جميد', 1) - st, feast = Wd('عريقة', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 760], note: 'chef + jameed tag on جميد, sparkle on عريقة',
      draw(lt) {
        bg();
        K.woman({ x: 320, y: 920, s: 1.05, arm: K.ARM.point, finger: 0.15, mouth: 'grin', look: 1 });
        rr(230, 385, 180, 60, 28); ctx.fillStyle = C.white; ctx.fill(); // chef hat band
        ell(320, 380, 95, 55, C.white);
        K.pill('شيف أبو جميد', 320, 1080, 52, C.pinkDark, C.white, eob(seg(lt, 0.1, 0.4)));
        tray(720, 780, 1.0, { lt });
        jameedBowl(720, 650, 1.25, lt);
        K.tag('جميد · Jameed', 720, 380, 720, 540, 54, lt > jam ? eob(seg(lt, jam, jam + 0.3)) : 0);
        if (lt > feast) K.burst(720, 700, 2.2, clamp(1 - (lt - feast) * 1.1));
      } });
    cue(st, 'whoosh'); cue(st + jam, 'pop'); cue(st + feast, 'sparkle', { dur: 0.9 });
  }

  // ── S2 · زقزوق: eat by hand to full satiety = generosity? ──
  {
    const st = cut(2), full = Wd('الشبع', 2) - st, gen = Wd('الكرم', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'belly grows on الشبع, ؟ on الكرم',
      draw(lt) {
        bg();
        tray(720, 820, 1.05, { lt });
        const grow = eio(seg(lt, full, full + 0.9));
        K.woman({ x: 320, y: 920, s: 1.05, arm: K.ARM.mouth, eyes: lt > gen ? 'wide' : 'n', brow: lt > gen ? 1 : 0.4, mouth: lt > gen ? 'o' : 'chew', chew: Math.abs(Math.sin(lt * 7)), look: 1 });
        ctx.save(); ctx.globalAlpha = 0.9; ell(320, 1010, 60 + grow * 55, 46 + grow * 40, C.pinkDark); ctx.restore();
        if (lt > gen) { bigText('؟', 720, 420, 190, C.yellow, 0.08, eob(seg(lt, gen, gen + 0.25))); K.shockLines(320, 500, 200, clamp((lt - gen) * 5)); }
      } });
    cue(st, 'whoosh'); cue(st + full, 'gulp', { gain: 0.6 }); cue(st + gen, 'boing', { gain: 0.6 });
  }

  // ── S3 · doctor: calories and salt pile up ──
  {
    const st = cut(3), jam = Wd('جميد', 3) - st, fatty = Wd('دهني', 3) - st, pile = Wd('يتراكمان', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'fatty meat on دهني, meters fill on يتراكمان',
      draw(lt) {
        K.room();
        K.man({ x: 280, y: 950, s: 1.0, arm: K.ARM.point, finger: 0.15, brow: 0.8, mouth: 'flat', look: 1 });
        tray(600, 980, 0.9, { ghee: 1, lt });
        if (lt > jam) { jameedBowl(600, 820, 0.9, lt); K.burst(600, 800, 1.6, clamp(1 - (lt - jam) * 1.1)); }
        const fill = eio(seg(lt, pile, pile + 1.1));
        meter(650, 560, 1.0, 0.25 + fill * 0.7, C.red, 'سعرات · Calories');
        meter(880, 560, 1.0, 0.2 + fill * 0.75, C.shirt, 'ملح · Salt');
        if (lt > fatty) K.burst(600, 920, 1.8, clamp(1 - (lt - fatty) * 1.1));
        K.pill('لحم دهني · Fatty meat', 600, 1120, 48, C.ink, C.white, lt > fatty ? eob(seg(lt, fatty, fatty + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fatty, 'pop'); cue(st + pile, 'slide', { dur: 1.0 });
  }

  // ── S4 · lighter: less ghee, leaner meat ──
  {
    const st = cut(4), ghee = Wd('السمن', 4) - st, lean = Wd('دهنا', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'ghee halves on السمن, lean meat on دهنا',
      draw(lt) {
        bg();
        K.woman({ x: 280, y: 950, s: 0.95, mouth: 'smile', look: 1 });
        const less = eio(seg(lt, ghee, ghee + 0.9));
        tray(700, 800, 1.1, { ghee: 1 - less * 0.75, lt });
        if (lt > lean) {
          ell(700, 700, 60, 34, '#B87A4E', 0.3); ell(686, 688, 22, 11, '#D9A06A', -0.3);
          K.burst(700, 700, 1.7, clamp(1 - (lt - lean) * 1.1));
        }
        K.tag('سمن أقل · Less ghee', 700, 420, 700, 640, 50, lt > ghee ? eob(seg(lt, ghee, ghee + 0.3)) : 0);
        K.pill('لحم أقل دهناً · Leaner meat', 700, 1080, 48, C.leaf, C.white, lt > lean ? eob(seg(lt, lean, lean + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ghee, 'slide', { dur: 0.8 }); cue(st + lean, 'pop');
  }

  // ── S5 · doctor: jameed flavour stays, heart lighter ──
  {
    const st = cut(5), jam = Wd('جميد', 5) - st, heart = Wd('قلبك', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'jameed stays on جميد, heart beats on قلبك',
      draw(lt) {
        K.room();
        K.man({ x: 300, y: 920, s: 1.05, mouth: 'smile', look: 1 });
        jameedBowl(620, 700, 1.3, lt);
        if (lt > jam) K.burst(620, 640, 1.8, clamp(1 - (lt - jam) * 1.1));
        const beat = lt > heart ? (0.5 + 0.5 * Math.sin((lt - heart) * 7)) * Math.max(0, 1 - (lt - heart) * 0.25) : 0;
        K.heart(860, 640, 1.15, beat);
        K.tag('القلب · Heart', 860, 400, 860, 540, 52, lt > heart ? eob(seg(lt, heart, heart + 0.3)) : 0);
        K.pill('نكهة جميد تبقى', 620, 960, 52, C.ink, C.yellow, lt > jam ? eob(seg(lt, jam, jam + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + jam, 'sparkle', { dur: 0.8 }); cue(st + heart, 'pop');
  }

  // ── S6 · add vegetables and salad ──
  {
    const st = cut(6), veg = Wd('خضارا', 6) - st, side = Wd('الصينية', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'salad slides in on خضارا beside tray on الصينية',
      draw(lt) {
        bg();
        K.woman({ x: 250, y: 980, s: 0.9, mouth: 'smile', look: 1 });
        tray(640, 820, 1.05, { ghee: 0.4, lt });
        const slide = eio(seg(lt, veg, veg + 0.8));
        salad(lerp(1150, 850, slide), 600, 1.35);
        if (lt > side) K.burst(850, 520, 1.7, clamp(1 - (lt - side) * 1.1));
        K.tag('سلطة · Salad', 850, 350, 850, 490, 54, lt > veg ? eob(seg(lt, veg, veg + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + veg, 'slide', { dur: 0.8 }); cue(st + side, 'pop');
  }

  // ── S7 · doctor: fibre balances the heavy meal ──
  {
    const st = cut(7), fib = Wd('وألياف', 7) - st, heavy = Wd('ثقل', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'fibre leaves on وألياف, weight lifts on ثقل',
      draw(lt) {
        K.room();
        K.man({ x: 280, y: 950, s: 1.0, mouth: 'smile', look: 1 });
        salad(640, 700, 1.45);
        if (lt > fib) for (let i = 0; i < 5; i++) { const ph = (lt * 0.9 + i * 0.2) % 1; ell(560 + i * 40, 600 - ph * 110, 20, 11, C.leaf, i * 0.5); }
        const lift = eio(seg(lt, heavy, heavy + 0.9));
        rr(800, 780 - lift * 120, 130, 100, 16); ctx.fillStyle = C.watch; ctx.fill();
        ctx.fillStyle = C.white; ctx.font = '900 44px ThmanyahSans, Inter'; ctx.textAlign = 'center'; ctx.fillText('ثقل', 865, 845 - lift * 120);
        K.pill('ألياف · Fibre', 640, 420, 54, C.leaf, C.white, lt > fib ? eob(seg(lt, fib, fib + 0.3)) : 0);
        K.pill('وجبة أخف · Lighter meal', 700, 1080, 50, C.ink, C.yellow, lt > heavy ? eob(seg(lt, heavy, heavy + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fib, 'sparkle', { dur: 0.8 }); cue(st + heavy, 'slide', { dur: 0.8 });
  }

  // ── S8 · water instead of sugary soda ──
  {
    const st = cut(8), wat = Wd('ماء', 8) - st, sug = Wd('سكري', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'water glass on ماء, soda crossed on سكري',
      draw(lt) {
        bg();
        K.woman({ x: 280, y: 950, s: 0.95, mouth: 'smile', look: 1 });
        tray(640, 1000, 0.85, { ghee: 0.4, lt });
        const wp = eob(seg(lt, wat, wat + 0.4));
        waterGlass(600, 620, 1.15 * wp, lt);
        soda(880, 640, 1.0);
        if (lt > sug) K.redX(880, 640, 0.48 * eob(seg(lt, sug, sug + 0.22)), 1);
        K.tag('ماء · Water', 600, 360, 600, 480, 54, lt > wat ? eob(seg(lt, wat, wat + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wat, 'plop'); cue(st + sug, 'slam', { gain: 0.6 });
  }

  // ── S9 · doctor: calories saved for the mansaf itself ──
  {
    const st = cut(9), saved = Wd('محفوظة', 9) - st, man = Wd('المنسف', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'saved-calorie jar on محفوظة, tray sparkles on المنسف',
      draw(lt) {
        K.room();
        K.man({ x: 280, y: 950, s: 1.0, mouth: 'smile', look: 1 });
        const fill = eio(seg(lt, saved, saved + 1.0));
        rr(560, 500, 170, 300, 24); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
        for (let i = 0; i < Math.floor(fill * 6); i++) { circle(600 + (i % 3) * 45, 740 - Math.floor(i / 3) * 60, 24, C.yellow); ctx.fillStyle = C.ink; ctx.font = '900 28px Inter'; ctx.textAlign = 'center'; ctx.fillText('kcal', 600 + (i % 3) * 45, 750 - Math.floor(i / 3) * 60); }
        K.pill('سعرات محفوظة · Calories saved', 645, 400, 46, C.ink, C.yellow, lt > saved ? eob(seg(lt, saved, saved + 0.3)) : 0);
        tray(850, 900, 0.8, { ghee: 0.4, lt });
        if (lt > man) K.burst(850, 830, 2.0, clamp(1 - (lt - man) * 1.1));
      } });
    cue(st, 'whoosh'); cue(st + saved, 'pop'); cue(st + man, 'sparkle', { dur: 0.9 });
  }

  // ── S10 · punchline: moderate generosity ──
  {
    const st = cut(10), mod = Wd('معتدل', 10) - st, exc = Wd('إفراط', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'balanced tray on معتدل, excess crossed on إفراط',
      draw(lt) {
        K.room();
        tray(540, 630 + bob(lt, 5), 1.05, { ghee: 0.35, lt });
        salad(860, 600, 1.0); waterGlass(230, 580, 0.9, lt);
        K.woman({ x: 540, y: 1180, s: 0.75, mouth: 'grin', eyes: 'closed' });
        if (lt > mod) K.burst(540, 580, 2.0, clamp(1 - (lt - mod) * 1.1));
        if (lt > exc) { rr(820, 800, 120, 90, 14); ctx.fillStyle = C.yellow; ctx.fill(); K.redX(880, 845, 0.36 * eob(seg(lt, exc, exc + 0.22)), 1); }
        K.pill('وليمة بلا إفراط · Feast, no excess', 540, 350, 50, C.ink, C.yellow, lt > exc ? eob(seg(lt, exc, exc + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + mod, 'sparkle', { dur: 0.9 }); cue(st + exc, 'slam', { gain: 0.6 });
  }

  // ── S11 · summary pills ──
  {
    const st = cut(11);
    const facts = [['كرم بلا إغراق', Wd('إغراق', 11) - st], ['سمن وملح أقل', Wd('وملح', 11) - st], ['جميد لذيذ', Wd('وملح', 11) - st + 0.45]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three summary pills on their words',
      draw(lt) {
        bg();
        tray(540, 470 + bob(lt), 1.15, { ghee: 0.35, lt });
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
        tray(540, 510 + bob(lt), 1.2, { ghee: 0.35, lt });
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
