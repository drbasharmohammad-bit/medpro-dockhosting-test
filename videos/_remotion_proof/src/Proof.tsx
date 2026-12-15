import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, continueRender, delayRender, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import {Knee, KneeParams} from './knee';
import {Doctor, Zaqzouq} from './characters';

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
const INK = '#33231C';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const KEY_TERMS = [
  'ركبة تورّمت دمًا',
  'المتصالب الأمامي',
  'انقلاع عظمي؟',
  'تمزّق جسم الرباط',
  '«دائمًا»؟',
  'دائمًا... خاطئة',
  'شو أعمل فورًا؟',
  'راجِع الطبيب',
  'علامة الجارور',
  'عدم ثبات حقيقي',
  'لا تنخدع بـ«دائمًا»',
  'الخلاصة',
  '',
];

const base: KneeParams = {
  draw: 1, effusion: 0, aclGlow: 0.3, fragmentLift: 0, tearOpen: 0,
  drawerShift: 0, meniscusGlow: 0, collateralGlow: 0, stampX: 0, clockPulse: 0,
};
// index 0 = cover, 1..13 = lines 0..12
const SCENE_PARAMS: KneeParams[] = [
  {...base, effusion: 0.15, aclGlow: 0.45},
  {...base, effusion: 1, aclGlow: 0.55},
  {...base, effusion: 1, aclGlow: 1},
  {...base, effusion: 0.8, aclGlow: 0.7, fragmentLift: 1},
  {...base, effusion: 0.6, aclGlow: 0.85, fragmentLift: 0, tearOpen: 1},
  {...base, effusion: 0.6, aclGlow: 0.6, fragmentLift: 1, tearOpen: 0.3, stampX: 0.45},
  {...base, effusion: 0.55, aclGlow: 0.85, fragmentLift: 0, tearOpen: 1, stampX: 1},
  {...base, effusion: 1, aclGlow: 0.8, tearOpen: 1, clockPulse: 1},
  {...base, effusion: 0.45, aclGlow: 0.95, tearOpen: 1},
  {...base, effusion: 0.4, aclGlow: 0.8, tearOpen: 1, drawerShift: 1},
  {...base, effusion: 0.4, aclGlow: 0.8, tearOpen: 1, drawerShift: 1, meniscusGlow: 1, collateralGlow: 1},
  {...base, effusion: 0.35, aclGlow: 1, tearOpen: 1, stampX: 1},
  {...base, effusion: 0.3, aclGlow: 0.7, tearOpen: 0.6},
  {...base, effusion: 0.2, aclGlow: 0.5, tearOpen: 0.4},
];

const DOC_EXPR = ['explain', 'explain', 'listen', 'firm', 'listen', 'firm', 'calm', 'explain', 'listen', 'explain', 'smile', 'smile', 'smile'] as const;
const ZAQ_EXPR = ['curious', 'listen', 'curious', 'curious', 'grin', 'curious', 'alarmed', 'relieved', 'curious', 'listen', 'grin', 'relieved', 'grin'] as const;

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

const paramsAt = (t: number, lines: LineT[]): KneeParams => {
  const s = sceneAt(t, lines);
  const cur = SCENE_PARAMS[s];
  const prev = SCENE_PARAMS[Math.max(0, s - 1)];
  const st = sceneStart(s, lines);
  const k = s === 0 ? 1 : interpolate(t, [st, st + 0.55], [0, 1], clamp);
  const out = {...cur};
  (Object.keys(cur) as (keyof KneeParams)[]).forEach((key) => {
    out[key] = prev[key] + (cur[key] - prev[key]) * k;
  });
  out.draw = interpolate(t, [0.15, 1.35], [0, 1], clamp);
  return out;
};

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
  const kp = paramsAt(t, lines);

  const termSpring = spring({frame: frame - Math.round(st * FPS), fps: FPS, config: {damping: 15, stiffness: 110}});
  const cardSpring = spring({frame: frame - Math.round((st + 0.35) * FPS), fps: FPS, config: {damping: 14, stiffness: 120}});
  const enterDoc = spring({frame: frame - Math.round(0.45 * FPS), fps: FPS, config: {damping: 16, stiffness: 80}});
  const enterZaq = spring({frame: frame - Math.round(0.65 * FPS), fps: FPS, config: {damping: 16, stiffness: 80}});
  const coverQ = spring({frame: frame - Math.round(0.65 * FPS), fps: FPS, config: {damping: 12, stiffness: 140}});
  const coverFade = interpolate(t, [lines[0].start - 0.15, lines[0].start + 0.45], [1, 0], clamp);

  const isCTA = scene === 13;
  const isSummary = scene === 12;
  const kneeOpacity = isCTA ? interpolate(t, [st, st + 0.6], [1, 0.16], clamp) : 1;
  const kneeScale = isSummary ? interpolate(t, [st, st + 0.6], [1, 0.78], clamp) : 1;

  const docActive = scene > 0 && speaker === 0;
  const zaqActive = scene > 0 && speaker === 1;
  const gesture = docActive && (lineIdx === 1 || lineIdx === 7 || lineIdx === 9) ? 1 : docActive ? 0.35 : 0;
  const handsUp = lineIdx === 6 ? interpolate(t, [st, st + 0.4], [0, 1], clamp) : 0;

  const sceneCard: [string, string] | null =
    lineIdx === 0 ? ['انصباب دموي', 'بعد رضح ركبة'] :
    lineIdx >= 1 && lineIdx <= 4 ? props.chips[lineIdx - 1] :
    lineIdx >= 5 && lineIdx <= 8 ? props.cards[lineIdx - 5] :
    lineIdx === 9 ? ['أذية مرافقة', 'هلالية أو أربطة جانبية'] :
    lineIdx === 10 ? ['الرباط يتمزّق أولًا', 'لا تنخدع بـ«دائمًا»'] : null;

  const summaryCards: [string, string][] = [
    props.chips[0], props.chips[2], props.cards[0], props.cards[3],
  ];

  const lineWords = lineIdx >= 0 ? words.filter((w) => w.line === lineIdx) : [];
  const showCaptions = scene >= 1 && !isCTA;
  const captionFade = lineIdx >= 0
    ? interpolate(t, [lines[lineIdx].start, lines[lineIdx].start + 0.25, lines[lineIdx].end + 0.35, lines[lineIdx].end + 0.6], [0, 1, 1, 0], clamp)
    : 0;

  return (
    <AbsoluteFill style={{background: IVORY, fontFamily: 'ThmanyahSans', overflow: 'hidden'}}>
      {/* soft background */}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 55% at 50% 38%, #FFFDF6 0%, #FAF4E8 55%, #F3E9D2 100%)'}} />
      <div style={{position: 'absolute', left: 540, top: 700, width: 900, height: 900, marginLeft: -450, marginTop: -450, borderRadius: '50%', border: `3px solid ${GOLD}`, opacity: 0.16}} />
      <div style={{position: 'absolute', left: 540, top: 700, width: 660, height: 660, marginLeft: -330, marginTop: -330, borderRadius: '50%', border: `2px solid ${MAROON}`, opacity: 0.1}} />

      {/* top brand row */}
      <div style={{position: 'absolute', top: 44, right: 56, direction: 'rtl', fontSize: 34, fontWeight: 700, color: GOLD_D, letterSpacing: 0}}>
        {props.series}
      </div>
      <div style={{position: 'absolute', top: 44, left: 56, fontSize: 30, fontWeight: 700, color: MAROON, letterSpacing: 3}}>
        MED PRO
      </div>

      {/* cover title */}
      {coverFade > 0.01 && (
        <div style={{position: 'absolute', top: 128, left: 0, right: 0, textAlign: 'center', opacity: coverFade}}>
          <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 108, color: MAROON, direction: 'rtl', lineHeight: 1.25}}>
            {props.coverW}
          </div>
          <div style={{
            display: 'inline-block', marginTop: 22, padding: '14px 44px', borderRadius: 999,
            background: MAROON, color: '#FFF3D6', fontSize: 54, fontWeight: 700, direction: 'rtl',
            transform: `scale(${0.5 + 0.5 * Math.min(1, coverQ)})`, opacity: Math.min(1, coverQ),
          }}>
            {props.coverQ}
          </div>
        </div>
      )}

      {/* key term */}
      {scene >= 1 && !isCTA && (
        <div style={{
          position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center',
          opacity: Math.min(1, termSpring),
          transform: `translateY(${(1 - Math.min(1, termSpring)) * 46}px)`,
        }}>
          <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 96, color: MAROON, direction: 'rtl', lineHeight: 1.3}}>
            {KEY_TERMS[lineIdx]}
          </div>
          <div style={{width: 180, height: 8, borderRadius: 4, background: GOLD, margin: '14px auto 0'}} />
        </div>
      )}

      {/* knee stage */}
      <div style={{
        position: 'absolute', left: 270, top: 320, width: 540, height: 659,
        opacity: kneeOpacity, transform: `scale(${kneeScale})`, transformOrigin: '50% 30%',
      }}>
        <Knee p={kp} frame={frame} fps={FPS} />
      </div>
      <div style={{position: 'absolute', left: 540, top: 1006, width: 540, height: 40, marginLeft: -270, borderRadius: '50%', background: 'rgba(92,26,36,0.10)'}} />

      {/* doctor (right) */}
      <div style={{
        position: 'absolute', right: 36, top: isCTA ? 800 : 730, width: 307, height: 460,
        opacity: (docActive || scene === 0 ? 1 : 0.52) * Math.min(1, enterDoc),
        transform: `translateX(${(1 - Math.min(1, enterDoc)) * 180}px) scale(${docActive ? 1.06 : 0.94})`,
        transformOrigin: '50% 100%',
      }}>
        <Doctor expr={DOC_EXPR[Math.max(0, lineIdx)]} active={docActive} frame={frame} fps={FPS}
          gesture={gesture} wave={isCTA ? 1 : 0} />
      </div>
      <div style={{
        position: 'absolute', right: 80, top: isCTA ? 1270 : 1200, padding: '8px 30px', borderRadius: 999,
        background: docActive ? GOLD : '#EFE6D2', color: MAROON, fontSize: 38, fontWeight: 700,
        direction: 'rtl', opacity: Math.min(1, enterDoc), border: `2px solid ${MAROON}22`,
      }}>
        دكتورة ليلى
      </div>

      {/* zaqzouq (left) */}
      <div style={{
        position: 'absolute', left: 36, top: isCTA ? 800 : 730, width: 307, height: 460,
        opacity: (zaqActive || scene === 0 ? 1 : 0.52) * Math.min(1, enterZaq),
        transform: `translateX(${-(1 - Math.min(1, enterZaq)) * 180}px) scale(${zaqActive ? 1.06 : 0.94})`,
        transformOrigin: '50% 100%',
      }}>
        <Zaqzouq expr={ZAQ_EXPR[Math.max(0, lineIdx)]} active={zaqActive} frame={frame} fps={FPS}
          handsUp={handsUp} wave={isCTA ? 1 : 0} />
      </div>
      <div style={{
        position: 'absolute', left: 104, top: isCTA ? 1270 : 1200, padding: '8px 30px', borderRadius: 999,
        background: zaqActive ? GOLD : '#EFE6D2', color: MAROON, fontSize: 38, fontWeight: 700,
        direction: 'rtl', opacity: Math.min(1, enterZaq), border: `2px solid ${MAROON}22`,
      }}>
        زقزوق
      </div>

      {/* scene card */}
      {sceneCard && !isSummary && !isCTA && (
        <div style={{
          position: 'absolute', top: 1300, left: 0, right: 0, textAlign: 'center',
          opacity: Math.min(1, cardSpring),
          transform: `translateY(${(1 - Math.min(1, cardSpring)) * 40}px)`,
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
          <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 96, color: MAROON, direction: 'rtl', marginTop: 36, opacity: Math.min(1, cardSpring)}}>
            اشتركوا بالقناة
          </div>
          <div style={{fontSize: 52, fontWeight: 700, color: GOLD_D, direction: 'rtl', marginTop: 14, opacity: Math.min(1, cardSpring)}}>
            حمّلوا تطبيق ميد برو — الرابط بالبايو
          </div>
        </div>
      )}

      {/* captions */}
      {showCaptions && captionFade > 0.01 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: isSummary ? 1584 : 1520, opacity: captionFade}}>
          <div style={{
            background: 'rgba(255,255,255,0.94)', borderRadius: 30, padding: '30px 36px',
            boxShadow: '0 16px 44px rgba(92,26,36,0.14)', border: `2px solid ${MAROON}18`,
            direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            alignItems: 'center', rowGap: 10,
          }}>
            {lineWords.map((w, i) => {
              const active = t >= w.start && t < w.end + 0.08;
              const spoken = t >= w.end;
              return (
                <span key={i} style={{
                  display: 'inline-block', margin: '0 7px', padding: '4px 14px', borderRadius: 16,
                  fontSize: 57, fontWeight: 700, lineHeight: 1.45,
                  color: active ? MAROON : spoken ? INK : 'rgba(51,35,28,0.42)',
                  background: active ? '#F5D98B' : 'transparent',
                  transform: active ? 'scale(1.07)' : 'scale(1)',
                }}>
                  {w.w}
                </span>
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
