// g610 TV tip-over — Inside Out. 13 shots, one per dialogue line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male) · زقزوق (female) · طفل (small kid figure).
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
  function tv(x, y, w, h, tilt = 0, ghost = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    if (ghost) ctx.globalAlpha = 0.4;
    rr(-w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.ink; ctx.fill();
    rr(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 10); ctx.fillStyle = ghost ? '#8FB8C9' : '#7FDDF2'; ctx.fill();
    ell(-w / 5, -h / 6, w / 5, h / 6, 'rgba(255,255,255,0.55)', -0.4);
    rr(-40, h / 2, 80, 26, 8); ctx.fillStyle = C.ink; ctx.fill();
    rr(-110, h / 2 + 24, 220, 16, 8); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  function table(x, y, w) {
    rr(x - w / 2, y, w, 30, 10); ctx.fillStyle = '#8A5A30'; ctx.fill();
    rr(x - w / 2 + 24, y + 30, 34, 190, 8); ctx.fillStyle = '#6B4226'; ctx.fill();
    rr(x + w / 2 - 58, y + 30, 34, 190, 8); ctx.fillStyle = '#6B4226'; ctx.fill();
  }
  function kid(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // legs
    rr(-52, 60, 40, 130, 16); ctx.fillStyle = '#3A7BD5'; ctx.fill();
    rr(12, 60, 40, 130, 16); ctx.fill();
    ell(-34, 196, 34, 12, C.ink); ell(34, 196, 34, 12, C.ink);
    // body
    rr(-66, -60, 132, 132, 34); ctx.fillStyle = '#F5C518'; ctx.fill();
    // arms: reach up when climbing
    const reach = o.reach || 0;
    ctx.strokeStyle = C.skin; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-58, -40); ctx.lineTo(-58 - 30 * reach, -40 - 90 * reach + (1 - reach) * 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(58, -40); ctx.lineTo(58 + 34 * reach, -40 - 110 * reach + (1 - reach) * 90); ctx.stroke();
    // head
    circle(0, -116, 62, C.skin);
    ell(0, -152, 62, 34, C.hair);
    circle(-20, -112, 7, C.ink); circle(20, -112, 7, C.ink);
    ctx.beginPath();
    if (o.mouth === 'o') { ell(0, -88, 13, 16, C.mouth); }
    else if (o.mouth === 'cry') { ctx.arc(0, -72, 16, Math.PI * 1.15, Math.PI * 1.85); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.stroke(); }
    else { ctx.arc(0, -94, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.stroke(); }
    ctx.restore();
  }
  function toySteps(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-150, 60, 300, 60, 12); ctx.fillStyle = '#E57A8A'; ctx.fill();
    rr(-110, 0, 220, 60, 12); ctx.fillStyle = '#7FDDF2'; ctx.fill();
    rr(-70, -60, 140, 60, 12); ctx.fillStyle = '#F5C518'; ctx.fill();
    ctx.restore();
  }
  function strap(x1, y1, x2, y2, k = 1) {
    ctx.save(); ctx.globalAlpha = k;
    line([[x1, y1], [x2, y2]], C.ink, 16);
    line([[x1, y1], [x2, y2]], '#F5C518', 8);
    circle(x2, y2, 18, C.ink); circle(x2, y2, 9, C.white);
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
  function redButton(x, y, s, press = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    circle(0, 16, 150, '#7A1020');
    circle(0, 0, 150, C.red);
    ell(-44, -52, 52, 30, 'rgba(255,255,255,0.5)', -0.4);
    ctx.save(); ctx.translate(0, press * 14); circle(0, 0, 118, '#E5384A'); ctx.restore();
    ctx.restore();
  }

  // ── S0 · hook: TV wobbles, kid climbs toy steps ─────────────────────────
  {
    const st = cut(0), wob = Wd('يتمايل', 0) - st, climb = Wd('يتسلق', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 770], note: 'TV wobbles on يتمايل, kid climbs steps on يتسلق',
      draw(lt) {
        K.room();
        table(430, 940, 560);
        const tilt = Math.sin(lt * 2.6) * 0.05 * eio(seg(lt, wob, wob + 0.5)) + 0.03 * eio(seg(lt, climb, climb + 0.8));
        tv(430, 740, 520, 340, tilt);
        toySteps(820, 1060, 1.0);
        const ck = eio(seg(lt, climb, climb + 0.9));
        kid(lerp(820, 760, ck), lerp(880, 820, ck) + Math.sin(lt * 5) * 4 * ck, 0.85, { reach: ck });
        K.warning(150, 380, eob(seg(lt, wob, wob + 0.3)) * 0.9);
        K.pill('تلفاز يتمايل!', 430, 380, 60, C.red, C.white, lt > wob ? eob(seg(lt, wob, wob + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + wob, 'boing', { gain: 0.5 }); cue(st + climb, 'pop');
  }

  // ── S1 · doctor: falling TV = serious head injury ───────────────────────
  {
    const st = cut(1), fall = Wd('وسقوط', 1) - st, serious = Wd('خطيرة', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 750], note: 'ghost TV falls toward kid silhouette on سقوط, doctor warns',
      draw(lt) {
        bg();
        table(360, 980, 480);
        tv(360, 790, 460, 300, 0.02);
        const fk = eio(seg(lt, fall, fall + 0.9));
        tv(lerp(360, 520, fk), lerp(790, 900, fk * fk), 460, 300, fk * 0.85, true);
        kid(640, 1010, 0.8, { mouth: lt > serious ? 'o' : 'smile' });
        K.arrow(520, 560, 150 * fk, Math.PI / 2.4, fk);
        doctor(860, 700, 0.8, { look: -1, brow: 1, mouth: 'flat' });
        K.tag('سقوط تلفاز · TV Tip-Over', 360, 360, 400, 640, 50, lt > fall ? eob(seg(lt, fall, fall + 0.3)) : 0);
        K.pill('إصابة رأس خطيرة', 540, 1180, 60, C.red, C.white, lt > serious ? eob(seg(lt, serious, serious + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fall, 'slide', { dur: 0.8 }); cue(st + serious, 'thud', { gain: 0.7 });
  }

  // ── S2 · "the TV has been stable for years" ─────────────────────────────
  {
    const st = cut(2), stable = Wd('ثابت', 2) - st, years = Wd('سنين', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'heroine shrugs, dusty TV, calendar years pill',
      draw(lt) {
        K.room();
        table(700, 940, 520);
        tv(700, 750, 500, 330, 0);
        // dust specks
        for (let i = 0; i < 8; i++) { ctx.save(); ctx.globalAlpha = 0.5; circle(500 + rnd(i * 7) * 400, 560 + rnd(i * 3) * 60, 5, '#C9BFA8'); ctx.restore(); }
        K.woman({ x: 300, y: 950, s: 0.95, arm: K.ARM.wave, armL: K.ARM.wave, finger: null, eyes: 'n', mouth: 'smirk', smirk: true, look: 1 });
        K.calendar(300, 420, 0.44, '5', 'YEARS', -0.05);
        K.pill('ثابت منذ سنين', 700, 380, 58, C.ink, C.white, lt > stable ? eob(seg(lt, stable, stable + 0.3)) : 0);
        K.pill('لن يسقط فجأة؟', 540, 1180, 58, C.red, C.white, lt > years ? eob(seg(lt, years, years + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + stable, 'pop'); cue(st + years, 'boing', { gain: 0.5 });
  }

  // ── S3 · kid climbs or pulls cable, tips weight beyond his own ──────────
  {
    const st = cut(3), cable = Wd('كابلا', 3) - st, weight = Wd('وزنه', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'kid pulls cable on كابلا, TV tips, weight pill',
      draw(lt) {
        K.room();
        table(420, 940, 560);
        const tk = eio(seg(lt, cable, cable + 1.0));
        tv(420, 740, 520, 340, tk * 0.34);
        toySteps(830, 1080, 0.95);
        kid(790, 900, 0.85, { reach: eio(seg(lt, cable, cable + 0.4)), mouth: 'o' });
        // cable from TV to kid hand
        const ck = eio(seg(lt, cable, cable + 0.4));
        if (ck > 0) { ctx.save(); ctx.globalAlpha = ck;
          ctx.beginPath(); ctx.moveTo(600, 820); ctx.quadraticCurveTo(720, 900, 800, 800); ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
        K.arrow(300, 480, 160 * tk, Math.PI / 2, tk);
        K.pill('يشد كابلاً', 700, 380, 58, C.ink, C.yellow, lt > cable ? eob(seg(lt, cable, cable + 0.3)) : 0);
        K.pill('ثقل يفوق وزنه', 420, 1180, 58, C.red, C.white, lt > weight ? eob(seg(lt, weight, weight + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + cable, 'zip', { gain: 0.6 }); cue(st + weight, 'thud', { gain: 0.6 });
  }

  // ── S4 · strap the TV to the wall ───────────────────────────────────────
  {
    const st = cut(4), strapW = Wd('بحزام', 4) - st, wall = Wd('الجدار', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 750], note: 'safety strap TV-to-wall on بحزام, anchor on الجدار',
      draw(lt) {
        bg();
        rr(60, 240, 120, 900, 16); ctx.fillStyle = '#D8CDB4'; ctx.fill(); // wall edge
        table(560, 960, 560);
        tv(560, 760, 520, 340, 0);
        strap(360, 700, 150, 560, eio(seg(lt, strapW, strapW + 0.5)));
        strap(360, 800, 150, 860, eio(seg(lt, wall, wall + 0.5)));
        K.woman({ x: 880, y: 980, s: 0.82, arm: K.ARM.point, finger: -2.2, eyes: 'n', mouth: 'smile', look: -1 });
        K.tag('حزام أمان · Safety Strap', 420, 360, 300, 620, 50, lt > strapW ? eob(seg(lt, strapW, strapW + 0.3)) : 0);
        K.pill('إلى الجدار', 540, 1180, 58, C.ink, C.yellow, lt > wall ? eob(seg(lt, wall, wall + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + strapW, 'zip', { gain: 0.6 }); cue(st + wall, 'thud', { gain: 0.5 });
  }

  // ── S5 · wall mount or anti-tip strap ───────────────────────────────────
  {
    const st = cut(5), mount = Wd('جداري', 5) - st, anti = Wd('انقلاب', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 750], note: 'wall-mounted TV on جداري, anti-tip strap close-up',
      draw(lt) {
        bg();
        rr(120, 300, 840, 640, 20); ctx.fillStyle = '#EFE9DA'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#D8CDB4'; ctx.stroke();
        const mk = eio(seg(lt, mount, mount + 0.7));
        tv(540, lerp(820, 620, mk), 560, 360, 0);
        // mount bracket
        ctx.save(); ctx.globalAlpha = mk;
        rr(470, 380, 140, 60, 12); ctx.fillStyle = C.ink; ctx.fill();
        line([[540, 440], [540, 480]], C.ink, 18); ctx.restore();
        strap(300, 520, 190, 430, eio(seg(lt, anti, anti + 0.5)));
        strap(780, 520, 890, 430, eio(seg(lt, anti, anti + 0.5)));
        K.pill('تثبيت جداري', 540, 330, 58, C.ink, C.cyan, lt > mount ? eob(seg(lt, mount, mount + 0.3)) : 0);
        K.tag('مضاد انقلاب · Anti-Tip', 540, 1080, 540, 830, 52, lt > anti ? eob(seg(lt, anti, anti + 0.3)) : 0);
        K.pill('حماية أساسية', 540, 1200, 56, C.red, C.white, lt > anti + 0.4 ? eob(seg(lt, anti + 0.4, anti + 0.7)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + mount, 'slide', { dur: 0.7 }); cue(st + anti, 'pop');
  }

  // ── S6 · move tempting toys away from the table top ─────────────────────
  {
    const st = cut(6), toys = Wd('ألعابا', 6) - st, tbl = Wd('الطاولة', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'toys slide off table into box on ألعابا',
      draw(lt) {
        K.room();
        table(540, 940, 620);
        tv(540, 740, 520, 340, 0);
        const mk = eio(seg(lt, toys, toys + 0.9));
        // ball + block move from table top to floor box
        circle(lerp(760, 880, mk), lerp(900, 1130, mk * mk), 34, C.red);
        ctx.save(); ctx.translate(lerp(320, 820, mk), lerp(905, 1150, mk * mk)); ctx.rotate(mk * 1.2);
        rr(-30, -30, 60, 60, 10); ctx.fillStyle = '#F5C518'; ctx.fill(); ctx.restore();
        // toy box
        rr(760, 1120, 240, 130, 16); ctx.fillStyle = '#7FB2E5'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        K.woman({ x: 220, y: 980, s: 0.85, arm: K.ARM.point, finger: -0.8, eyes: 'n', mouth: 'smile', look: 1 });
        K.pill('أبعد الألعاب المغرية', 540, 380, 56, C.ink, C.yellow, lt > toys ? eob(seg(lt, toys, toys + 0.3)) : 0);
        K.pill('فوق الطاولة ممنوع', 540, 1180, 56, C.red, C.white, lt > tbl ? eob(seg(lt, tbl, tbl + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + toys, 'slide', { dur: 0.8 }); cue(st + tbl, 'pop');
  }

  // ── S7 · no toys or remote on top of the TV ─────────────────────────────
  {
    const st = cut(7), remote = Wd('ريموت', 7) - st, climb = Wd('التسلق', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'toy + remote on TV crossed out, climb arrow X',
      draw(lt) {
        bg();
        table(540, 980, 600);
        tv(540, 780, 540, 350, 0);
        // toy + remote on top
        circle(380, 560, 36, C.red);
        ctx.save(); ctx.translate(700, 560); ctx.rotate(0.4); rr(-22, -70, 44, 140, 14); ctx.fillStyle = C.ink; ctx.fill();
        circle(0, -40, 10, C.red); circle(0, 0, 8, C.white); circle(0, 34, 8, C.white); ctx.restore();
        if (lt > remote) { K.redX(380, 560, eob(seg(lt, remote, remote + 0.3)) * 0.42); K.redX(700, 560, eob(seg(lt, remote + 0.15, remote + 0.45)) * 0.42); }
        kid(880, 1010, 0.8, { reach: 0.4, mouth: 'o' });
        const ck = eio(seg(lt, climb, climb + 0.4));
        if (ck > 0) { K.arrow(820, 760, 150 * ck, -Math.PI / 2.3, ck); K.redX(800, 700, eob(seg(lt, climb + 0.3, climb + 0.6)) * 0.4); }
        K.pill('لا ألعاب ولا ريموت فوق التلفاز', 540, 350, 52, C.red, C.white, lt > remote ? eob(seg(lt, remote, remote + 0.3)) : 0);
        K.pill('يجذب التسلق', 540, 1180, 58, C.ink, C.yellow, lt > climb ? eob(seg(lt, climb, climb + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + remote, 'slam', { gain: 0.5 }); cue(st + climb, 'pop');
  }

  // ── S8 · if it actually fell on a child ─────────────────────────────────
  {
    const st = cut(8), fell = Wd('سقط', 8) - st, really = Wd('فعلا', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 770], note: 'fallen TV, scared kid beside it, alarm pill',
      draw(lt) {
        K.room();
        table(400, 940, 520);
        const fk = eio(seg(lt, fell, fell + 0.8));
        tv(lerp(400, 540, fk), lerp(750, 1000, fk * fk), 500, 330, fk * 1.35);
        if (fk > 0.85) K.burst(640, 1060, 2.0, clamp(1 - (lt - fell - 0.7) * 1.6));
        kid(840, 1010, 0.82, { mouth: lt > fell ? 'cry' : 'o' });
        K.warning(180, 400, eob(seg(lt, fell, fell + 0.3)) * 0.95);
        K.pill('سقط فعلاً؟', 540, 360, 64, C.red, C.white, lt > really ? eob(seg(lt, really, really + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + fell, 'slide', { dur: 0.7 }); cue(st + fell + 0.7, 'slam'); cue(st + really, 'alarm', { gain: 0.5 });
  }

  // ── S9 · emergency now; do not move the neck ────────────────────────────
  {
    const st = cut(9), now = Wd('فورا', 9) - st, neck = Wd('رقبته', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 750], note: 'emergency call on فورا, neck-still diagram on رقبته',
      draw(lt) {
        bg();
        doctor(300, 950, 0.95, { arm: K.ARM.mouth, look: 1, brow: 0.8, mouth: 'flat' });
        // phone
        ctx.save(); ctx.translate(430, 600); ctx.rotate(-0.3);
        rr(-40, -80, 80, 160, 18); ctx.fillStyle = C.ink; ctx.fill();
        rr(-30, -64, 60, 110, 10); ctx.fillStyle = C.cyan; ctx.fill();
        circle(0, 58, 10, C.white); ctx.restore();
        K.clinicCross(300, 360, 0.85, eob(seg(lt, now, now + 0.35)));
        // neck diagram: head + spine straight, hand X
        const nk = eio(seg(lt, neck, neck + 0.5));
        ctx.save(); ctx.translate(760, 700); ctx.globalAlpha = clamp(nk * 2);
        circle(0, -120, 84, C.skin); ell(0, -168, 84, 44, C.hair);
        rr(-26, -40, 52, 90, 16); ctx.fillStyle = C.skin; ctx.fill();
        rr(-110, 50, 220, 60, 24); ctx.fillStyle = '#F5C518'; ctx.fill();
        line([[0, -200], [0, 60]], C.red, 8);
        ctx.restore();
        if (lt > neck) K.redX(760, 700, eob(seg(lt, neck, neck + 0.3)) * 0.5);
        K.pill('طوارئ فوراً!', 300, 1180, 60, C.red, C.white, lt > now ? eob(seg(lt, now, now + 0.3)) : 0);
        K.tag('لا تحرك رقبته · Keep Neck Still', 760, 380, 760, 560, 46, lt > neck ? eob(seg(lt, neck, neck + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + now, 'alarm', { gain: 0.6 }); cue(st + neck, 'pop');
  }

  // ── S10 · mounting today prevents tomorrow's tragedy ────────────────────
  {
    const st = cut(10), today = Wd('اليوم', 10) - st, tom = Wd('الغد', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'wall-mounted TV, kid plays safely, sunrise',
      draw(lt) {
        bg();
        rr(120, 280, 840, 600, 20); ctx.fillStyle = '#EFE9DA'; ctx.fill();
        tv(540, 580, 560, 360, 0);
        rr(470, 350, 140, 50, 12); ctx.fillStyle = C.ink; ctx.fill();
        strap(300, 480, 190, 400, 1); strap(780, 480, 890, 400, 1);
        // sunrise
        ctx.save(); ctx.translate(880, 1020);
        ctx.beginPath(); ctx.arc(0, 0, 70, Math.PI, TAU); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
        kid(420, 1020, 0.85, { mouth: 'smile' });
        circle(560, 1140, 30, C.red);
        K.woman({ x: 760, y: 1030, s: 0.8, eyes: 'n', mouth: 'smile', look: -1 });
        K.pill('تثبيت جداري اليوم', 540, 330, 58, C.ink, C.cyan, lt > today ? eob(seg(lt, today, today + 0.3)) : 0);
        K.pill('يمنع مأساة الغد', 540, 1200, 58, C.ink, C.yellow, lt > tom ? eob(seg(lt, tom, tom + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + today, 'pop'); cue(st + tom, 'sparkle', { dur: 1, gain: 0.5 });
  }

  // ── S11 · the emergency button says: mount the TV ───────────────────────
  {
    const st = cut(11), btn = Wd('الطوارئ', 11) - st, mount = Wd('ثبت', 11) - st;
    add({ id: 'S11', at: st, cam: [540, 760], note: 'big red button pressed on الطوارئ, mount pill on ثبت',
      draw(lt) {
        bg();
        const press = eio(seg(lt, btn, btn + 0.3)) * (1 - eio(seg(lt, btn + 0.5, btn + 0.9)) * 0.6);
        redButton(540, 640, 1.35, press);
        if (lt > btn) K.burst(540, 640, 2.6, clamp(1 - (lt - btn) * 1.4));
        doctor(250, 1050, 0.75, { arm: K.ARM.point, finger: -0.2, look: 1 });
        tv(800, 1030, 340, 220, 0);
        strap(680, 980, 600, 920, eio(seg(lt, mount, mount + 0.5)));
        K.pill('زر الطوارئ يقول', 540, 340, 60, C.red, C.white, lt > btn ? eob(seg(lt, btn, btn + 0.3)) : 0);
        K.pill('ثبّت التلفاز قبل التسلق', 540, 1180, 58, C.ink, C.yellow, lt > mount ? eob(seg(lt, mount, mount + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + btn, 'slam', { gain: 0.7 }); cue(st + mount, 'pop');
  }

  // ── S12 · brand end card ────────────────────────────────────────────────
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        tv(540, 520, 480, 310, 0);
        strap(330, 450, 230, 380, 1); strap(750, 450, 850, 380, 1);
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
