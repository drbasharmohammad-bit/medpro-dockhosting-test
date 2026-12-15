import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {DoctorMale, Patient, DocPose, PatientExpr} from './characters';
import {Knee, KneeParams} from './knee';
import {
  Props, FPS, MAROON, GOLD, IVORY, RED, clamp,
  useFonts, sceneAt, sceneStart, ramp, wordTime, springAt,
  Header, CoverTitle, KeyTerm, SceneCard, SummaryGrid, CTA, Captions, ProgressBar, NameTag,
} from './shared';

const KEY_TERMS = [
  'ركبة تورّمت دمًا', 'المتصالب الأمامي', 'انقلاع عظمي؟', 'تمزّق جسم الرباط',
  '«دائمًا»؟', 'دائمًا... خاطئة', 'شو أعمل فورًا؟', 'راجِع الطبيب',
  'علامة الجارور', 'عدم ثبات حقيقي', 'لا تنخدع بـ«دائمًا»', 'الخلاصة', '',
];
const DOC_POSE: DocPose[] = ['explain', 'point', 'thinking', 'point', 'thinking', 'point', 'explain', 'point', 'thinking', 'explain', 'explain', 'explain', 'celebrate'];
const DOC_EXPR = ['explain', 'explain', 'listen', 'firm', 'listen', 'firm', 'calm', 'explain', 'listen', 'explain', 'smile', 'smile', 'smile'] as const;
const INSET_LINES = [1, 2, 3, 5, 7, 8, 9];

const Clinic: React.FC = () => (
  <svg style={{position: 'absolute', inset: 0}} width="1080" height="1920" viewBox="0 0 1080 1920">
    <rect x={0} y={0} width={1080} height={1920} fill="#F6EFE0" />
    <rect x={0} y={0} width={1080} height={1180} fill="#EFE6D2" />
    <rect x={0} y={1180} width={1080} height={740} fill="#E3D3B4" />
    <rect x={0} y={1176} width={1080} height={10} fill="#C9B088" />
    <rect x={70} y={300} width={250} height={330} rx={14} fill="#DFF0F7" stroke="#B89B6E" strokeWidth={8} />
    <line x1={195} y1={300} x2={195} y2={630} stroke="#B89B6E" strokeWidth={6} />
    <line x1={70} y1={465} x2={320} y2={465} stroke="#B89B6E" strokeWidth={6} />
    <circle cx={130} cy={370} r={26} fill="#F5D98B" />
    <rect x={770} y={290} width={240} height={300} rx={12} fill="#FFFFFF" stroke="#B89B6E" strokeWidth={7} />
    <path d="M 890 350 L 872 440 L 908 440 Z M 880 440 L 868 528 M 900 440 L 914 528" stroke={MAROON} strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={890} cy={452} r={10} fill="#C9973F" />
    <rect x={800} y={548} width={180} height={12} rx={6} fill="#D9C6A5" />
    <circle cx={540} cy={330} r={52} fill="#FFFFFF" stroke="#B89B6E" strokeWidth={7} />
    <line x1={540} y1={330} x2={540} y2={296} stroke={MAROON} strokeWidth={6} strokeLinecap="round" />
    <line x1={540} y1={330} x2={564} y2={344} stroke={MAROON} strokeWidth={6} strokeLinecap="round" />
    <path d="M 120 1180 L 132 1080 L 196 1080 L 208 1180 Z" fill="#B0654A" />
    <path d="M 164 1080 Q 120 1000 84 990 M 164 1080 Q 164 990 150 950 M 164 1080 Q 210 1000 246 992" stroke="#3E9B4F" strokeWidth={10} fill="none" strokeLinecap="round" />
  </svg>
);

export const Drama634: React.FC<Props> = (props) => {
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
    draw: ramp(t, lines[1].start, 1.1),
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

  const termK = springAt(frame, st, 15, 110);
  const cardK = springAt(frame, st + 0.35, 14, 120);
  const enterDoc = springAt(frame, 0.45, 16, 150);
  const enterPat = springAt(frame, 0.55, 16, 150);
  const coverQ = springAt(frame, 0.65, 12, 140);
  const coverFade = interpolate(t, [lines[0].start - 0.15, lines[0].start + 0.45], [1, 0], clamp);
  const isCTA = scene === 13;
  const isSummary = scene === 12;
  const inset = INSET_LINES.includes(lineIdx);
  const insetK = inset ? springAt(frame, st, 14, 110) : 0;
  const camMode = inset ? 'inset' : lineIdx === 6 || lineIdx === 10 ? 'patient' : lineIdx === 4 ? 'patient' : 'wide';
  const camK = springAt(frame, st, 16, 90);
  const cam = camMode === 'patient' ? {s: 1 + 0.3 * camK, x: -110 * camK, y: -180 * camK}
    : camMode === 'inset' ? {s: 1 - 0.06 * camK, x: 0, y: 24 * camK}
    : {s: 1, x: 0, y: 0};
  const stageOpacity = camMode === 'inset' ? 1 - 0.55 * camK : 1;
  const docPoseK = springAt(frame, st);
  const patExpr: PatientExpr = lineIdx >= 10 ? 'relieved' : lineIdx === 8 || lineIdx === 9 ? 'listen' : 'worried';
  const handKnee = lineIdx === 0 || lineIdx === 6 ? springAt(frame, st + 0.3) : 0.35;
  const kneeGlow = lineIdx === 0 || lineIdx === 6 ? 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.2) : 0;
  const mythK = lineIdx === 4 ? springAt(frame, T.claimWord) : 0;

  const sceneCard: [string, string] | null =
    lineIdx === 0 ? ['انصباب دموي', 'بعد رضح ركبة'] :
    lineIdx >= 1 && lineIdx <= 4 ? props.chips[lineIdx - 1] :
    lineIdx >= 5 && lineIdx <= 8 ? props.cards[lineIdx - 5] :
    lineIdx === 9 ? ['أذية مرافقة', 'هلالية أو أربطة جانبية'] :
    lineIdx === 10 ? ['الرباط يتمزّق أولًا', 'لا تنخدع بـ«دائمًا»'] : null;
  const summaryCards: [string, string][] = [props.chips[0], props.chips[2], props.cards[0], props.cards[3]];

  const charDim = (active: boolean) => ({
    opacity: active || scene === 0 ? 1 : 0.88,
    filter: active || scene === 0 ? 'none' : 'saturate(0.75)',
  });

  return (
    <AbsoluteFill style={{background: IVORY, fontFamily: 'ThmanyahSans', overflow: 'hidden'}}>
      <div style={{
        position: 'absolute', inset: 0, opacity: stageOpacity,
        transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, transformOrigin: '50% 46%',
      }}>
        <Clinic />
        {/* patient أم سامر */}
        <div style={{position: 'absolute', left: 300, top: 620, width: 340, height: 510, opacity: enterPat, transform: `translateY(${(1 - enterPat) * 60}px)`, ...charDim(speaker === 1)}}>
          <Patient expr={patExpr} handEar={0} handKnee={handKnee} active={speaker === 1} frame={frame} fps={FPS} />
        </div>
        {kneeGlow > 0 && (
          <div style={{
            position: 'absolute', left: 468, top: 972, width: 110, height: 110, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(192,57,43,0.55) 0%, rgba(192,57,43,0) 70%)',
            opacity: kneeGlow,
          }} />
        )}
        {/* doctor دكتور ميدبرو */}
        <div style={{position: 'absolute', right: 30, top: 540, width: 380, height: 570, opacity: enterDoc, transform: `translateX(${(1 - enterDoc) * 160}px)`, ...charDim(speaker === 0 && scene > 0)}}>
          <DoctorMale expr={DOC_EXPR[Math.max(0, lineIdx)]} pose={DOC_POSE[Math.max(0, lineIdx)]} poseK={docPoseK} active={speaker === 0 && scene > 0} frame={frame} fps={FPS} />
        </div>
        {/* myth pill (L4) */}
        {mythK > 0.02 && (
          <div style={{position: 'absolute', left: 120, top: 470, opacity: mythK, transform: `scale(${0.7 + 0.3 * mythK}) rotate(-4deg)`}}>
            <div style={{background: '#FFFFFF', border: `4px solid ${GOLD}`, borderRadius: 22, padding: '16px 36px', direction: 'rtl', boxShadow: '0 14px 40px rgba(92,26,36,0.14)'}}>
              <span style={{fontSize: 56, fontWeight: 900, color: MAROON}}>«دائمًا»؟</span>
            </div>
          </div>
        )}
        <NameTag text="أم سامر" active={speaker === 1} style={{left: 410, top: 1150, opacity: enterPat}} />
        <NameTag text="دكتور ميدبرو" active={speaker === 0 && scene > 0} style={{right: 90, top: 1120, opacity: enterDoc}} />
        {lineIdx === 0 && (
          <div style={{position: 'absolute', left: 56, top: 240, padding: '8px 26px', borderRadius: 999, background: MAROON, color: '#FFF3D6', fontSize: 34, fontWeight: 700, direction: 'rtl', opacity: springAt(frame, st + 0.3)}}>
            عيادة العظام والمفاصل
          </div>
        )}
      </div>

      {/* knee illustration cut-in */}
      {insetK > 0.02 && (
        <div style={{position: 'absolute', left: 220, top: 320, width: 640, height: 781, opacity: insetK, transform: `scale(${0.9 + 0.1 * insetK})`}}>
          <div style={{background: 'rgba(255,255,255,0.94)', border: `3px solid ${GOLD}`, borderRadius: 34, padding: 16, boxShadow: '0 20px 60px rgba(92,26,36,0.16)'}}>
            <Knee p={kp} frame={frame} fps={FPS} />
          </div>
        </div>
      )}

      <Header series={props.series} />
      <CoverTitle coverW={props.coverW} coverQ={props.coverQ} fade={coverFade} pillK={coverQ} />
      {scene >= 1 && !isCTA && <KeyTerm text={KEY_TERMS[lineIdx]} k={termK} left={40} right={40} top={120} />}
      {!isSummary && !isCTA && <SceneCard card={sceneCard} k={cardK} />}
      {isSummary && <SummaryGrid cards={summaryCards} st={st} />}
      {isCTA && (
        <>
          <div style={{position: 'absolute', inset: 0, background: IVORY, opacity: 0.96}} />
          <CTA k={termK} k2={cardK} />
        </>
      )}
      <Captions props={props} scene={scene} t={t} />
      <ProgressBar />
      <Audio src={staticFile(props.voice)} volume={1} />
    </AbsoluteFill>
  );
};
