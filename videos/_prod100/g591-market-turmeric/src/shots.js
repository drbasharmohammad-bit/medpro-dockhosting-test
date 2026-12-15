// g591-market-turmeric — Inside Out. 13 shots, reveals on Wd() word times.
// Cast: دكتور ميدبرو (M) · زقزوق heroine (F). X-ray subject: turmeric / curcumin / joint.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: market sack of golden turmeric, heroine amazed
  {
    const st = cut(0), gold = Wd('ذهبي', 0) - st, market = Wd('بسوق', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 780], note: 'spice sack glows on ذهبي, heroine reacts, market tag',
      draw(lt) {
        K.room();
        const g = eio(seg(lt, gold, gold + 0.6)) * (0.8 + 0.2 * Math.sin(lt * 5));
        K.spiceSack(390, 760, 1.15, g);
        K.woman({ x: 800, y: 900, s: 1.0, eyes: lt > gold ? 'wide' : 'n', brow: lt > gold ? 1 : 0.2, mouth: lt > gold ? 'o' : 'smile', look: -1 });
        if (lt > gold) K.burst(390, 600, 2.2, clamp(1 - (lt - gold) * 1.2));
        K.pill('سوق الخضرة', 390, 300, 58, C.ink, C.yellow, lt > market ? eob(seg(lt, market, market + 0.3)) : 0);
      } });
    cue(st + gold, 'sparkle', { dur: 0.9 }); cue(st + market, 'pop');
  }

  // S1 doctor + x-ray curcumin molecule
  {
    const st = cut(1), cur = Wd('الكركمين', 1) - st, anti = Wd('المضاد', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray curcumin molecule, AR+EN label on الكركمين',
      draw(lt, d, t) {
        K.xray(t);
        K.molecule(540, 720, 1.5 + 0.08 * Math.sin(lt * 3), lt * 0.25);
        K.tag('الكركمين · Curcumin', 540, 300, 540, 640, 56, lt > cur ? eob(seg(lt, cur, cur + 0.3)) : 0);
        K.pill('مضاد أكسدة', 540, 1060, 58, C.ink, C.yellow, lt > anti ? eob(seg(lt, anti, anti + 0.3)) : 0);
        K.doctor({ x: 855, y: 1050, s: 0.62, mouth: 'smile', brow: 0.3 });
      } });
    cue(st, 'whoosh'); cue(st + cur, 'pop'); cue(st + anti, 'sparkle', { dur: 0.8 });
  }

  // S2 زقزوق claim: spoon heals joints
  {
    const st = cut(2), spoon = Wd('ملعقة', 2) - st, heal = Wd('تشفي', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 780], note: 'heroine holds spoon, joint glows hopeful on تشفي, ؟ burst',
      draw(lt) {
        K.room();
        K.woman({ x: 380, y: 880, s: 1.05, arm: K.armPose(K.ARM.down, K.ARM.mouth, eio(seg(lt, spoon, spoon + 0.5))), eyes: 'wide', brow: 0.8, mouth: 'o' });
        K.powderBowl(760, 640, 0.9);
        K.joint(760, 950, 0.62, lt > heal ? 0.7 + 0.3 * Math.sin(lt * 6) : 0.15);
        if (lt > heal) { bigText('؟', 760, 330, 180, C.yellow, 0.1, eob(seg(lt, heal, heal + 0.25))); K.burst(760, 330, 2, clamp(1 - (lt - heal) * 1.4)); }
      } });
    cue(st, 'whoosh'); cue(st + spoon, 'pop'); cue(st + heal, 'boing', { gain: 0.6 });
  }

  // S3 doctor: promising, not confirmed — X over "علاج مؤكد"
  {
    const st = cut(3), prom = Wd('واعدة', 3) - st, conf = Wd('مؤكدا', 3) - st, spice = Wd('بهار', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 760], note: 'pill علاج مؤكد crossed on مؤكدا; spice sack returns',
      draw(lt) {
        bg();
        K.doctor({ x: 300, y: 900, s: 0.95, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, prom, prom + 0.4))), finger: lt > prom ? -0.2 + Math.sin(lt * 11) * 0.2 : null, mouth: 'flat', brow: 0.4 });
        K.pill('علاج مؤكد', 720, 420, 66, C.ink, C.white, lt > prom ? eob(seg(lt, prom, prom + 0.3)) : 0);
        if (lt > conf) { const p = seg(lt, conf, conf + 0.2); K.redX(720, 420, lerp(0.85, 0.42, eo(p)), clamp(p * 3)); }
        K.spiceSack(720, 830, 0.85, lt > spice ? 0.7 : 0);
        K.pill('بهار غذائي', 720, 1110, 56, C.ink, C.yellow, lt > spice ? eob(seg(lt, spice, spice + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + prom, 'pop'); cue(st + conf + 0.05, 'slam'); cue(st + spice, 'pop');
  }

  // S4 mix with pepper + fat?
  {
    const st = cut(4), pep = Wd('بفلفل', 4) - st, abs = Wd('لامتصاص', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 760], note: 'pepper + oil join the bowl on their words',
      draw(lt) {
        K.room();
        K.powderBowl(540, 610, 1.3);
        K.pepper(lerp(150, 320, eio(seg(lt, pep, pep + 0.6))), 430, 1.0);
        K.oilDrop(lerp(930, 760, eio(seg(lt, pep + 0.5, pep + 1.1))), 420, 1.0);
        K.woman({ x: 540, y: 1140, s: 0.72, eyes: 'wide', brow: 0.9, mouth: 'o' });
        if (lt > abs) bigText('؟', 540, 320, 170, C.yellow, -0.08, eob(seg(lt, abs, abs + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + pep, 'pop'); cue(st + pep + 0.5, 'plop'); cue(st + abs, 'boing', { gain: 0.5 });
  }

  // S5 piperine + fat raise absorption (x-ray gut)
  {
    const st = cut(5), pip = Wd('البايبيرين', 5) - st, raise = Wd('يرفعان', 5) - st, fact = Wd('فعلا', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray gut: curcumin dots stream faster after يرفعان',
      draw(lt, d, t) {
        K.xray(t);
        K.gutTube(720, t, 260);
        const speed = lt > raise ? 2.6 : 1.0;
        for (let i = 0; i < 7; i++) {
          const u = (lt * 0.14 * speed + i / 7) % 1;
          K.molecule(lerp(-60, 1140, u), 720 + Math.sin(u * 9 + t) * 26, 0.34, lt * 2 + i);
        }
        K.tag('البايبيرين · Piperine', 330, 330, 330, 620, 50, lt > pip ? eob(seg(lt, pip, pip + 0.3)) : 0);
        K.tag('دهن · Fat', 770, 330, 770, 620, 50, lt > pip + 0.4 ? eob(seg(lt, pip + 0.4, pip + 0.7)) : 0);
        K.pill('امتصاص أعلى ✓', 540, 1060, 60, C.leaf, C.white, lt > fact ? eob(seg(lt, fact, fact + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + pip, 'pop'); cue(st + raise, 'slide', { dur: 1.2 }); cue(st + fact, 'sparkle', { dur: 0.8 });
  }

  // S6 blood thinner worry
  {
    const st = cut(6), thin = Wd('مميع', 6) - st, watch = Wd('أنتبه', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 780], note: 'med bottle + warning on أنتبه',
      draw(lt) {
        K.room();
        K.medBottle(360, 720, 1.05);
        K.woman({ x: 760, y: 900, s: 1.0, eyes: 'wide', brow: 1, mouth: 'o', look: -1 });
        K.tag('مميع دم · Blood thinner', 360, 300, 360, 520, 50, lt > thin ? eob(seg(lt, thin, thin + 0.3)) : 0);
        if (lt > watch) { K.warning(760, 420, eob(seg(lt, watch, watch + 0.3))); K.shockLines(760, 520, 190, clamp((lt - watch) * 5)); }
      } });
    cue(st, 'whoosh'); cue(st + thin, 'pop'); cue(st + watch, 'alarm', { dur: 0.9, gain: 0.6 });
  }

  // S7 big supplement doses interact — ask doctor
  {
    const st = cut(7), dose = Wd('جرعات', 7) - st, inter = Wd('تتفاعل', 7) - st, ask = Wd('اسأل', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 760], note: 'capsules pile on جرعات, red ring on تتفاعل, clinic cross on اسأل',
      draw(lt) {
        bg();
        K.doctor({ x: 290, y: 920, s: 0.92, mouth: 'flat', brow: 0.6 });
        for (let i = 0; i < 5; i++) {
          const p = eob(seg(lt, dose + i * 0.18, dose + i * 0.18 + 0.3));
          if (p > 0) {
            ctx.save(); ctx.translate(640 + (i % 3) * 120 - 60, 640 + Math.floor(i / 3) * 110); ctx.rotate(i * 0.7); ctx.scale(p, p);
            ctx.beginPath(); ctx.roundRect(-52, -26, 104, 52, 26); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
            ctx.beginPath(); ctx.roundRect(-52, -26, 52, 52, [26, 0, 0, 26]); ctx.fillStyle = C.pink; ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        }
        if (lt > inter) { ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(lt * 6); ctx.beginPath(); ctx.ellipse(700, 690, 260, 170, 0, 0, Math.PI * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.stroke(); ctx.restore(); }
        K.clinicCross(700, 330, 0.95, lt > ask ? eob(seg(lt, ask, ask + 0.35)) : 0);
        K.pill('اسأل طبيبك', 700, 1020, 60, C.red, C.white, lt > ask ? eob(seg(lt, ask, ask + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + dose, 'pop'); cue(st + inter, 'alarm', { dur: 0.8, gain: 0.5 }); cue(st + ask, 'pop');
  }

  // S8 stains hands + teeth
  {
    const st = cut(8), stain = Wd('يصبغ', 8) - st, teethW = Wd('وأسناني', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 760], note: 'yellow hands on يصبغ, stained teeth on وأسناني',
      draw(lt) {
        K.room();
        const stn = eio(seg(lt, stain, stain + 0.8));
        K.woman({ x: 380, y: 880, s: 1.05, arm: K.armPose(K.ARM.down, K.ARM.wave, eio(seg(lt, stain, stain + 0.5))), eyes: 'wide', mouth: 'o', brow: 0.8 });
        ctx.save(); ctx.globalAlpha = 0.75 * stn; ctx.fillStyle = '#E8A812';
        ctx.beginPath(); ctx.arc(380 + 300 * 1.05, 880 - 330 * 1.05, 52, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        K.teeth(750, 560, 0.95, eio(seg(lt, teethW, teethW + 0.7)));
        K.pill('صبغة ذهبية', 750, 840, 56, C.ink, C.yellow, lt > teethW ? eob(seg(lt, teethW, teethW + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + stain, 'plop'); cue(st + teethW, 'pop');
  }

  // S9 wash + brush, stain fades
  {
    const st = cut(9), wash = Wd('اغسل', 9) - st, brush = Wd('وفرش', 9) - st, fade = Wd('تدريجيا', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'teeth whiten progressively; sparkles on تدريجيا',
      draw(lt) {
        bg();
        K.doctor({ x: 300, y: 920, s: 0.92, mouth: 'smile' });
        const clean = eio(seg(lt, fade - 0.8, fade + 0.9));
        K.teeth(710, 620, 1.05, 1 - clean);
        K.pill('اغسل يديك', 710, 360, 56, C.ink, C.white, lt > wash ? eob(seg(lt, wash, wash + 0.3)) : 0);
        K.pill('فرّش أسنانك', 710, 900, 56, C.ink, C.white, lt > brush ? eob(seg(lt, brush, brush + 0.3)) : 0);
        if (lt > fade) K.burst(710, 620, 2.4, clamp(1 - (lt - fade) * 1.1));
      } });
    cue(st, 'whoosh'); cue(st + wash, 'pop'); cue(st + brush, 'pop'); cue(st + fade, 'sparkle', { dur: 1.0 });
  }

  // S10 gold in the plate, moderation — no magic
  {
    const st = cut(10), plate = Wd('الصحن', 10) - st, magic = Wd('سحري', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 780], note: 'plate of gold food; magic wand crossed on سحري',
      draw(lt) {
        K.room();
        K.powderBowl(540, 590, 1.5);
        K.woman({ x: 540, y: 1120, s: 0.74, mouth: 'smile', eyes: 'n' });
        K.pill('باعتدال', 540, 340, 62, C.leaf, C.white, lt > plate ? eob(seg(lt, plate, plate + 0.3)) : 0);
        K.pill('دواء سحري', 540, 480, 56, C.ink, C.white, lt > magic - 0.5 ? eob(seg(lt, magic - 0.5, magic - 0.2)) : 0);
        if (lt > magic) { const p = seg(lt, magic, magic + 0.2); K.redX(540, 480, lerp(0.7, 0.34, eo(p)), clamp(p * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + plate, 'pop'); cue(st + magic + 0.05, 'slam');
  }

  // S11 خلاصة pills build
  {
    const st = cut(11);
    const facts = [['كركم ذهبي', Wd('كركم', 11) - st], ['نكهة غنية', Wd('نكهة', 11) - st], ['فائدة معتدلة', Wd('معتدلة', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'three fact pills build under the sack',
      draw(lt) {
        bg();
        K.spiceSack(540, 470, 1.05, 0.6 + 0.3 * Math.sin(lt * 4));
        facts.forEach(([txt, at], i) => {
          K.pill(txt, 540, 730 + i * 150, i === 2 ? 66 : 60, i === 2 ? C.leaf : C.ink, i === 2 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // S12 brand end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card: subscribe + Med Pro app',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.molecule(540, 500, 1.1, lt * 0.3);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) {
          bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55)));
        }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
