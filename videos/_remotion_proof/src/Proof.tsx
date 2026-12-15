import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, continueRender, delayRender, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import {Knee, KneeParams} from './knee';
import {Doctor, Zaqzouq, DocPose, ZaqPose} from './characters';

export type Word = {w: string; start: number; end: number; line: number};
export type LineT = {start: number; end: number; speaker: number};
export type Props = {
  duration: number;
  lines: LineT[];
  words: Word[];
  script: string[];
  coverW: string;
  coverQ: string;
  series: string;
  chips: [string, string][];
  cards: [string, string][];
  voice: string;
};

const FPS = 30;
const MAROON = '#5C1A24';
const MAROON2 = '#7A2432';
const GOLD = '#C9973F';
const GOLD_D = '#8A6A28';
const IVORY = '#FAF4E8';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const KEY_TERMS = [
  'ركبة تورّمت دمًا', 'المتصالب الأمامي', 'انقلاع عظمي؟', 'تمزّق جسم الرباط',
  '«دائمًا»؟', 'دائمًا... خاطئة', 'شو أعمل فورًا؟', 'راجِع الطبيب',
  'علامة الجارور', 'عدم ثبات حقيقي', 'لا تنخدع بـ«دائمًا»', 'الخلاصة', '',
];

const DOC_EXPR = ['explain', 'explain', 'listen', 'firm', 'listen', 'firm', 'calm', 'explain', 'listen', 'explain', 'smile', 'smile', 'smile'] as const;
const ZAQ_EXPR = ['curious', 'listen', 'curious', 'curious', 'grin', 'curious', 'alarmed', 'relieved', 'curious', 'listen', 'grin', 'relieved', 'grin'] as const;
const DOC_POSE: DocPose[] = ['point', 'point', 'thinking', 'point', 'thinking', 'point', 'explain', 'point', 'thinking', 'explain', 'explain', 'explain', 'celebrate'];
const ZAQ_POSE: ZaqPose[] = ['idle', 'idle', 'point', 'surprised', 'idle', 'surprised', 'surprised', 'idle', 'point', 'idle', 'idle', 'idle', 'celebrate'];

const TERMS: {text: string; scene: number}[] = [
  {text: 'انصباب دموي', scene: 1},
  {text: 'المتصالب الأمامي · ACL', scene: 2},
  {text: 'تمزّق جسم الرباط', scene: 4},
  {text: 'الانقلاع ≠ دائمًا', scene: 6},
  {text: 'علامة الجارور', scene: 9},
  {text: 'عدم ثبات حقيقي', scene: 10},
];

const PUSH_SCENES = [2, 4, 8, 10]; // explanation beats: slow push-in; contrast (6) stays wide

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const defs: [string, string, string][] = [
      ['ThmanyahSans', 'fonts/thmanyahsans_regular.otf', '400'],
      ['ThmanyahSans', 'fonts/thmanyahsans_medium.otf', '500'],
      ['ThmanyahSans', 'fonts/thmanyahsans_bold.otf', '700'],
      ['ThmanyahSerif', 'fonts/thmanyahserifdisplay_black.otf', '900'],
    ];
    Promise.all(defs.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, {weight});
      return face.load().then((f) => document.fonts.add(f));
    })).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
};

const sceneAt = (t: number, lines: LineT[]): number => {
  if (t < lines[0].start) return 0;
  let s = 1;
  for (let i = 0; i < lines.length; i++) if (t >= lines[i].start) s = i + 1;
  return s;
};
const sceneStart = (s: number, lines: LineT[]) => (s === 0 ? 0 : lines[s - 1].start);
const ramp = (t: number, t0: number, dur: number) => interpolate(t, [t0, t0 + dur], [0, 1], clamp);
const norm = (s: string) => s.replace(/[ً-ٰٟ]/g, '').replace(/[؟?!.,،؛:«»""]/g, '');

export const ProofACL: React.FC<Props> = (props) => {
  useFonts();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / FPS;
  const {lines, words} = props;
  const scene = sceneAt(t, lines);
  const st = sceneStart(scene, lines);
  const lineIdx = scene - 1;
  const speaker = lineIdx >= 0 ? lines[lineIdx].speaker : 0;

  // ---- word triggers (WordBoundary times of the named structures) ----
  const wt = (line: number, needle: string): number => {
    const w = words.find((x) => x.line === line && norm(x.w).includes(norm(needle)));
    return w ? w.start : lines[line].start + 0.5;
  };
  const T = {
    aclName: wt(1, 'المتصالب'),
    fragUp: wt(2, 'تنقلع'),
    tearWord: wt(3, 'التمزق'),
    claimWord: wt(4, 'دائمًا'),
    wrongWord: wt(5, 'خاطئة'),
    avulsionWord: wt(5, 'الانقلاع'),
    docWord: wt(7, 'الطبيب'),
    drawerWord: wt(8, 'الجارور'),
    menWord: wt(9, 'هلالية'),
    colWord: wt(9, 'جانبية'),
  };

  // ---- knee params: scene bases + word-triggered ramps ----
  const EFF = [0.15, 1, 1, 0.8, 0.6, 0.6, 0.55, 1, 0.45, 0.4, 0.4, 0.35, 0.3, 0.2];
  const effPrev = EFF[Math.max(0, scene - 1)];
  const effusion = effPrev + (EFF[scene] - effPrev) * (scene === 0 ? 1 : ramp(t, st, 0.55));
  const fragmentLift = Math.max(
    ramp(t, T.fragUp, 0.5) * (1 - ramp(t, lines[3].start, 0.4)),
    ramp(t, T.claimWord, 0.5) * (1 - ramp(t, T.avulsionWord, 0.5)),
  );
  const tearOpen = Math.max(
    ramp(t, T.tearWord, 0.6) * (1 - ramp(t, lines[4].start, 0.3)),
    ramp(t, T.avulsionWord, 0.6),
  ) * (scene >= 12 ? (scene === 12 ? 0.6 : 0.4) : 1);
  const drawerShift = ramp(t, T.drawerWord, 0.7) * (scene >= 12 ? 0.3 : 1);
  const meniscusGlow = ramp(t, T.menWord, 0.5) * (1 - 0.65 * ramp(t, T.colWord, 0.5)) * (scene >= 12 ? 0.3 : 1);
  const collateralGlow = ramp(t, T.colWord, 0.5) * (scene >= 12 ? 0.3 : 1);
  const stampX = Math.max(ramp(t, T.claimWord, 0.4) * 0.45, ramp(t, T.wrongWord, 0.35)) * (scene >= 13 ? 0 : scene === 12 ? 0.5 : 1);
  const aclDraw = ramp(t, T.aclName, 0.9);
  const aclBase = [0.45, 0.55, 1, 0.7, 0.85, 0.6, 0.85, 0.8, 0.95, 0.8, 0.35, 1, 0.7, 0.5][scene];
  const kp: KneeParams = {
    draw: ramp(t, 0.15, 1.2),
    effusion,
    aclGlow: aclBase,
    aclDraw,
    fragmentLift,
    tearOpen,
    drawerShift,
    meniscusGlow,
    collateralGlow,
    stampX,
    clockPulse: scene === 7 ? ramp(t, st, 0.4) : 0,
  };
  const clinicBadge = ramp(t, T.docWord, 0.45) * (1 - ramp(t, lines[9].start, 0.4));

  // ---- poses (spring switch at line boundary; point lands at its word) ----
  const poseSpringAt = (t0: number) => spring({frame: frame - Math.round(t0 * FPS), fps: FPS, config: {damping: 14, stiffness: 130}});
  const docPoseStart = lineIdx === 1 ? T.aclName : lineIdx === 3 ? T.tearWord : lineIdx === 7 ? T.docWord : st;
  const zaqPoseStart = lineIdx === 2 ? T.fragUp : lineIdx === 8 ? T.drawerWord : st;
  const docPoseK = Math.min(1, poseSpringAt(docPoseStart));
  const zaqPoseK = Math.min(1, poseSpringAt(zaqPoseStart));

  const termSpring = spring({frame: frame - Math.round(st * FPS), fps: FPS, config: {damping: 15, stiffness: 110}});
  const cardSpring = spring({frame: frame - Math.round((st + 0.35) * FPS), fps: FPS, config: {damping: 14, stiffness: 120}});
  const enterDoc = spring({frame: frame - Math.round(0.45 * FPS), fps: FPS, config: {damping: 16, stiffness: 150}});
  const enterZaq = spring({frame: frame - Math.round(0.65 * FPS), fps: FPS, config: {damping: 16, stiffness: 150}});
  const coverQ = spring({frame: frame - Math.round(0.65 * FPS), fps: FPS, config: {damping: 12, stiffness: 140}});
  const coverFade = interpolate(t, [lines[0].start - 0.15, lines[0].start + 0.45], [1, 0], clamp);

  const isCTA = scene === 13;
  const isSummary = scene === 12;
  const kneeOpacity = isCTA ? interpolate(t, [st, st + 0.6], [1, 0.16], clamp) : 1;
  const sceneDur = (scene < 13 ? sceneStart(scene + 1, lines) : props.duration) - st;
  const push = PUSH_SCENES.includes(scene) ? 1 + 0.08 * Math.min(1, (t - st) / Math.max(1, sceneDur)) : 1;
  const kneeScale = (isSummary ? interpolate(t, [st, st + 0.6], [1, 0.78], clamp) : 1) * push;

  const docActive = scene > 0 && speaker === 0;
  const zaqActive = scene > 0 && speaker === 1;

  const sceneCard: [string, string] | null =
    lineIdx === 0 ? ['انصباب دموي', 'بعد رضح ركبة'] :
    lineIdx >= 1 && lineIdx <= 4 ? props.chips[lineIdx - 1] :
    lineIdx >= 5 && lineIdx <= 8 ? props.cards[lineIdx - 5] :
    lineIdx === 9 ? ['أذية مرافقة', 'هلالية أو أربطة جانبية'] :
    lineIdx === 10 ? ['الرباط يتمزّق أولًا', 'لا تنخدع بـ«دائمًا»'] : null;
  const summaryCards: [string, string][] = [props.chips[0], props.chips[2], props.cards[0], props.cards[3]];

  const lineWords = lineIdx >= 0 ? words.filter((w) => w.line === lineIdx) : [];
  const showCaptions = scene >= 1 && !isCTA;
  const captionFade = lineIdx >= 0
    ? interpolate(t, [lines[lineIdx].start, lines[lineIdx].start + 0.25, lines[lineIdx].end + 0.35, lines[lineIdx].end + 0.6], [0, 1, 1, 0], clamp)
    : 0;

  // ---- pointer lines: fingertip/wingtip -> named structure ----
  const ACL_PT: [number, number] = [533, 661];
  const FRAG_PT: [number, number] = [479, 660];
  const TIBIA_PT: [number, number] = [473, 717];
  const MEN_PT: [number, number] = [488, 686];
  const COL_PT: [number, number] = [628, 658];
  const BADGE_PT: [number, number] = [880, 600];
  const DOC_TIP: [number, number] = [689, 929];
  const ZAQ_TIP: [number, number] = [330, 1008];
  let pointer: {from: [number, number]; to: [number, number]; k: number} | null = null;
  if (lineIdx === 0 || lineIdx === 1 || lineIdx === 3 || lineIdx === 5) pointer = {from: DOC_TIP, to: ACL_PT, k: docPoseK};
  else if (lineIdx === 7) pointer = {from: DOC_TIP, to: BADGE_PT, k: docPoseK};
  else if (lineIdx === 9) pointer = {from: DOC_TIP, to: t >= T.colWord ? COL_PT : MEN_PT, k: Math.min(1, poseSpringAt(t >= T.colWord ? T.colWord : T.menWord))};
  else if (lineIdx === 2) pointer = {from: ZAQ_TIP, to: FRAG_PT, k: zaqPoseK};
  else if (lineIdx === 8) pointer = {from: ZAQ_TIP, to: TIBIA_PT, k: zaqPoseK};

  const charStyle = (active: boolean, enter: number, fromRight: boolean): React.CSSProperties => ({
    opacity: (active || scene === 0 ? 1 : 0.85) * Math.min(1, enter),
    filter: active || scene === 0 ? 'none' : 'saturate(0.7)',
    transform: `translateX(${(fromRight ? 1 : -1) * (1 - Math.min(1, enter)) * 180}px) scale(${active ? 1.05 : 0.97})`,
    transformOrigin: '50% 100%',
  });

  return (
    <AbsoluteFill style={{background: IVORY, fontFamily: 'ThmanyahSans', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 55% at 50% 38%, #FFFDF6 0%, #FAF4E8 55%, #F3E9D2 100%)'}} />
      <div style={{position: 'absolute', left: 540, top: 700, width: 900, height: 900, marginLeft: -450, marginTop: -450, borderRadius: '50%', border: `3px solid ${GOLD}`, opacity: 0.16}} />
      <div style={{position: 'absolute', left: 540, top: 700, width: 660, height: 660, marginLeft: -330, marginTop: -330, borderRadius: '50%', border: `2px solid ${MAROON}`, opacity: 0.1}} />

      <div style={{position: 'absolute', top: 44, right: 56, direction: 'rtl', fontSize: 34, fontWeight: 700, color: GOLD_D}}>{props.series}</div>
      <div style={{position: 'absolute', top: 44, left: 56, fontSize: 30, fontWeight: 700, color: MAROON, letterSpacing: 3}}>MED PRO</div>

      {/* accumulating terms list (corner) */}
      {scene >= 1 && !isCTA && (
        <div style={{position: 'absolute', left: 36, top: 96, width: 260, direction: 'rtl'}}>
          {TERMS.filter((x) => scene >= x.scene).map((x) => {
            const p = spring({frame: frame - Math.round((sceneStart(x.scene, lines) + 0.4) * FPS), fps: FPS, config: {damping: 14, stiffness: 130}});
            return (
              <div key={x.text} style={{
                display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6, whiteSpace: 'nowrap',
                background: 'rgba(255,255,255,0.88)', border: `2px solid ${GOLD}`, borderRadius: 999,
                padding: '6px 14px', fontSize: 26, fontWeight: 700, color: MAROON,
                opacity: Math.min(1, p), transform: `translateX(${(1 - Math.min(1, p)) * -40}px)`,
              }}>
                <span style={{width: 11, height: 11, borderRadius: '50%', background: GOLD, flexShrink: 0}} />
                {x.text}
              </div>
            );
          })}
        </div>
      )}

      {/* cover title */}
      {coverFade > 0.01 && (
        <div style={{position: 'absolute', top: 128, left: 0, right: 0, textAlign: 'center', opacity: coverFade}}>
          <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 108, color: MAROON, direction: 'rtl', lineHeight: 1.25}}>{props.coverW}</div>
          <div style={{
            display: 'inline-block', marginTop: 22, padding: '14px 44px', borderRadius: 999,
            background: MAROON, color: '#FFF3D6', fontSize: 54, fontWeight: 700, direction: 'rtl',
            transform: `scale(${0.5 + 0.5 * Math.min(1, coverQ)})`, opacity: Math.min(1, coverQ),
          }}>{props.coverQ}</div>
        </div>
      )}

      {/* key term */}
      {scene >= 1 && !isCTA && (
        <div style={{
          position: 'absolute', top: 120, left: 336, right: 40, textAlign: 'center',
          opacity: Math.min(1, termSpring), transform: `translateY(${(1 - Math.min(1, termSpring)) * 46}px)`,
        }}>
          <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 96, color: MAROON, direction: 'rtl', lineHeight: 1.3}}>{KEY_TERMS[lineIdx]}</div>
          <div style={{width: 180, height: 8, borderRadius: 4, background: GOLD, margin: '14px auto 0'}} />
        </div>
      )}

      {/* knee stage: centre, hook -> takeaway */}
      <div style={{
        position: 'absolute', left: 270, top: 320, width: 540, height: 659,
        opacity: kneeOpacity, transform: `scale(${kneeScale})`, transformOrigin: '50% 32%',
      }}>
        <Knee p={kp} frame={frame} fps={FPS} />
      </div>
      <div style={{position: 'absolute', left: 540, top: 1006, width: 540, height: 40, marginLeft: -270, borderRadius: '50%', background: 'rgba(92,26,36,0.10)'}} />

      {/* clinic badge (referral beat) */}
      {clinicBadge > 0.02 && (
        <div style={{position: 'absolute', left: 826, top: 546, width: 108, textAlign: 'center', opacity: clinicBadge, transform: `scale(${0.6 + 0.4 * clinicBadge})`}}>
          <div style={{width: 108, height: 108, borderRadius: '50%', background: '#FFFFFF', border: `5px solid ${MAROON}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 36px rgba(92,26,36,0.18)'}}>
            <svg width="56" height="56" viewBox="0 0 56 56"><path d="M 22 6 L 34 6 L 34 22 L 50 22 L 50 34 L 34 34 L 34 50 L 22 50 L 22 34 L 6 34 L 6 22 L 22 22 Z" fill="#C0392B" /></svg>
          </div>
          <div style={{fontSize: 30, fontWeight: 700, color: MAROON, direction: 'rtl', marginTop: 8}}>تقييم طبي</div>
        </div>
      )}

      {/* pointer line overlay */}
      {pointer && pointer.k > 0.3 && (
        <svg style={{position: 'absolute', inset: 0}} width="1080" height="1920" viewBox="0 0 1080 1920">
          <line x1={pointer.from[0]} y1={pointer.from[1]} x2={pointer.to[0]} y2={pointer.to[1]}
            stroke={GOLD} strokeWidth={6} strokeLinecap="round" strokeDasharray="3 16"
            strokeDashoffset={-frame * 2.2} opacity={0.9 * pointer.k} />
          <circle cx={pointer.to[0]} cy={pointer.to[1]} r={16 + 5 * Math.sin(t * Math.PI * 2 * 1.4)}
            fill="none" stroke={GOLD} strokeWidth={5} opacity={pointer.k} />
        </svg>
      )}

      {/* doctor (right) */}
      <div style={{position: 'absolute', right: 36, top: isCTA ? 800 : 730, width: 307, height: 460, ...charStyle(docActive, enterDoc, true)}}>
        <Doctor expr={DOC_EXPR[Math.max(0, lineIdx)]} pose={DOC_POSE[Math.max(0, lineIdx)]} poseK={docPoseK} active={docActive} frame={frame} fps={FPS} />
      </div>
      <div style={{
        position: 'absolute', right: 80, top: isCTA ? 1270 : 1200, padding: '8px 30px', borderRadius: 999,
        background: docActive ? GOLD : '#EFE6D2', color: MAROON, fontSize: 38, fontWeight: 700,
        direction: 'rtl', opacity: Math.min(1, enterDoc), border: `2px solid ${MAROON}22`,
      }}>دكتورة ليلى</div>

      {/* zaqzouq the bird (left) */}
      <div style={{position: 'absolute', left: 36, top: isCTA ? 800 : 730, width: 307, height: 460, ...charStyle(zaqActive, enterZaq, false)}}>
        <Zaqzouq expr={ZAQ_EXPR[Math.max(0, lineIdx)]} pose={ZAQ_POSE[Math.max(0, lineIdx)]} poseK={zaqPoseK} active={zaqActive} frame={frame} fps={FPS} />
      </div>
      <div style={{
        position: 'absolute', left: 104, top: isCTA ? 1270 : 1200, padding: '8px 30px', borderRadius: 999,
        background: zaqActive ? GOLD : '#EFE6D2', color: MAROON, fontSize: 38, fontWeight: 700,
        direction: 'rtl', opacity: Math.min(1, enterZaq), border: `2px solid ${MAROON}22`,
      }}>زقزوق</div>

      {/* scene card */}
      {sceneCard && !isSummary && !isCTA && (
        <div style={{
          position: 'absolute', top: 1300, left: 0, right: 0, textAlign: 'center',
          opacity: Math.min(1, cardSpring), transform: `translateY(${(1 - Math.min(1, cardSpring)) * 40}px)`,
        }}>
          <div style={{
            display: 'inline-block', background: '#FFFFFF', border: `3px solid ${GOLD}`,
            borderRadius: 30, padding: '22px 52px', boxShadow: '0 14px 40px rgba(92,26,36,0.13)', direction: 'rtl',
          }}>
            <div style={{fontSize: 62, fontWeight: 700, color: MAROON, lineHeight: 1.25}}>{sceneCard[0]}</div>
            <div style={{fontSize: 44, fontWeight: 500, color: '#7A5A3A', lineHeight: 1.35}}>{sceneCard[1]}</div>
          </div>
        </div>
      )}

      {/* summary grid */}
      {isSummary && (
        <div style={{position: 'absolute', top: 1272, left: 70, right: 70, direction: 'rtl'}}>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center'}}>
            {summaryCards.map((c, i) => {
              const p = spring({frame: frame - Math.round((st + 0.3 + i * 0.28) * FPS), fps: FPS, config: {damping: 13, stiffness: 130}});
              return (
                <div key={i} style={{
                  width: 430, background: '#FFFFFF', border: `3px solid ${GOLD}`, borderRadius: 26,
                  padding: '16px 24px', textAlign: 'center', boxShadow: '0 12px 34px rgba(92,26,36,0.12)',
                  opacity: Math.min(1, p), transform: `translateY(${(1 - Math.min(1, p)) * 44}px) scale(${0.85 + 0.15 * Math.min(1, p)})`,
                }}>
                  <div style={{fontSize: 48, fontWeight: 700, color: MAROON, lineHeight: 1.25}}>{c[0]}</div>
                  <div style={{fontSize: 36, fontWeight: 500, color: '#7A5A3A', lineHeight: 1.3}}>{c[1]}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CTA */}
      {isCTA && (
        <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center'}}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 190, height: 190, borderRadius: 48, background: MAROON,
            boxShadow: '0 22px 60px rgba(92,26,36,0.3)',
            transform: `scale(${0.6 + 0.4 * Math.min(1, termSpring)})`, opacity: Math.min(1, termSpring),
          }}>
            <span style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 116, color: GOLD}}>M</span>
          </div>
          <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 96, color: MAROON, direction: 'rtl', marginTop: 36, opacity: Math.min(1, cardSpring)}}>اشتركوا بالقناة</div>
          <div style={{fontSize: 52, fontWeight: 700, color: GOLD_D, direction: 'rtl', marginTop: 14, opacity: Math.min(1, cardSpring)}}>حمّلوا تطبيق ميد برو — الرابط بالبايو</div>
        </div>
      )}

      {/* captions: ivory on maroon plate, clear bottom band */}
      {showCaptions && captionFade > 0.01 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: isSummary ? 1584 : 1520, opacity: captionFade}}>
          <div style={{
            background: 'rgba(92,26,36,0.93)', borderRadius: 30, padding: '30px 36px',
            boxShadow: '0 16px 44px rgba(92,26,36,0.25)', border: '2px solid rgba(201,151,63,0.55)',
            direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            alignItems: 'center', rowGap: 10,
          }}>
            {lineWords.map((w, i) => {
              const active = t >= w.start && t < w.end + 0.08;
              const spoken = t >= w.end;
              return (
                <span key={i} style={{
                  display: 'inline-block', margin: '0 7px', padding: '4px 14px', borderRadius: 16,
                  fontSize: 56, fontWeight: 700, lineHeight: 1.45,
                  color: active ? MAROON : spoken ? '#FFF6E5' : 'rgba(255,246,229,0.55)',
                  background: active ? '#F5D98B' : 'transparent',
                  transform: active ? 'scale(1.07)' : 'scale(1)',
                }}>{w.w}</span>
              );
            })}
          </div>
        </div>
      )}

      {/* progress bar */}
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 44, height: 10, borderRadius: 5, background: 'rgba(92,26,36,0.14)'}}>
        <div style={{height: '100%', borderRadius: 5, background: MAROON2, width: `${(frame / durationInFrames) * 100}%`}} />
      </div>

      <Audio src={staticFile(props.voice)} volume={1} />
    </AbsoluteFill>
  );
};
