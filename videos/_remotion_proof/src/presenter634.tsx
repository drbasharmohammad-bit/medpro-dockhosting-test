import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {DoctorMale, Patient, DocPose} from './characters';
import {Knee, KneeParams} from './knee';
import {
  Props, FPS, MAROON, GOLD, GOLD_D, IVORY, RED, clamp,
  useFonts, sceneAt, sceneStart, ramp, wordTime, springAt,
  Backdrop, Header, CoverTitle, KeyTerm, SceneCard, SummaryGrid, CTA, Captions, ProgressBar, PointerLine, NameTag,
} from './shared';

const KEY_TERMS = [
  'ركبة تورّمت دمًا', 'المتصالب الأمامي', 'انقلاع عظمي؟', 'تمزّق جسم الرباط',
  '«دائمًا»؟', 'دائمًا... خاطئة', 'شو أعمل فورًا؟', 'راجِع الطبيب',
  'علامة الجارور', 'عدم ثبات حقيقي', 'لا تنخدع بـ«دائمًا»', 'الخلاصة', '',
];
const DOC_POSE: DocPose[] = ['point', 'point', 'thinking', 'point', 'thinking', 'point', 'explain', 'point', 'thinking', 'explain', 'explain', 'explain', 'celebrate'];
const DOC_EXPR = ['explain', 'explain', 'listen', 'firm', 'listen', 'firm', 'calm', 'explain', 'listen', 'explain', 'smile', 'smile', 'smile'] as const;

export const Presenter634: React.FC<Props> = (props) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const {lines, words} = props;
  const scene = sceneAt(t, lines);
  const st = sceneStart(scene, lines);
  const lineIdx = scene - 1;
  const speaker = lineIdx >= 0 ? lines[lineIdx].speaker : 0;
  const wt = (line: number, needle: string) => wordTime(words, lines, line, needle);

  const T = {
    aclName: wt(1, 'المتصالب'), fragUp: wt(2, 'تنقلع'), tearWord: wt(3, 'التمزق'),
    claimWord: wt(4, 'دائمًا'), wrongWord: wt(5, 'خاطئة'), avulsionWord: wt(5, 'الانقلاع'),
    docWord: wt(7, 'الطبيب'), drawerWord: wt(8, 'الجارور'), menWord: wt(9, 'هلالية'), colWord: wt(9, 'جانبية'),
  };
  const EFF = [0.15, 1, 1, 0.8, 0.6, 0.6, 0.55, 1, 0.45, 0.4, 0.4, 0.35, 0.3, 0.2];
  const effPrev = EFF[Math.max(0, scene - 1)];
  const kp: KneeParams = {
    draw: ramp(t, 0.15, 1.2),
    effusion: effPrev + (EFF[scene] - effPrev) * (scene === 0 ? 1 : ramp(t, st, 0.55)),
    aclGlow: [0.45, 0.55, 1, 0.7, 0.85, 0.6, 0.85, 0.8, 0.95, 0.8, 0.35, 1, 0.7, 0.5][scene],
    aclDraw: ramp(t, T.aclName, 0.9),
    fragmentLift: Math.max(
      ramp(t, T.fragUp, 0.5) * (1 - ramp(t, lines[3].start, 0.4)),
      ramp(t, T.claimWord, 0.5) * (1 - ramp(t, T.avulsionWord, 0.5))),
    tearOpen: Math.max(
      ramp(t, T.tearWord, 0.6) * (1 - ramp(t, lines[4].start, 0.3)),
      ramp(t, T.avulsionWord, 0.6)) * (scene >= 12 ? (scene === 12 ? 0.6 : 0.4) : 1),
    drawerShift: ramp(t, T.drawerWord, 0.7) * (scene >= 12 ? 0.3 : 1),
    meniscusGlow: ramp(t, T.menWord, 0.5) * (1 - 0.65 * ramp(t, T.colWord, 0.5)) * (scene >= 12 ? 0.3 : 1),
    collateralGlow: ramp(t, T.colWord, 0.5) * (scene >= 12 ? 0.3 : 1),
    stampX: Math.max(ramp(t, T.claimWord, 0.4) * 0.45, ramp(t, T.wrongWord, 0.35)) * (scene >= 13 ? 0 : scene === 12 ? 0.5 : 1),
    clockPulse: scene === 7 ? ramp(t, st, 0.4) : 0,
  };
  const clinicBadge = ramp(t, T.docWord, 0.45) * (1 - ramp(t, lines[9].start, 0.4));

  const termK = springAt(frame, st, 15, 110);
  const cardK = springAt(frame, st + 0.35, 14, 120);
  const enterDoc = springAt(frame, 0.45, 16, 150);
  const coverQ = springAt(frame, 0.65, 12, 140);
  const coverFade = interpolate(t, [lines[0].start - 0.15, lines[0].start + 0.45], [1, 0], clamp);
  const isCTA = scene === 13;
  const isSummary = scene === 12;
  const docPoseK = springAt(frame, lineIdx === 1 ? T.aclName : lineIdx === 3 ? T.tearWord : lineIdx === 7 ? T.docWord : st);
  const patVisible = scene === 0 || isCTA || speaker === 1;
  const patK = patVisible ? springAt(frame, st, 13, 140) : 0;
  const claimK = [springAt(frame, wt(5, 'دائمًا'), 10, 170), springAt(frame, T.wrongWord, 10, 170)];

  const sceneCard: [string, string] | null =
    lineIdx === 0 ? ['انصباب دموي', 'بعد رضح ركبة'] :
    lineIdx >= 1 && lineIdx <= 4 ? props.chips[lineIdx - 1] :
    lineIdx >= 5 && lineIdx <= 8 ? props.cards[lineIdx - 5] :
    lineIdx === 9 ? ['أذية مرافقة', 'هلالية أو أربطة جانبية'] :
    lineIdx === 10 ? ['الرباط يتمزّق أولًا', 'لا تنخدع بـ«دائمًا»'] : null;
  const summaryCards: [string, string][] = [props.chips[0], props.chips[2], props.cards[0], props.cards[3]];

  const DOC_TIP: [number, number] = [575, 773];
  let pointer: {to: [number, number]; k: number} | null = null;
  if (lineIdx === 0 || lineIdx === 1 || lineIdx === 3 || lineIdx === 5) pointer = {to: [333, 733], k: docPoseK};
  else if (lineIdx === 7) pointer = {to: [694, 414], k: docPoseK};
  else if (lineIdx === 9) pointer = {to: t >= T.colWord ? [420, 728] : [293, 756], k: springAt(frame, t >= T.colWord ? T.colWord : T.menWord)};

  return (
    <AbsoluteFill style={{background: IVORY, fontFamily: 'ThmanyahSans', overflow: 'hidden'}}>
      <Backdrop />
      <Header series={props.series} />
      <CoverTitle coverW={props.coverW} coverQ={props.coverQ} fade={coverFade} pillK={coverQ} />
      {scene >= 1 && !isCTA && lineIdx !== 5 && <KeyTerm text={KEY_TERMS[lineIdx]} k={termK} left={40} right={470} />}

      {/* kinetic verdict claim (L5) */}
      {lineIdx === 5 && (
        <div style={{position: 'absolute', top: 150, left: 40, width: 600, textAlign: 'center', direction: 'rtl'}}>
          {['دائمًا...', 'خاطئة'].map((w, i) => (
            <span key={w} style={{
              display: 'inline-block', margin: '0 10px', fontFamily: 'ThmanyahSerif', fontWeight: 900,
              fontSize: 96, color: i === 1 ? RED : MAROON, opacity: claimK[i],
              transform: `translateY(${(1 - claimK[i]) * 40}px) scale(${0.7 + 0.3 * claimK[i]})`,
            }}>{w}</span>
          ))}
        </div>
      )}

      {/* knee graphics (left two-thirds) */}
      <div style={{
        position: 'absolute', left: 60, top: 420, width: 560, height: 683,
        opacity: isCTA ? interpolate(t, [st, st + 0.6], [1, 0.16], clamp) : 1,
        transform: `scale(${isSummary ? interpolate(t, [st, st + 0.6], [1, 0.8], clamp) : 1})`, transformOrigin: '50% 32%',
      }}>
        <Knee p={kp} frame={frame} fps={FPS} />
      </div>

      {/* clinic badge */}
      {clinicBadge > 0.02 && (
        <div style={{position: 'absolute', left: 640, top: 360, width: 108, textAlign: 'center', opacity: clinicBadge, transform: `scale(${0.6 + 0.4 * clinicBadge})`}}>
          <div style={{width: 108, height: 108, borderRadius: '50%', background: '#FFFFFF', border: `5px solid ${MAROON}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 36px rgba(92,26,36,0.18)'}}>
            <svg width="56" height="56" viewBox="0 0 56 56"><path d="M 22 6 L 34 6 L 34 22 L 50 22 L 50 34 L 34 34 L 34 50 L 22 50 L 22 34 L 6 34 L 6 22 L 22 22 Z" fill={RED} /></svg>
          </div>
          <div style={{fontSize: 30, fontWeight: 700, color: MAROON, direction: 'rtl', marginTop: 8}}>تقييم طبي</div>
        </div>
      )}

      {pointer && <PointerLine from={DOC_TIP} to={pointer.to} k={pointer.k} />}

      {/* presenter: دكتور ميدبرو (right third) */}
      <div style={{
        position: 'absolute', right: 20, top: isCTA ? 780 : 500, width: 420, height: 630,
        opacity: enterDoc, transform: `translateX(${(1 - enterDoc) * 180}px) scale(${speaker === 0 || scene === 0 ? 1.03 : 0.98})`,
        transformOrigin: '50% 100%', filter: speaker === 0 || scene === 0 ? 'none' : 'saturate(0.85)',
      }}>
        <DoctorMale expr={DOC_EXPR[Math.max(0, lineIdx)]} pose={DOC_POSE[Math.max(0, lineIdx)]} poseK={docPoseK} active={speaker === 0 && scene > 0} frame={frame} fps={FPS} />
      </div>
      <NameTag text="دكتور ميدبرو" active={speaker === 0 && scene > 0} style={{right: 80, top: isCTA ? 1430 : 1150, opacity: enterDoc}} />

      {/* patient reaction pop-in */}
      {patK > 0.02 && (
        <>
          <div style={{
            position: 'absolute', left: 30, top: isCTA ? 900 : 1080, width: 230, height: 345,
            opacity: patK, transform: `translateY(${(1 - patK) * 60}px)`,
          }}>
            <Patient expr={lineIdx === 6 ? 'worried' : lineIdx >= 10 ? 'relieved' : 'listen'} handEar={0} handKnee={lineIdx === 6 ? 1 : 0.4} active={speaker === 1} frame={frame} fps={FPS} />
          </div>
          <NameTag text="أم سامر" active={speaker === 1} style={{left: 55, top: isCTA ? 1255 : 1430, opacity: patK, fontSize: 32, padding: '5px 22px'}} />
        </>
      )}

      {!isSummary && !isCTA && <SceneCard card={sceneCard} k={cardK} />}
      {isSummary && <SummaryGrid cards={summaryCards} st={st} />}
      {isCTA && <CTA k={termK} k2={cardK} />}
      <Captions props={props} scene={scene} t={t} />
      <ProgressBar />
      <Audio src={staticFile(props.voice)} volume={1} />
    </AbsoluteFill>
  );
};
