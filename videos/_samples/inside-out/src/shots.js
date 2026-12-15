// g634 ACL — Inside Out sample. 13 shots, one per dialogue line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (voice 0) · أم سامر (voice 1, the heroine on screen).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── S0 · hook: أم سامر holding her swollen knee ─────────────────────────
  {
    const st = cut(0), swell = Wd('تورمت', 0) - st, ask = Wd('سليم', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'heroine, knee swells red on تورمت, ؟ on سليم',
      draw(lt) {
        K.room();
        const sw = eio(seg(lt, swell, swell + 0.6));
        const pulse = 0.75 + 0.25 * Math.sin(lt * 5);
        K.woman({ x: 540, y: 850, s: 1.1, handKnee: eio(seg(lt, swell - 0.2, swell + 0.5)),
          kneeGlow: sw * pulse, eyes: lt > ask ? 'wide' : 'n', brow: lt > ask ? 1 : 0.4 * sw,
          mouth: lt > ask ? 'o' : 'flat', frown: lt > swell });
        if (lt > ask) bigText('؟', 845, 430, 190, C.yellow, 0.12, eob(seg(lt, ask, ask + 0.25)));
        K.shockLines(540, 330, 190, lt > ask ? clamp((lt - ask) * 5) : 0);
      } });
    cue(st + swell, 'pop', { gain: 0.6 }); cue(st + ask, 'boing', { gain: 0.5 });
  }

  // ── S1 · x-ray knee: the ACL glows, label lands on المتصالب ────────────
  {
    const st = cut(1), acl = Wd('المتصالب', 1) - st, blood = Wd('دمويًا', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 730], zoom: 0.22, note: 'x-ray knee, ACL label on المتصالب, effusion on دمويًا',
      draw(lt, d, t) {
        K.xray(t);
        const g = eio(seg(lt, acl, acl + 0.5)) * (0.8 + 0.2 * Math.sin(lt * 6));
        K.knee(540, 730, 1.0, { xray: true, aclGlow: g, effusion: eio(seg(lt, blood, blood + 0.8)) * 0.8 });
        K.tag('المتصالب الأمامي · ACL', 540, 300, 560, 660, 58, lt > acl ? eob(seg(lt, acl, acl + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + acl, 'pop'); cue(st + blood, 'plop', { gain: 0.6 });
  }

  // ── S2 · does a bone fragment always avulse? ────────────────────────────
  {
    const st = cut(2), lift = Wd('تنقلع', 2) - st, q = Wd('عظم', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 730], note: 'bone fragment lifts off tibia on تنقلع, ؟ burst on عظم',
      draw(lt) {
        bg();
        const fr = eob(seg(lt, lift, lift + 0.55));
        K.knee(540, 730, 1.0, { frag: fr, aclGlow: 0.3 });
        if (lt > q) { bigText('؟', 540, 330, 210, C.yellow, -0.08, eob(seg(lt, q, q + 0.25))); K.burst(540, 330, 2.2, clamp(1 - (lt - q) * 1.4)); }
      } });
    cue(st, 'whoosh'); cue(st + lift, 'pop'); cue(st + q, 'boing', { gain: 0.6 });
  }

  // ── S3 · no — the tear is in the ligament body ──────────────────────────
  {
    const st = cut(3), tear = Wd('التمزق', 3) - st, body = Wd('جسم', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 730], note: 'fragment settles, ACL splits mid-substance on التمزق',
      draw(lt) {
        bg();
        const fr = 1 - eio(seg(lt, 0.15, 0.75));
        const tr = eio(seg(lt, tear, body + 0.3));
        K.knee(540, 730, 1.0, { frag: fr, tear: tr, aclGlow: 0.25 });
        K.tag('جسم الرباط', 540, 300, 545, 690, 62, lt > body ? eob(seg(lt, body, body + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.7, 'thud', { gain: 0.6 }); cue(st + tear, 'pop'); cue(st + body, 'pop', { gain: 0.7 });
  }

  // ── S4 · "I heard the bone always avulses" ──────────────────────────────
  {
    const st = cut(4), lift = Wd('ينقلع', 4) - st, always = Wd('دائمًا', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'fragment lifts again, pill دائمًا pops on دائمًا',
      draw(lt) {
        bg();
        K.knee(540, 780, 0.92, { frag: eob(seg(lt, lift, lift + 0.55)), aclGlow: 0.3 });
        K.pill('دائمًا', 540, 320, 84, C.ink, C.yellow, lt > always ? eob(seg(lt, always, always + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + lift, 'pop', { gain: 0.7 }); cue(st + always, 'pop');
  }

  // ── S5 · «دائمًا» is wrong — X slams, ACL morphs intact → torn ─────────
  {
    const st = cut(5), slam = Wd('خاطئة', 5) - st - 0.05, morph = Wd('الانقلاع', 5) - st, rare = Wd('شائع', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'red X slams on دائمًا at خاطئة; ACL morphs to torn',
      draw(lt) {
        bg();
        const shake = lt > slam ? Math.sin(lt * 90) * 14 * Math.max(0, 1 - (lt - slam) * 4) : 0;
        ctx.save(); ctx.translate(shake, 0);
        K.pill('دائمًا', 540, 320, 84, C.ink, C.yellow, eob(seg(lt, 0, 0.3)));
        if (lt > slam) { const p = seg(lt, slam, slam + 0.2); K.redX(540, 320, lerp(1.15, 0.62, eo(p)), clamp(p * 3)); }
        K.knee(540, 820, 0.82, { tear: eio(seg(lt, morph, rare + 0.4)), aclGlow: 0.3 });
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + slam + 0.08, 'slam'); cue(st + morph, 'slide', { dur: rare - morph + 0.3, gain: 0.6 });
  }

  // ── S6 · urgency: stopwatch, worried heroine ────────────────────────────
  {
    const st = cut(6), now = Wd('فورًا', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'stopwatch spins, heroine worried, فورًا pill slams',
      draw(lt) {
        K.room();
        const urg = eio(seg(lt, 0.2, now));
        K.stopwatch(300, 620, 0.82, lt * (4 + 9 * urg));
        K.woman({ x: 770, y: 880, s: 1.02, handKnee: 1, kneeGlow: 0.65 + 0.3 * Math.sin(lt * 6),
          eyes: 'wide', brow: 1, mouth: 'o', look: -1 });
        if (lt > now) { K.pill('فورًا!', 300, 1010, 76, C.red, C.white, eob(seg(lt, now, now + 0.25))); K.burst(300, 620, 2.4, clamp(1 - (lt - now) * 1.6)); }
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 4; i++) cue(st + 0.5 + i * 0.7, 'tock', { gain: 0.7 }); cue(st + now, 'slam', { gain: 0.7 });
  }

  // ── S7 · see the doctor before the effusion absorbs ─────────────────────
  {
    const st = cut(7), see = Wd('راجع', 7) - st, lig = Wd('الرباط', 7) - st, absorb = Wd('امتصاص', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'clinic cross on راجع, effusion fades on امتصاص',
      draw(lt) {
        bg();
        K.clinicCross(540, 330, 1.05, lt > see ? eob(seg(lt, see, see + 0.35)) : 0);
        const eff = 1 - eio(seg(lt, absorb, absorb + 1.4)) * 0.85;
        K.knee(540, 800, 0.88, { tear: 0.55, effusion: eff, aclGlow: 0.3 });
        K.pill('قيّم الرباط', 540, 540, 58, C.ink, C.white, lt > lig ? eob(seg(lt, lig, lig + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + see, 'pop'); cue(st + lig, 'pop', { gain: 0.7 }); cue(st + absorb, 'sparkle', { dur: 1.2, gain: 0.6 });
  }

  // ── S8 · drawer test: tibia slides forward ──────────────────────────────
  {
    const st = cut(8), dr = Wd('الجارور', 8) - st, stab = Wd('ثبات', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 730], note: 'tibia slides forward on الجارور, عدم ثبات pill on ثبات',
      draw(lt) {
        bg();
        const slide = lt < dr ? 0 : (lt < stab ? eio(seg(lt, dr, dr + 0.7)) : 0.85 + 0.15 * Math.sin((lt - stab) * 5));
        K.knee(560, 730, 1.0, { tear: 0.7, drawer: slide, aclGlow: 0.3 });
        if (lt > dr) K.arrow(310, 800, 230, Math.PI, clamp((lt - dr) * 4));
        K.pill('عدم ثبات', 540, 300, 66, C.red, C.white, lt > stab ? eob(seg(lt, stab, stab + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + dr, 'slide', { dur: 0.8 }); cue(st + stab, 'pop');
  }

  // ── S9 · meniscus + collateral injuries may accompany ───────────────────
  {
    const st = cut(9), men = Wd('هلالية', 9) - st, col = Wd('جانبية', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'meniscus highlights on هلالية, collateral band on جانبية',
      draw(lt) {
        bg();
        const mh = eio(seg(lt, men, men + 0.5)), ch = eio(seg(lt, col, col + 0.5));
        K.knee(520, 760, 0.95, { tear: 0.7, meniscusHi: mh, collHi: ch, aclGlow: 0.25 });
        K.tag('الغضروف الهلالي', 330, 330, 600, 700, 54, lt > men ? eob(seg(lt, men, men + 0.3)) : 0);
        K.tag('الأربطة الجانبية', 760, 330, 730, 700, 54, lt > col ? eob(seg(lt, col, col + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + men, 'sparkle', { dur: 0.8, gain: 0.7 }); cue(st + men, 'pop'); cue(st + col, 'sparkle', { dur: 0.8, gain: 0.7 }); cue(st + col, 'pop');
  }

  // ── S10 · the ligament itself tears first — heroine relieved ────────────
  {
    const st = cut(10), tear = Wd('يتمزق', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'final torn ACL, heroine relieved, pill on يتمزق',
      draw(lt) {
        K.room();
        K.knee(340, 730, 0.82, { tear: 0.4 + 0.6 * eio(seg(lt, tear, tear + 0.6)), aclGlow: 0.4 });
        K.woman({ x: 800, y: 900, s: 1.0, handKnee: 0.4, kneeGlow: 0.25,
          eyes: lt > tear ? 'n' : 'wide', brow: lt > tear ? 0 : 0.7, mouth: lt > tear ? 'smile' : 'flat' });
        K.pill('الرباط يتمزق أولًا', 540, 300, 62, C.ink, C.yellow, lt > tear ? eob(seg(lt, tear, tear + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + tear, 'pop'); cue(st + tear + 0.3, 'sparkle', { dur: 0.9, gain: 0.5 });
  }

  // ── S11 · four fact pills build ──────────────────────────────────────────
  {
    const st = cut(11);
    const facts = [
      ['انصباب دموي', Wd('انصباب', 11) - st], ['بعد رضح', Wd('رضح', 11) - st],
      ['ركبة متورّمة', Wd('ركبة', 11) - st], ['قيّم الرباط', Wd('تقييم', 11) - st],
    ];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'four fact pills build on their words',
      draw(lt) {
        bg();
        K.knee(540, 430, 0.55, { tear: 0.8, effusion: 0.5, aclGlow: 0.3 });
        facts.forEach(([txt, at], i) => {
          const last = i === 3;
          K.pill(txt, 540, 700 + i * 150, last ? 70 : 64, last ? C.red : C.ink, last ? C.white : C.yellow,
            lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // ── S12 · brand end card ─────────────────────────────────────────────────
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.knee(540, 470, 0.6, { xray: true, tear: 0.85, aclGlow: 0.6 });
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) {
          bigText('تطبيق ميد برو', 540, 1000, 96, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55)));
        }
        K.pill('Med Pro', 540, 230, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
