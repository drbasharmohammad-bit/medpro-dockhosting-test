// g577 charging phone in bed — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: زقزوق (female voice) · دكتور ميدبرو (male voice, court explainer over x-ray battery).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, rr, ell, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const night = () => { ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: glowing phone under the pillow, court opens
  { const st = cut(0), chg = Wd('يشحن', 0) - st, pil = Wd('وسادة', 0) - st, court = Wd('محكمة', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 720], note: 'bed, phone glows under pillow on وسادة, gavel on محكمة', draw(lt, d, t) {
      night(); K.moonCrescent2(880, 300, 0.85, C.navy);
      K.bedTop(540, 820, 1.0);
      const glow = eio(seg(lt, pil, pil + 0.6));
      ctx.save(); ctx.globalAlpha = 0.45 * glow * (0.75 + 0.25 * Math.sin(t * 5)); ell(335, 735, 150, 70, C.yellow); ctx.restore();
      K.phoneDev(335, 760, 0.42, { heat: glow * 0.7, batt: 0.45 + 0.3 * eio(seg(lt, chg, court)), screen: 0.25, t });
      if (lt > court) K.gavel(800, 430, 0.8, Math.sin((lt - court) * 7) * 0.14 * clamp(1 - (lt - court) * 0.8));
      K.pill('محكمة الجسم', 540, 270, 62, C.yellow, C.ink, lt > court ? eob(seg(lt, court, court + 0.3)) : 0);
      K.tag('تحت الوسادة · UNDER PILLOW', 335, 1020, 335, 790, 46, lt > pil ? eob(seg(lt, pil, pil + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + chg, 'pop', { gain: 0.6 }); cue(st + pil, 'alarm', { dur: 0.6, gain: 0.4 }); cue(st + court, 'thud'); }

  // S1 doctor: x-ray battery accused of heat
  { const st = cut(1), doc = Wd('ميدبرو', 1) - st, ph = Wd('الهاتف', 1) - st, heat = Wd('بالحرارة', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray phone, heat label on بالحرارة', draw(lt, d, t) {
      K.xray(t);
      const h = 0.35 + 0.65 * eio(seg(lt, heat, heat + 0.7));
      K.phoneDev(540, 780, 1.25, { heat: h * (0.85 + 0.15 * Math.sin(t * 6)), batt: 0.7, screen: 0.15, swell: eio(seg(lt, heat, heat + 1.0)) * 0.7, t });
      K.pill('دكتور ميدبرو', 540, 270, 60, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
      K.tag('بطارية · BATTERY', 300, 430, 480, 880, 52, lt > ph ? eob(seg(lt, ph, ph + 0.3)) : 0);
      K.pill('متهم بالحرارة', 540, 1130, 62, C.red, C.white, lt > heat ? eob(seg(lt, heat, heat + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + doc, 'pop'); cue(st + ph, 'pop', { gain: 0.7 }); cue(st + heat, 'sizzle', { dur: 1.2, gain: 0.6 }); }

  // S2 defence: alarm clock beside me
  { const st = cut(2), beside = Wd('بجانبي', 2) - st, alarm = Wd('منبهه', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 760], note: 'hero defends, stopwatch alarm on منبهه', draw(lt) {
      K.room();
      K.man({ x: 360, y: 880, s: 1.05, eyes: 'n', brow: 0.5, mouth: 'smile', look: 1, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, beside - 0.2, beside + 0.4))), finger: lt > beside ? Math.sin(lt * 9) * 0.25 : null });
      K.stopwatch(780, 640, 0.85, lt * (lt > alarm ? 7 : 2));
      K.phoneDev(780, 1010, 0.5, { batt: 0.75, screen: 0.4 });
      K.pill('منبه صباحي', 780, 300, 60, C.ink, C.yellow, lt > alarm ? eob(seg(lt, alarm, alarm + 0.3)) : 0);
      if (lt > alarm) K.burst(780, 640, 2.0, clamp(1 - (lt - alarm) * 1.4));
    } });
    cue(st, 'whoosh'); cue(st + beside, 'pop'); for (let i = 0; i < 3; i++) cue(st + alarm + i * 0.35, 'tock', { gain: 0.7 }); }

  // S3 mechanism: trapped heat damages and ignites battery
  { const st = cut(3), trap = Wd('المحبوسة', 3) - st, dmg = Wd('تتلف', 3) - st, ign = Wd('وتشعلها', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.22, note: 'heat trapped, battery swells on تتلف, flame on وتشعلها', draw(lt, d, t) {
      K.xray(t);
      const h = eio(seg(lt, trap, dmg)), sw = eio(seg(lt, dmg, ign));
      K.bedTop(540, 1010, 0.9);
      K.phoneDev(540, 720, 1.15, { heat: 0.4 + 0.6 * h, batt: 0.75 - 0.4 * sw, screen: 0.1, swell: sw, t });
      if (lt > ign) K.flameIcon(540, 330, 1.05, t);
      K.tag('حرارة محبوسة · TRAPPED HEAT', 540, 1120, 540, 800, 46, lt > trap ? eob(seg(lt, trap, trap + 0.3)) : 0);
      K.warning(240, 350, lt > dmg ? eob(seg(lt, dmg, dmg + 0.3)) * 0.9 : 0);
    } });
    cue(st, 'whoosh'); cue(st + trap, 'sizzle', { dur: 1.4 }); cue(st + dmg, 'alarm', { dur: 0.8, gain: 0.5 }); cue(st + ign, 'slam', { gain: 0.7 }); }

  // S4 question: put it on the side table?
  { const st = cut(4), tbl = Wd('طاولة', 4) - st, bed = Wd('السرير', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'phone slides to side table on طاولة', draw(lt) {
      K.room();
      K.bedTop(350, 900, 0.72); K.sideTable(820, 880, 0.95);
      const mv = eio(seg(lt, tbl, bed + 0.3));
      K.phoneDev(lerp(300, 820, mv), lerp(760, 720, mv) - Math.sin(mv * Math.PI) * 90, 0.55, { batt: 0.8, screen: 0.3 });
      K.pill('على الطاولة؟', 540, 300, 62, C.ink, C.yellow, lt > tbl ? eob(seg(lt, tbl, tbl + 0.3)) : 0);
      if (lt > bed) bigText('؟', 820, 430, 150, C.yellow, 0.1, eob(seg(lt, bed, bed + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + tbl, 'slide', { dur: 0.9 }); cue(st + bed, 'boing', { gain: 0.5 }); }

  // S5 doctor: hard ventilated surface, away from fabric
  { const st = cut(5), hard = Wd('صلب', 5) - st, fab = Wd('القماش', 5) - st, safe = Wd('أفضل', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], note: 'phone safe on table, fabric crossed on القماش', draw(lt, d, t) {
      bg();
      K.sideTable(540, 920, 1.25);
      K.phoneDev(540, 700, 0.85, { batt: 0.85, screen: 0.25, heat: 0.12 * (1 - eio(seg(lt, hard, fab))) });
      // airflow arrows
      if (lt > hard) { K.arrow(240, 560, 180, -0.5, clamp((lt - hard) * 3)); K.arrow(840, 560, 180, Math.PI + 0.5, clamp((lt - hard) * 3)); }
      K.tag('سطح صلب مهوى · VENTILATED', 540, 300, 540, 640, 46, lt > hard ? eob(seg(lt, hard, hard + 0.3)) : 0);
      if (lt > fab) { K.pill('قماش', 250, 1030, 56, C.ink, C.yellow, eob(seg(lt, fab, fab + 0.25))); K.redX(250, 1030, lerp(1.1, 0.4, eo(seg(lt, fab + 0.15, fab + 0.35))), clamp((lt - fab) * 4)); }
      K.pill('أمان أفضل', 790, 1030, 58, C.leaf, C.white, lt > safe ? eob(seg(lt, safe, safe + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + hard, 'pop'); cue(st + fab + 0.15, 'slam', { gain: 0.6 }); cue(st + safe, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S6 question: scroll before sleep?
  { const st = cut(6), scr = Wd('وأتصفح', 6) - st, slp = Wd('النوم', 6) - st, drowsy = Wd('أنعس', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'scrolling in bed, eye stays open on أنعس', draw(lt, d, t) {
      night(); K.moonCrescent2(180, 300, 0.8, C.navy);
      K.bedTop(540, 900, 0.95);
      K.man({ x: 430, y: 800, s: 0.92, eyes: lt > drowsy ? 'wide' : 'n', brow: 0.4, mouth: 'flat', look: 1, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, scr, scr + 0.5))), holding: (x, y) => K.phoneDev(x, y - 40, 0.5, { screen: eio(seg(lt, scr, scr + 0.5)), batt: 0.7 }) });
      K.eyeOpen(830, 430, 0.9, lt > drowsy ? 1 : 0.45 + 0.2 * Math.sin(t * 2));
      K.pill('قبل النوم', 540, 270, 60, C.yellow, C.ink, lt > slp ? eob(seg(lt, slp, slp + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + scr, 'pop', { gain: 0.6 }); cue(st + slp, 'pop'); cue(st + drowsy, 'boing', { gain: 0.5 }); }

  // S7 doctor: screen light delays sleep, wakes brain
  { const st = cut(7), light = Wd('الشاشة', 7) - st, delay = Wd('يؤخر', 7) - st, brain = Wd('دماغك', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.18, note: 'screen light beam, eye/brain wake on دماغك', draw(lt, d, t) {
      K.xray(t);
      K.phoneDev(300, 700, 0.95, { screen: 1, batt: 0.7 });
      ctx.save(); ctx.globalAlpha = 0.22 * eio(seg(lt, light, light + 0.5)); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.moveTo(370, 560); ctx.lineTo(760, 430); ctx.lineTo(760, 760); ctx.lineTo(370, 840); ctx.closePath(); ctx.fill(); ctx.restore();
      K.eyeOpen(770, 600, 1.05, 0.3 + 0.7 * eio(seg(lt, brain, brain + 0.5)));
      K.tag('ضوء الشاشة · SCREEN LIGHT', 540, 300, 380, 600, 46, lt > light ? eob(seg(lt, light, light + 0.3)) : 0);
      K.pill('يؤخر النوم', 770, 900, 60, C.red, C.white, lt > delay ? eob(seg(lt, delay, delay + 0.3)) : 0);
      K.pill('دماغ مستيقظ', 770, 1030, 58, C.ink, C.yellow, lt > brain ? eob(seg(lt, brain, brain + 0.3)) : 0);
      K.moonCrescent2(180, 1030, 0.7, C.navy);
    } });
    cue(st, 'whoosh'); cue(st + light, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + delay, 'pop'); cue(st + brain, 'pop'); }

  // S8 question: cheap unknown charger?
  { const st = cut(8), chg = Wd('شاحنا', 8) - st, cheap = Wd('رخيصا', 8) - st, unk = Wd('مجهولا', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'cheap charger wobbles, ? on مجهولا', draw(lt) {
      bg();
      K.charger(540, 700, 1.5, { good: false });
      ctx.save(); ctx.translate(540, 700); ctx.rotate(Math.sin(lt * 10) * 0.02 * clamp((lt - cheap) * 3)); ctx.restore();
      K.pill('شاحن رخيص', 540, 300, 62, C.ink, C.yellow, lt > cheap ? eob(seg(lt, cheap, cheap + 0.3)) : 0);
      if (lt > unk) { bigText('؟', 540, 1030, 170, C.yellow, -0.08, eob(seg(lt, unk, unk + 0.25))); K.burst(540, 1030, 2.2, clamp(1 - (lt - unk) * 1.4)); }
      K.tag('مجهول · UNKNOWN', 800, 500, 620, 660, 48, lt > unk ? eob(seg(lt, unk, unk + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + chg, 'pop'); cue(st + cheap, 'pop', { gain: 0.6 }); cue(st + unk, 'boing', { gain: 0.5 }); }

  // S9 doctor: trusted charger protects from excess voltage
  { const st = cut(9), orig = Wd('أصلي', 9) - st, prot = Wd('يحمي', 9) - st, volt = Wd('الزائد', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'trusted charger shield, voltage blocked on الزائد', draw(lt, d, t) {
      bg();
      K.charger(330, 640, 1.15, { good: true });
      K.phoneDev(760, 720, 0.9, { batt: 0.85, screen: 0.3 });
      // shield arc between charger and phone
      const sh = eio(seg(lt, prot, prot + 0.5));
      if (sh > 0) { ctx.save(); ctx.globalAlpha = 0.5 * sh; ctx.strokeStyle = C.cyan; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(560, 700, 190, -1.1, 1.1); ctx.stroke(); ctx.restore(); }
      if (lt > volt) { K.pill('جهد زائد', 760, 300, 60, C.red, C.white, eob(seg(lt, volt, volt + 0.25))); K.redX(760, 300, lerp(1.1, 0.4, eo(seg(lt, volt + 0.15, volt + 0.35))), clamp((lt - volt) * 4)); }
      K.tag('شاحن موثوق · TRUSTED', 330, 1080, 330, 760, 48, lt > orig ? eob(seg(lt, orig, orig + 0.3)) : 0);
      K.pill('بطارية محمية', 760, 1080, 58, C.leaf, C.white, lt > prot ? eob(seg(lt, prot, prot + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + orig, 'pop'); cue(st + prot, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + volt + 0.15, 'slam', { gain: 0.6 }); }

  // S10 verdict: table, not pillow
  { const st = cut(10), tbl = Wd('الطاولة', 10) - st, pil = Wd('الوسادة', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'gavel verdict: table check, pillow crossed', draw(lt) {
      K.room();
      K.gavel(540, 380, 0.85, lt < tbl ? Math.sin(lt * 8) * 0.18 : 0.05);
      K.sideTable(300, 950, 0.95); K.phoneDev(300, 800, 0.6, { batt: 0.9, screen: 0.3 });
      K.bedTop(790, 980, 0.62);
      K.pill('على الطاولة', 300, 620, 56, C.leaf, C.white, lt > tbl ? eob(seg(lt, tbl, tbl + 0.3)) : 0);
      if (lt > pil) { K.pill('تحت الوسادة', 790, 620, 56, C.ink, C.yellow, eob(seg(lt, pil, pil + 0.25))); K.redX(790, 620, lerp(1.15, 0.42, eo(seg(lt, pil + 0.15, pil + 0.35))), clamp((lt - pil) * 4)); }
    } });
    cue(st, 'whoosh'); cue(st + tbl, 'thud'); cue(st + pil + 0.15, 'slam', { gain: 0.7 }); }

  // S11 recap: ventilated charging, calm sleep
  { const st = cut(11), vent = Wd('مهوى', 11) - st, calm = Wd('هادئ', 11) - st;
    const facts = [['حرارة محبوسة خطر', 0.3], ['سطح صلب مهوى', vent], ['ضوء يؤخر النوم', vent + 0.6], ['شاحن موثوق', calm]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'calm night recap pills', draw(lt, d, t) {
      night(); K.moonCrescent2(860, 300, 0.85, C.navy);
      K.bedTop(540, 1010, 0.85); K.sideTable(830, 950, 0.7); K.phoneDev(830, 830, 0.45, { batt: 0.9, screen: 0.1 });
      K.eyeOpen(300, 420, 0.8, 0.12);
      facts.forEach(([txt, at], i) => K.pill(txt, 540, 560 + i * 118, 54, i === 0 ? C.red : C.ink, i === 0 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0));
      if (lt > calm) bigText('Z z', 300, 300, 84, C.cyan, 0.08, eob(seg(lt, calm, calm + 0.3)));
    } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 })); }

  // S12 brand end
  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('بالبايو', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end: subscribe + Med Pro app', draw(lt, d, t) {
      K.xray(t);
      K.phoneDev(540, 510, 0.75, { batt: 1, screen: 0.5, heat: 0 });
      K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      if (lt > app + 1.4) K.burst(540, 950, 2.2, clamp(1 - (lt - app - 1.4) * 1.1));
      if (lt > bio + 1.5) K.burst(540, 950, 2.0, clamp(1 - (lt - bio - 1.5) * 1.2));
      if (lt > sub) bigText('اشتركوا بالقناة', 540, 870, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
      if (lt > app) { bigText('تطبيق ميد برو', 540, 1020, 84, C.white, 0, eob(seg(lt, app, app + 0.3))); K.pill('الرابط بالبايو', 540, 1160, 60, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3))); }
    } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + bio, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
