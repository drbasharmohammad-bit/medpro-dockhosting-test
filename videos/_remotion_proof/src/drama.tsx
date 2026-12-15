import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Doctor, Zaqzouq, Patient, DocPose, ZaqPose, PatientExpr} from './characters';
import {
  Props, FPS, MAROON, GOLD, GOLD_D, IVORY, RED, clamp,
  useFonts, sceneAt, sceneStart, ramp, wordTime, springAt,
  Header, CoverTitle, KeyTerm, SceneCard, SummaryGrid, CTA, Captions, ProgressBar, NameTag,
} from './shared';

const KEY_TERMS = [
  'نقص سمع متدرج', 'مريضة 32 سنة', 'داء منيير؟', 'غشاء الطبل طبيعي',
  'رينيه سلبي؟', 'العظمي يتفوق الهوائي', 'الفحص الحاسم؟', 'تصلب الركابة',
  'ركابة متثبتة', 'قد يمتد للحلزون', 'التشخيص الصحيح أولًا', 'الخلاصة', '',
];
const DOC_POSE: DocPose[] = ['explain', 'point', 'thinking', 'point', 'explain', 'point', 'thinking', 'point', 'explain', 'explain', 'explain', 'explain', 'celebrate'];
const DOC_EXPR = ['explain', 'explain', 'listen', 'firm', 'calm', 'explain', 'listen', 'explain', 'explain', 'explain', 'smile', 'smile', 'smile'] as const;
const ZAQ_POSE: ZaqPose[] = ['idle', 'idle', 'point', 'surprised', 'point', 'idle', 'point', 'surprised', 'idle', 'idle', 'idle', 'idle', 'celebrate'];
const ZAQ_EXPR = ['curious', 'listen', 'grin', 'curious', 'curious', 'listen', 'curious', 'alarmed', 'grin', 'listen', 'grin', 'relieved', 'grin'] as const;

type EarP = {draw: number; wave: number; vibe: number; fixed: number; cochlea: number; drumCheck: number};

const Ear: React.FC<{p: EarP; frame: number}> = ({p, frame}) => {
  const t = frame / FPS;
  const dash = (len: number) => ({strokeDasharray: len, strokeDashoffset: len * (1 - p.draw)});
  const vibe = Math.sin(t * Math.PI * 2 * 6) * 3 * p.vibe;
  const waveX = 165 + p.wave * 120;
  const labelOp = interpolate(p.draw, [0.7, 1], [0, 1], clamp);
  return (
    <svg viewBox="0 0 640 560" width="100%" height="100%">
      {/* pinna */}
      <path d="M 118 150 Q 40 190 52 280 Q 62 368 128 396 Q 168 404 166 360 Q 164 320 140 296 Q 118 272 124 240 Q 130 206 162 196 Q 168 160 118 150 Z"
        fill="#F7CFA8" stroke="#C98F5F" strokeWidth={5} opacity={p.draw} />
      {/* canal */}
      <path d="M 160 250 Q 230 236 300 252 L 300 286 Q 230 300 160 288 Z" fill="#F3D9B8" stroke="#C98F5F" strokeWidth={4} opacity={p.draw} />
      {/* sound waves travelling in */}
      {p.wave > 0.02 && [0, 1, 2].map((i) => (
        <path key={i} d={`M ${waveX - i * 26} 238 Q ${waveX - i * 26 + 16} 268 ${waveX - i * 26} 298`}
          fill="none" stroke="#4FA8C9" strokeWidth={6} strokeLinecap="round" opacity={(1 - i * 0.3) * Math.min(1, p.wave * 2)} />
      ))}
      {/* eardrum */}
      <g transform={`translate(${vibe} 0)`}>
        <ellipse cx={312} cy={268} rx={15} ry={58} fill="#F2E3C9" stroke="#C98F5F" strokeWidth={4} opacity={p.draw} />
      </g>
      {/* ossicles: malleus, incus, stapes */}
      <g opacity={p.draw} transform={`translate(${vibe * 0.7} 0)`}>
        <path d="M 318 232 L 340 196" stroke="#E8D9B8" strokeWidth={13} strokeLinecap="round" />
        <circle cx={344} cy={192} r={14} fill="#E8D9B8" stroke="#B89B6E" strokeWidth={3} />
        <path d="M 362 196 L 378 258" stroke="#E8D9B8" strokeWidth={12} strokeLinecap="round" />
        <circle cx={364} cy={192} r={13} fill="#E8D9B8" stroke="#B89B6E" strokeWidth={3} />
      </g>
      {/* stapes (stirrup) */}
      <g opacity={p.draw}>
        <path d="M 384 252 Q 406 240 424 256 L 424 282 Q 406 292 384 282" fill="none"
          stroke={p.fixed > 0.5 ? RED : '#E8D9B8'} strokeWidth={10} />
        <rect x={420} y={250} width={14 + p.fixed * 10} height={42} rx={6}
          fill={p.fixed > 0.5 ? RED : '#E8D9B8'} stroke="#B89B6E" strokeWidth={3} />
        {p.fixed > 0.02 && (
          <g opacity={p.fixed} transform={`translate(430 216) scale(${1.4 - 0.4 * p.fixed})`}>
            <rect x={-16} y={-2} width={32} height={26} rx={6} fill={RED} />
            <path d="M -9 -2 L -9 -12 A 9 9 0 0 1 9 -12 L 9 -2" fill="none" stroke={RED} strokeWidth={6} />
            <circle cx={0} cy={11} r={4.5} fill="#FFF" />
          </g>
        )}
      </g>
      {/* cochlea spiral */}
      <g opacity={p.draw}>
        <path d="M 438 271 L 470 271" stroke="#B89B6E" strokeWidth={6} />
        <path d="M 560 200 A 76 76 0 1 1 484 196 A 56 56 0 1 0 540 232 A 36 36 0 1 1 504 224 A 18 18 0 1 0 522 240"
          fill="none" stroke={p.cochlea > 0.4 ? RED : '#D98A9E'} strokeWidth={17} strokeLinecap="round" />
        {p.cochlea > 0.02 && <circle cx={522} cy={271} r={86} fill="none" stroke={RED} strokeWidth={4} opacity={0.5 * p.cochlea} strokeDasharray="6 10" />}
      </g>
      {/* drum normal check */}
      {p.drumCheck > 0.02 && (
        <g opacity={p.drumCheck} transform="translate(312 356)">
          <circle r={24} fill="#3E9B4F" />
          <path d="M -11 0 L -3 9 L 12 -9" fill="none" stroke="#FFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {/* labels AR + EN */}
      <g opacity={labelOp} fontFamily="ThmanyahSans">
        <text x={196} y={196} fontSize={26} fontWeight={700} fill={MAROON} textAnchor="middle">قناة الأذن</text>
        <text x={196} y={224} fontSize={19} fill="#7A5A3A" textAnchor="middle">Ear canal</text>
        <text x={312} y={404} fontSize={26} fontWeight={700} fill={MAROON} textAnchor="middle">الطبلة</text>
        <text x={312} y={432} fontSize={19} fill="#7A5A3A" textAnchor="middle">Eardrum</text>
        <text x={404} y={160} fontSize={26} fontWeight={700} fill={p.fixed > 0.5 ? RED : MAROON} textAnchor="middle">الركابة</text>
        <text x={404} y={188} fontSize={19} fill="#7A5A3A" textAnchor="middle">Stapes</text>
        <text x={522} y={404} fontSize={26} fontWeight={700} fill={MAROON} textAnchor="middle">الحلزون</text>
        <text x={522} y={432} fontSize={19} fill="#7A5A3A" textAnchor="middle">Cochlea</text>
      </g>
      {/* draw-on guide strokes */}
      <path d="M 118 150 Q 40 190 52 280 Q 62 368 128 396" fill="none" stroke={MAROON} strokeWidth={4} style={dash(520)} opacity={p.draw < 1 ? 0.8 : 0} />
    </svg>
  );
};

const Clinic: React.FC = () => (
  <svg style={{position: 'absolute', inset: 0}} width="1080" height="1920" viewBox="0 0 1080 1920">
    <rect x={0} y={0} width={1080} height={1920} fill="#F6EFE0" />
    <rect x={0} y={0} width={1080} height={1180} fill="#EFE6D2" />
    <rect x={0} y={1180} width={1080} height={740} fill="#E3D3B4" />
    <rect x={0} y={1176} width={1080} height={10} fill="#C9B088" />
    {/* window */}
    <rect x={70} y={300} width={250} height={330} rx={14} fill="#DFF0F7" stroke="#B89B6E" strokeWidth={8} />
    <line x1={195} y1={300} x2={195} y2={630} stroke="#B89B6E" strokeWidth={6} />
    <line x1={70} y1={465} x2={320} y2={465} stroke="#B89B6E" strokeWidth={6} />
    <circle cx={130} cy={370} r={26} fill="#F5D98B" />
    {/* poster with ear glyph */}
    <rect x={770} y={290} width={240} height={300} rx={12} fill="#FFFFFF" stroke="#B89B6E" strokeWidth={7} />
    <path d="M 890 350 Q 830 380 840 450 Q 848 512 898 528 Q 926 532 922 500 Q 918 472 900 454 Q 884 436 890 414 Q 896 390 918 384 Q 922 356 890 350 Z" fill="none" stroke={MAROON} strokeWidth={7} />
    <rect x={800} y={548} width={180} height={12} rx={6} fill="#D9C6A5" />
    {/* wall clock */}
    <circle cx={540} cy={330} r={52} fill="#FFFFFF" stroke="#B89B6E" strokeWidth={7} />
    <line x1={540} y1={330} x2={540} y2={296} stroke={MAROON} strokeWidth={6} strokeLinecap="round" />
    <line x1={540} y1={330} x2={564} y2={344} stroke={MAROON} strokeWidth={6} strokeLinecap="round" />
    {/* plant */}
    <path d="M 120 1180 L 132 1080 L 196 1080 L 208 1180 Z" fill="#B0654A" />
    <path d="M 164 1080 Q 120 1000 84 990 M 164 1080 Q 164 990 150 950 M 164 1080 Q 210 1000 246 992" stroke="#3E9B4F" strokeWidth={10} fill="none" strokeLinecap="round" />
  </svg>
);

const Fork: React.FC<{x: number; y: number; k: number; frame: number; rot?: number}> = ({x, y, k, frame, rot = 0}) => {
  const vib = Math.sin(frame * 2.4) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={k}>
      <path d={`M ${-14 + vib} -64 L -14 6 M ${14 - vib} -64 L 14 6 M -14 6 Q 0 20 14 6`} fill="none" stroke="#8A93A3" strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={14} x2={0} y2={52} stroke="#8A93A3" strokeWidth={9} strokeLinecap="round" />
      <rect x={-16} y={52} width={32} height={12} rx={5} fill="#6E7787" />
    </g>
  );
};

export const DramaC001: React.FC<Props> = (props) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const {lines, words} = props;
  const scene = sceneAt(t, lines);
  const st = sceneStart(scene, lines);
  const lineIdx = scene - 1;
  const speaker = lineIdx >= 0 ? lines[lineIdx].speaker : 0;
  const wt = (line: number, needle: string) => wordTime(words, lines, line, needle);

  const termK = springAt(frame, st, 15, 110);
  const cardK = springAt(frame, st + 0.35, 14, 120);
  const enterDoc = springAt(frame, 0.45, 16, 150);
  const enterPat = springAt(frame, 0.55, 16, 150);
  const enterZaq = springAt(frame, 0.7, 16, 150);
  const coverQ = springAt(frame, 0.65, 12, 140);
  const coverFade = interpolate(t, [lines[0].start - 0.15, lines[0].start + 0.45], [1, 0], clamp);
  const isCTA = scene === 13;
  const isSummary = scene === 12;

  // camera: wide / patient close / doctor close / illustration
  const camMode = lineIdx === 1 || lineIdx === 5 ? 'patient' : lineIdx === 3 || lineIdx === 7 ? 'doctor' : lineIdx === 8 || lineIdx === 9 ? 'ear' : 'wide';
  const camK = springAt(frame, st, 16, 90);
  const cam = camMode === 'patient' ? {s: 1 + 0.32 * camK, x: -120 * camK, y: -190 * camK}
    : camMode === 'doctor' ? {s: 1 + 0.26 * camK, x: -170 * camK, y: -160 * camK}
    : camMode === 'ear' ? {s: 1 - 0.08 * camK, x: 0, y: 30 * camK}
    : {s: 1, x: 0, y: 0};
  const stageOpacity = camMode === 'ear' ? 1 - 0.72 * camK : 1;

  // ear params
  const earIn = camMode === 'ear' ? camK : 0;
  const waveLoop = ((t * 0.55) % 1);
  const earP: EarP = {
    draw: ramp(t, lines[8].start, 1.1),
    wave: lineIdx === 8 || lineIdx === 9 ? waveLoop : 0,
    vibe: lineIdx === 8 ? 1 - ramp(t, wt(8, 'متثبتة'), 0.4) : 0.4,
    fixed: ramp(t, wt(8, 'متثبتة'), 0.45),
    cochlea: ramp(t, wt(9, 'للحلزون'), 0.6),
    drumCheck: lineIdx >= 3 ? ramp(t, wt(3, 'طبيعي'), 0.4) : 0,
  };

  // tuning fork exam (L5)
  const boneK = ramp(t, wt(5, 'العظمي'), 0.5);
  const airK = ramp(t, wt(5, 'الهوائي'), 0.5);
  const weberK = ramp(t, wt(5, 'وويبر'), 0.5);
  const forkK = lineIdx === 4 ? springAt(frame, st + 0.4) : lineIdx === 5 ? 1 : 0;
  const forkPos = lineIdx === 5
    ? weberK > 0.5 ? {x: 470, y: 690, rot: 180} : airK > 0.5 ? {x: 345, y: 800, rot: -90} : {x: 360, y: 800, rot: 0}
    : {x: 695, y: 905, rot: 0};

  const bubbleK = lineIdx === 2 ? springAt(frame, wt(2, 'منيير')) : lineIdx === 3 ? 1 - ramp(t, lines[3].start + 1.2, 0.5) : 0;
  const bubbleX = ramp(t, wt(3, 'منيير'), 0.35);
  const drumInsetK = lineIdx === 3 ? springAt(frame, wt(3, 'الطبل')) : 0;
  const diagStamp = springAt(frame, wt(7, 'تصلب'), 10, 160);
  const mriK = lineIdx === 7 ? springAt(frame, wt(7, 'الرنين')) : 0;
  const famK = lineIdx === 7 ? springAt(frame, wt(7, 'عائلية')) : 0;

  const handEar = lineIdx === 1 ? springAt(frame, st + 0.3) : lineIdx === 5 ? springAt(frame, st + 0.3) * (1 - weberK * 0.6) : 0;
  const patExpr: PatientExpr = lineIdx >= 10 ? 'relieved' : lineIdx === 8 || lineIdx === 9 ? 'listen' : 'worried';
  const docPoseK = springAt(frame, st);

  const sceneCard: [string, string] | null =
    lineIdx === 0 ? props.chips[0] :
    lineIdx === 2 ? props.chips[1] :
    lineIdx === 3 ? props.chips[2] :
    lineIdx === 4 ? props.cards[0] :
    lineIdx === 5 ? props.cards[2] :
    lineIdx === 6 ? props.cards[1] :
    lineIdx === 7 ? props.chips[3] :
    lineIdx === 8 ? props.cards[3] :
    lineIdx === 9 ? ['نقص مختلط', 'حسي عصبي لاحقًا'] :
    lineIdx === 10 ? ['ركابة واقفة', 'والسمع نازل'] : null;
  const summaryCards: [string, string][] = [props.chips[0], props.cards[0], props.cards[2], props.chips[3]];

  const charDim = (active: boolean) => ({
    opacity: active || scene === 0 ? 1 : 0.88,
    filter: active || scene === 0 ? 'none' : 'saturate(0.75)',
  });

  return (
    <AbsoluteFill style={{background: IVORY, fontFamily: 'ThmanyahSans', overflow: 'hidden'}}>
      {/* stage with camera move */}
      <div style={{
        position: 'absolute', inset: 0, opacity: stageOpacity,
        transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, transformOrigin: '50% 46%',
      }}>
        <Clinic />
        {/* patient */}
        <div style={{position: 'absolute', left: 300, top: 620, width: 340, height: 510, opacity: enterPat, transform: `translateY(${(1 - enterPat) * 60}px)`, ...charDim(lineIdx === 1)}}>
          <Patient expr={patExpr} handEar={handEar} active={false} frame={frame} fps={FPS} />
        </div>
        {/* doctor */}
        <div style={{position: 'absolute', right: 30, top: 540, width: 380, height: 570, opacity: enterDoc, transform: `translateX(${(1 - enterDoc) * 160}px)`, ...charDim(speaker === 0 && scene > 0)}}>
          <Doctor expr={DOC_EXPR[Math.max(0, lineIdx)]} pose={DOC_POSE[Math.max(0, lineIdx)]} poseK={docPoseK} active={speaker === 0 && scene > 0} frame={frame} fps={FPS} />
        </div>
        {/* zaqzouq */}
        <div style={{position: 'absolute', left: 30, top: 830, width: 240, height: 360, opacity: enterZaq, transform: `translateX(${(1 - enterZaq) * -140}px)`, ...charDim(speaker === 1)}}>
          <Zaqzouq expr={ZAQ_EXPR[Math.max(0, lineIdx)]} pose={ZAQ_POSE[Math.max(0, lineIdx)]} poseK={docPoseK} active={speaker === 1} frame={frame} fps={FPS} />
        </div>
        {/* tuning fork */}
        {forkK > 0.02 && (
          <svg style={{position: 'absolute', inset: 0}} width="1080" height="1920" viewBox="0 0 1080 1920">
            <Fork x={forkPos.x} y={forkPos.y} k={forkK} frame={frame} rot={forkPos.rot} />
            {weberK > 0.02 && (
              <g opacity={weberK}>
                <path d="M 440 660 Q 400 640 372 668" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" />
                <path d="M 372 668 L 392 650 M 372 668 L 398 672" stroke={RED} strokeWidth={7} strokeLinecap="round" />
              </g>
            )}
          </svg>
        )}
        {/* thought bubble: Meniere guess */}
        {bubbleK > 0.02 && (
          <div style={{position: 'absolute', left: 150, top: 540, width: 300, opacity: bubbleK, transform: `scale(${0.7 + 0.3 * bubbleK})`}}>
            <div style={{
              background: '#FFFFFF', border: `3px solid ${GOLD}`, borderRadius: 60, padding: '20px 26px',
              textAlign: 'center', direction: 'rtl', position: 'relative',
            }}>
              <div style={{fontSize: 52, fontWeight: 700, color: MAROON}}>داء منيير؟</div>
              <svg width="70" height="40" viewBox="0 0 70 40" style={{marginTop: 4}}>
                <path d="M 35 4 A 16 16 0 1 1 20 26 A 10 10 0 1 0 36 18" fill="none" stroke="#4FA8C9" strokeWidth={5} strokeLinecap="round" />
              </svg>
              {bubbleX > 0.02 && (
                <svg width="90" height="90" viewBox="0 0 90 90" style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) scale(${1.5 - 0.5 * bubbleX})`, opacity: bubbleX}}>
                  <circle cx={45} cy={45} r={40} fill="none" stroke={RED} strokeWidth={7} />
                  <path d="M 26 26 L 64 64 M 64 26 L 26 64" stroke={RED} strokeWidth={8} strokeLinecap="round" />
                </svg>
              )}
            </div>
            <div style={{width: 26, height: 26, borderRadius: '50%', background: '#FFFFFF', border: `3px solid ${GOLD}`, margin: '8px auto 0 60px'}} />
          </div>
        )}
        {/* Rinne bars */}
        {lineIdx === 5 && (
          <div style={{position: 'absolute', left: 56, top: 430, width: 250, direction: 'rtl'}}>
            <div style={{fontSize: 34, fontWeight: 700, color: MAROON, marginBottom: 10}}>اختبار رينيه</div>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 26, height: 190}}>
              <div style={{textAlign: 'center'}}>
                <div style={{width: 62, height: 170 * boneK, background: GOLD, borderRadius: '10px 10px 0 0', margin: '0 auto'}} />
                <div style={{fontSize: 30, fontWeight: 700, color: MAROON, marginTop: 8}}>عظمي</div>
              </div>
              <div style={{textAlign: 'center'}}>
                <div style={{width: 62, height: 95 * airK, background: '#7FC4E8', borderRadius: '10px 10px 0 0', margin: '0 auto'}} />
                <div style={{fontSize: 30, fontWeight: 700, color: MAROON, marginTop: 8}}>هوائي</div>
              </div>
            </div>
            {weberK > 0.02 && <div style={{fontSize: 30, fontWeight: 700, color: RED, marginTop: 14, opacity: weberK}}>ويبر ينحرف نحو الأشد (الأيمن)</div>}
          </div>
        )}
        {/* drum inset (L3) */}
        {drumInsetK > 0.02 && (
          <div style={{position: 'absolute', left: 700, top: 330, width: 200, textAlign: 'center', opacity: drumInsetK, transform: `scale(${0.7 + 0.3 * drumInsetK})`}}>
            <svg width="200" height="200" viewBox="0 0 200 200">
              <circle cx={100} cy={100} r={88} fill="#F2E3C9" stroke="#C98F5F" strokeWidth={6} />
              <ellipse cx={100} cy={100} rx={52} ry={66} fill="#FAF0DC" stroke="#C98F5F" strokeWidth={4} />
              <path d="M 100 44 L 100 118" stroke="#C98F5F" strokeWidth={6} strokeLinecap="round" />
              <g transform="translate(152 152)"><circle r={26} fill="#3E9B4F" /><path d="M -12 0 L -3 10 L 13 -10" fill="none" stroke="#FFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></g>
            </svg>
            <div style={{fontSize: 32, fontWeight: 700, color: MAROON, direction: 'rtl'}}>غشاء طبيعي</div>
          </div>
        )}
        {/* L7: MRI + family icons */}
        {lineIdx === 7 && (
          <div style={{position: 'absolute', left: 56, top: 400, width: 250}}>
            <div style={{textAlign: 'center', opacity: mriK, transform: `translateY(${(1 - mriK) * 26}px)`}}>
              <svg width="150" height="150" viewBox="0 0 150 150">
                <circle cx={75} cy={75} r={62} fill="none" stroke="#8A93A3" strokeWidth={14} />
                <circle cx={75} cy={66} r={26} fill="#F7CFA8" stroke="#C98F5F" strokeWidth={4} />
                <path d="M 46 118 Q 75 100 104 118" fill="none" stroke="#C98F5F" strokeWidth={5} />
              </svg>
              <div style={{fontSize: 32, fontWeight: 700, color: MAROON, direction: 'rtl'}}>الرنين المغناطيسي</div>
            </div>
            <div style={{textAlign: 'center', marginTop: 22, opacity: famK, transform: `translateY(${(1 - famK) * 26}px)`}}>
              <svg width="150" height="120" viewBox="0 0 150 120">
                <circle cx={75} cy={24} r={16} fill={MAROON} />
                <path d="M 75 40 L 75 62 M 36 62 L 114 62 M 36 62 L 36 82 M 114 62 L 114 82" stroke={MAROON} strokeWidth={6} />
                <circle cx={36} cy={98} r={15} fill={GOLD} />
                <circle cx={114} cy={98} r={15} fill="#2E7D7B" />
              </svg>
              <div style={{fontSize: 32, fontWeight: 700, color: MAROON, direction: 'rtl'}}>قصة عائلية</div>
            </div>
          </div>
        )}
        {/* diagnosis stamp card (L7) */}
        {lineIdx === 7 && diagStamp > 0.02 && (
          <div style={{position: 'absolute', left: 300, top: 330, width: 480, textAlign: 'center'}}>
            <div style={{
              background: '#FFFFFF', border: `4px solid ${MAROON}`, borderRadius: 26, padding: '26px 20px',
              boxShadow: '0 18px 50px rgba(92,26,36,0.16)', direction: 'rtl',
              transform: `rotate(-3deg) scale(${1.5 - 0.5 * diagStamp})`, opacity: diagStamp,
            }}>
              <div style={{fontSize: 36, fontWeight: 500, color: '#7A5A3A'}}>التشخيص الأرجح</div>
              <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 76, color: MAROON}}>تصلب الركابة</div>
            </div>
          </div>
        )}
        {/* name tags */}
        <NameTag text="المريضة" active={lineIdx === 1} style={{left: 410, top: 1150, opacity: enterPat}} />
        <NameTag text="دكتورة سارة" active={speaker === 0 && scene > 0} style={{right: 90, top: 1120, opacity: enterDoc}} />
        <NameTag text="زقزوق" active={speaker === 1} style={{left: 55, top: 1200, opacity: enterZaq, fontSize: 32, padding: '5px 22px'}} />
        {/* location caption */}
        {lineIdx === 0 && (
          <div style={{position: 'absolute', left: 56, top: 240, padding: '8px 26px', borderRadius: 999, background: MAROON, color: '#FFF3D6', fontSize: 34, fontWeight: 700, direction: 'rtl', opacity: springAt(frame, st + 0.3)}}>
            عيادة الأنف والأذن والحنجرة
          </div>
        )}
      </div>

      {/* ear illustration cut-in */}
      {earIn > 0.02 && (
        <div style={{position: 'absolute', left: 220, top: 360, width: 640, height: 560, opacity: earIn, transform: `scale(${0.9 + 0.1 * earIn})`}}>
          <div style={{background: 'rgba(255,255,255,0.92)', border: `3px solid ${GOLD}`, borderRadius: 34, padding: 18, boxShadow: '0 20px 60px rgba(92,26,36,0.16)'}}>
            <Ear p={earP} frame={frame} />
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
          <div style={{position: 'absolute', inset: 0, background: IVORY, opacity: 0.88}} />
          <CTA k={termK} k2={cardK} />
        </>
      )}
      <Captions props={props} scene={scene} t={t} />
      <ProgressBar />
      <Audio src={staticFile(props.voice)} volume={1} />
    </AbsoluteFill>
  );
};
