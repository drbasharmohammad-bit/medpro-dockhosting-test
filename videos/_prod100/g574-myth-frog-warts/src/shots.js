// g574-myth-frog-warts — Inside Out. 13 shots, one per line; reveals land on Wd() word times.
// Cast: دكتور ميدبرو (male, explanation lines) · زقزوق (female voice, questioner).
// Subject: frog skin glands vs HPV warts — virus enters through micro-cuts.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText, ell, rr } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pond = () => { ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 1000); ctx.fillStyle = '#9FD8C9'; ctx.fillRect(-300, 700, W + 600, H - 400); ell(220, 280, 90, 32, C.white); ell(860, 220, 110, 36, C.white); };

  // ── S0 · hook: frog hops in, زقزوق hides his hands ─────────────────────
  {
    const st = cut(0), hop = Wd('يقفز', 0) - st, hide = Wd('فيخفي', 0) - st, warts = Wd('الثآليل', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 760], note: 'frog hops on يقفز, hero hides hands',
      draw(lt) {
        pond();
        const h = lt > hop ? Math.abs(Math.sin((lt - hop) * 5)) * clamp(1 - (lt - hop) * 0.35) : 0;
        K.frog(330, 880, 1.15, { hop: h, blink: Math.sin(lt * 2.2) > 0.92 });
        const hid = eio(seg(lt, hide, hide + 0.4));
        K.man({ x: 790, y: 860, s: 1.02, arm: K.armPose(K.ARM.point, K.ARM.hip, hid), armL: K.ARM.hip, eyes: lt > hide ? 'wide' : 'n', brow: lt > hide ? 1 : 0.3, mouth: lt > hide ? 'o' : 'smile', frown: lt > hide, look: -1 });
        if (lt > hide) K.shockLines(790, 470, 190, clamp((lt - hide) * 3));
        K.pill('الثآليل · Warts', 540, 290, 58, C.ink, C.yellow, lt > warts ? eob(seg(lt, warts, warts + 0.3)) : 0);
        if (lt > warts) bigText('؟', 790, 330, 170, C.yellow, 0.1, eob(seg(lt, warts, warts + 0.25)));
      } });
    cue(st + hop, 'boing', { gain: 0.6 }); cue(st + hide, 'pop'); cue(st + warts, 'pop');
  }

  // ── S1 · doctor: warts come from a human virus, not frogs ──────────────
  {
    const st = cut(1), doc = Wd('ميدبرو', 1) - st, virus = Wd('فيروس', 1) - st, frogs = Wd('الضفادع', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.14, note: 'HPV hero right, frog crossed on الضفادع',
      draw(lt) {
        bg();
        K.frog(300, 780, 0.95, { hop: 0, blink: Math.sin(lt * 2) > 0.92 });
        K.hpv(790, 700, 1.7 * eob(seg(lt, virus, virus + 0.35)), lt * 0.7);
        K.pill('دكتور ميدبرو', 540, 225, 56, C.yellow, C.ink, lt > doc ? eob(seg(lt, doc, doc + 0.3)) : 0);
        K.tag('فيروس بشري · Human virus', 790, 330, 790, 560, 52, lt > virus ? eob(seg(lt, virus, virus + 0.3)) : 0);
        K.pill('من الضفادع؟', 300, 330, 56, C.ink, C.yellow, eob(seg(lt, 0.2, 0.5)));
        if (lt > frogs) { const p = seg(lt, frogs, frogs + 0.2); K.redX(300, 330, lerp(0.7, 0.34, eo(p)), clamp(p * 3)); K.checkMark(790, 1020, 0.9, eob(seg(lt, frogs, frogs + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + doc, 'pop', { gain: 0.7 }); cue(st + virus, 'pop'); cue(st + frogs + 0.08, 'slam', { gain: 0.7 });
  }

  // ── S2 · زقزوق: but frog skin is full of bumps! ────────────────────────
  {
    const st = cut(2), bumps = Wd('بنتوءات', 2) - st, warts = Wd('الثآليل', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 740], zoom: 0.16, note: 'frog bumps glow on نتوءات, ؟ on الثآليل',
      draw(lt) {
        pond();
        K.frog(540, 760, 1.5, { hop: 0, blink: Math.sin(lt * 2.2) > 0.92 });
        if (lt > bumps) for (const [bx, by] of [[360, 660], [470, 620], [580, 610], [680, 650], [410, 730], [640, 720]]) { ctx.save(); ctx.globalAlpha = clamp((lt - bumps) * 2) * (0.5 + 0.3 * Math.sin(lt * 6)); ctx.beginPath(); ctx.arc(bx, by, 30, 0, Math.PI * 2); ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
        K.man({ x: 880, y: 980, s: 0.72, arm: K.ARM.point, finger: Math.sin(lt * 9) * 0.3, eyes: 'wide', brow: 1, mouth: 'o', look: -1 });
        if (lt > warts) bigText('؟', 540, 320, 190, C.yellow, -0.08, eob(seg(lt, warts, warts + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + bumps, 'pop'); cue(st + warts, 'boing', { gain: 0.55 });
  }

  // ── S3 · doctor: bumps are natural skin glands ─────────────────────────
  {
    const st = cut(3), glands = Wd('غدد', 3) - st, natural = Wd('طبيعية', 3) - st, virus = Wd('بفيروسك', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], note: 'glands labelled, virus crossed out',
      draw(lt) {
        bg();
        K.frog(430, 760, 1.35, { hop: 0, blink: Math.sin(lt * 2) > 0.92 });
        K.tag('غدد جلدية · Skin glands', 430, 300, 470, 600, 54, lt > glands ? eob(seg(lt, glands, glands + 0.3)) : 0);
        if (lt > natural) K.checkMark(430, 1060, 0.95, eob(seg(lt, natural, natural + 0.3)));
        K.hpv(830, 700, 1.05, lt * 0.6);
        if (lt > virus) { const p = seg(lt, virus, virus + 0.2); K.redX(830, 700, lerp(0.8, 0.38, eo(p)), clamp(p * 3)); K.pill('لا علاقة · No link', 830, 330, 52, C.ink, C.white, eob(seg(lt, virus, virus + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + glands, 'pop'); cue(st + natural, 'pop'); cue(st + virus + 0.08, 'slam', { gain: 0.65 });
  }

  // ── S4 · زقزوق: so where do my warts come from? ────────────────────────
  {
    const st = cut(4), come = Wd('تأتي', 4) - st, mine = Wd('ثآليلي', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'wart hand appears on ثآليلي',
      draw(lt) {
        K.room();
        K.man({ x: 360, y: 850, s: 1.02, arm: K.ARM.wave, armL: K.ARM.down, eyes: lt > mine ? 'wide' : 'n', brow: lt > mine ? 1 : 0.5, mouth: lt > mine ? 'o' : 'flat', look: 1 });
        if (lt > mine) K.handWart(770, 720, 1.0, { wart: eob(seg(lt, mine, mine + 0.4)), glow: 0.6 + 0.3 * Math.sin(lt * 5) });
        if (lt > come) bigText('؟', 360, 340, 190, C.yellow, -0.1, eob(seg(lt, come, come + 0.25)));
        K.tag('ثؤلول · Wart', 770, 330, 730, 520, 54, lt > mine ? eob(seg(lt, mine, mine + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + come, 'boing', { gain: 0.5 }); cue(st + mine, 'pop');
  }

  // ── S5 · doctor: HPV enters through a micro-cut ────────────────────────
  {
    const st = cut(5), hpvw = Wd('الحليمي', 5) - st, enter = Wd('يدخل', 5) - st, cutw = Wd('جرح', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], zoom: 0.16, note: 'virus dives into micro-cut on يدخل',
      draw(lt) {
        bg();
        K.skinCut(540, 800, 1.02, { enter: eio(seg(lt, enter, enter + 1.2)), t: lt });
        K.tag('فيروس الورم الحليمي · HPV', 540, 280, 540, 480, 52, lt > hpvw ? eob(seg(lt, hpvw, hpvw + 0.3)) : 0);
        K.tag('جرح صغير · Micro-cut', 250, 1080, 520, 640, 52, lt > cutw ? eob(seg(lt, cutw, cutw + 0.3)) : 0);
        if (lt > enter) K.arrow(540, 420, 170, Math.PI / 2, clamp((lt - enter) * 3));
      } });
    cue(st, 'whoosh'); cue(st + hpvw, 'pop'); cue(st + enter, 'slide', { dur: 0.9, gain: 0.6 }); cue(st + cutw, 'pop');
  }

  // ── S6 · زقزوق: touch my friend's wart, no fear? ───────────────────────
  {
    const st = cut(6), touch = Wd('ألمس', 6) - st, fear = Wd('خوف', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 760], note: 'hand reaches toward wart, ؟ on خوف',
      draw(lt) {
        K.room();
        K.handWart(730, 700, 1.05, { wart: 1, glow: 0.5 + 0.3 * Math.sin(lt * 5) });
        const reach = eio(seg(lt, touch, touch + 0.9));
        K.flatHand(lerp(220, 480, reach), lerp(880, 700, reach), 1.05, 0.6);
        K.man({ x: 250, y: 1010, s: 0.7, arm: K.ARM.point, eyes: lt > fear ? 'wide' : 'n', brow: lt > fear ? 1 : 0.4, mouth: lt > fear ? 'o' : 'smile', look: 1 });
        if (lt > fear) { bigText('؟', 540, 320, 180, C.yellow, 0.08, eob(seg(lt, fear, fear + 0.25))); K.warning(730, 330, 0.8 * eob(seg(lt, fear, fear + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + touch, 'slide', { dur: 0.8, gain: 0.5 }); cue(st + fear, 'boing', { gain: 0.5 });
  }

  // ── S7 · doctor: avoid sharing, wash hands well ────────────────────────
  {
    const st = cut(7), share = Wd('المشاركة', 7) - st, wash = Wd('واغسل', 7) - st, hands = Wd('يديك', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], note: 'sharing crossed, hands washed on اغسل',
      draw(lt) {
        bg();
        K.flatHand(300, 520, 0.95, 0.5); K.flatHand(480, 560, 0.95, -0.5);
        if (lt > share) { const p = seg(lt, share, share + 0.2); K.redX(390, 540, lerp(0.7, 0.34, eo(p)), clamp(p * 3)); }
        K.pill('لا مشاركة · No sharing', 390, 300, 52, C.ink, C.white, lt > share ? eob(seg(lt, share, share + 0.3)) : 0);
        if (lt > wash) K.washHands(760, 760, 1.0, lt);
        K.pill('اغسل يديك · Wash hands', 760, 1080, 54, C.ink, C.cyan, lt > hands ? eob(seg(lt, hands, hands + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + share + 0.08, 'slam', { gain: 0.6 }); cue(st + wash, 'bubbles', { dur: 1.2, gain: 0.5 }); cue(st + hands, 'pop');
  }

  // ── S8 · زقزوق: cut the wart myself at home? ───────────────────────────
  {
    const st = cut(8), cutw = Wd('أقطع', 8) - st, home = Wd('البيت', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'blade hovers over wart, danger ؟',
      draw(lt) {
        K.room();
        K.handWart(540, 740, 1.15, { wart: 1, glow: 0.7 });
        const hov = eio(seg(lt, cutw, cutw + 0.6));
        ctx.save(); ctx.translate(lerp(880, 620, hov), lerp(420, 500, hov) + Math.sin(lt * 6) * 6); ctx.rotate(0.7);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, -22); ctx.lineTo(168, 6); ctx.lineTo(20, 30); ctx.closePath(); ctx.fillStyle = '#C9D2DC'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        rr(-120, -16, 124, 40, 18); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
        K.man({ x: 250, y: 960, s: 0.72, arm: K.ARM.point, eyes: lt > home ? 'wide' : 'n', brow: lt > home ? 1 : 0.5, mouth: lt > home ? 'o' : 'flat', look: 1 });
        if (lt > home) { bigText('؟', 540, 300, 180, C.yellow, -0.08, eob(seg(lt, home, home + 0.25))); K.warning(830, 330, 0.85 * eob(seg(lt, home, home + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + cutw, 'zip', { gain: 0.6 }); cue(st + home, 'alarm', { dur: 0.7, gain: 0.45 });
  }

  // ── S9 · doctor: bleeding + infection risk; doctor treats safely ───────
  {
    const st = cut(9), bleed = Wd('نزف', 9) - st, infect = Wd('وعدوى', 9) - st, safe = Wd('بأمان', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], note: 'blood drops, virus spread, clinic safe',
      draw(lt) {
        bg();
        K.handWart(400, 720, 1.0, { wart: 1, glow: 0.8 });
        if (lt > bleed) for (let i = 0; i < 4; i++) { const ph = (lt * 1.6 + i * 0.24) % 1; K.drop(340 + i * 44, 560 + ph * 150, 0.85, C.red); }
        K.pill('نزف · Bleeding', 400, 300, 54, C.red, C.white, lt > bleed ? eob(seg(lt, bleed, bleed + 0.3)) : 0);
        if (lt > infect) { K.hpv(760, 560, 0.85, lt); K.hpv(860, 680, 0.6, -lt); K.hpv(690, 700, 0.55, lt * 1.4); K.pill('عدوى · Infection', 790, 330, 54, C.red, C.white, eob(seg(lt, infect, infect + 0.3))); }
        if (lt > safe) { K.clinicCross(790, 950, 0.85, eob(seg(lt, safe, safe + 0.3))); K.checkMark(400, 1020, 0.9, eob(seg(lt, safe, safe + 0.3))); K.pill('الطبيب بأمان · Doctor treats', 540, 1140, 52, C.ink, C.yellow, eob(seg(lt, safe, safe + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + bleed, 'alarm', { dur: 0.8, gain: 0.5 }); cue(st + infect, 'pop'); cue(st + safe, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  // ── S10 · زقزوق conclusion: frog innocent, virus guilty ────────────────
  {
    const st = cut(10), innocent = Wd('بريء', 10) - st, culprit = Wd('المتهم', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 760], note: 'frog cleared, virus behind bars',
      draw(lt) {
        pond();
        K.frog(320, 820, 1.05, { hop: lt > innocent ? Math.abs(Math.sin(lt * 5)) * 0.4 : 0, blink: Math.sin(lt * 2.2) > 0.92 });
        if (lt > innocent) { K.checkMark(320, 480, 1.0, eob(seg(lt, innocent, innocent + 0.3))); K.pill('بريء · Innocent', 320, 300, 56, C.ink, C.yellow, eob(seg(lt, innocent, innocent + 0.3))); }
        K.hpv(790, 740, 1.25, lt * 0.5);
        if (lt > culprit) {
          ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(660 + i * 86, 540); ctx.lineTo(660 + i * 86, 940); ctx.stroke(); }
          ctx.restore();
          K.pill('المتهم · Culprit', 790, 330, 56, C.red, C.white, eob(seg(lt, culprit, culprit + 0.3)));
        }
      } });
    cue(st, 'whoosh'); cue(st + innocent, 'pop'); cue(st + culprit, 'slam', { gain: 0.6 });
  }

  // ── S11 · doctor summary pills ─────────────────────────────────────────
  {
    const st = cut(11);
    const facts = [['براءة ضفدع · Frog innocent', Wd('ضفدع', 11) - st], ['إدانة فيروس · Virus guilty', Wd('فيروس', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'verdict pills build on their words',
      draw(lt) {
        bg();
        K.frog(380, 480, 0.85, { hop: 0, blink: Math.sin(lt * 2) > 0.92 });
        K.hpv(720, 460, 0.95, lt * 0.6);
        K.tag('الثآليل · Warts', 540, 215, 540, 360, 52, eob(seg(lt, 0.15, 0.45)));
        facts.forEach(([txt, at], i) => {
          const last = i === 1;
          K.pill(txt, 540, 760 + i * 160, last ? 62 : 56, last ? C.red : C.ink, last ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
        if (lt > facts[0][1]) K.checkMark(380, 660, 0.8, eob(seg(lt, facts[0][1], facts[0][1] + 0.3)));
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // ── S12 · brand end card ───────────────────────────────────────────────
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, follow = Wd('وتابع', 12) - st, cases = Wd('حالات', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('البايو', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.frog(540, 520, 1.05, { hop: Math.abs(Math.sin(lt * 3)) * 0.25, blink: Math.sin(lt * 2.2) > 0.92 });
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 830, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > follow) K.pill('قناة ميد برو', 540, 945, 62, C.white, C.ink, eob(seg(lt, follow, follow + 0.3)));
        if (lt > cases) { K.pill('حالات أغرب', 540, 1045, 56, C.cyan, C.ink, eob(seg(lt, cases, cases + 0.3))); K.burst(540, 520, 2.4, clamp(1 - (lt - cases) * 1.2)); }
        if (lt > app) bigText('تطبيق ميد برو', 540, 1145, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
        if (lt > bio) K.pill('الرابط بالبايو', 540, 1255, 58, C.yellow, C.ink, eob(seg(lt, bio, bio + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + follow, 'pop', { gain: 0.7 }); cue(st + cases, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + app, 'pop'); cue(st + bio, 'pop', { gain: 0.8 });
  }

  return { shots: S, cues: CUES };
}
