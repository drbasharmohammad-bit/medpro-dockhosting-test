import React from 'react';

const SKIN_D = '#F4C79B';
const DARK = '#2A1410';
const MAROON = '#7A2432';
const GOLD = '#C9973F';

const blink = (frame: number, fps: number, phase: number) => {
  const cycle = (frame / fps + phase) % 3.7;
  return cycle < 0.12 ? 0.12 : 1;
};

// 120ms talking cycle (3.6 frames at 30fps)
const mouthTalk = (frame: number, active: boolean) =>
  active ? (Math.sin(frame * 1.745) > -0.2 ? 1 : 0.25) : 0;

export type DocPose = 'idle' | 'point' | 'explain' | 'thinking' | 'celebrate';
export type DocExpr = 'explain' | 'firm' | 'calm' | 'listen' | 'smile';
export type ZaqPose = 'idle' | 'point' | 'surprised' | 'thinking' | 'celebrate';
export type ZaqExpr = 'curious' | 'alarmed' | 'grin' | 'listen' | 'relieved';

/** Doctor (دكتورة ليلى): white coat with maroon accents, hijab, stethoscope.
 *  Point pose raises her LEFT arm toward the knee (she stands on the right). */
export const Doctor: React.FC<{
  expr: DocExpr;
  pose: DocPose;
  poseK: number; // 0..1 spring toward pose
  active: boolean;
  frame: number;
  fps: number;
}> = ({expr, pose, poseK, active, frame, fps}) => {
  const t = frame / fps;
  const bob = Math.sin(t * Math.PI * 2 * 0.45) * 4;
  const bl = blink(frame, fps, 0.4);
  const talk = mouthTalk(frame, active);
  const browY = expr === 'explain' ? -6 : expr === 'firm' ? 3 : 0;
  const browTilt = expr === 'firm' ? 14 : expr === 'explain' ? -6 : 0;
  // left arm (knee side): point = extended toward knee; explain = open hands
  const leftAngle = pose === 'point' ? 105 * poseK : pose === 'explain' ? 52 * poseK : 0;
  // right arm: thinking = hand to chin; celebrate = raised wave; explain = open
  const rightAngle = pose === 'celebrate' ? -(150 + Math.sin(t * Math.PI * 2 * 2.2) * 16) * poseK
    : pose === 'thinking' ? 126 * poseK
    : pose === 'explain' ? -52 * poseK : 0;
  return (
    <svg viewBox="0 0 320 480" width="100%" height="100%" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${bob})`}>
        {/* right arm (celebrate / explain) */}
        <g transform={`rotate(${rightAngle} 258 238)`}>
          <path d="M 246 226 L 288 226 L 298 352 L 258 358 Z" fill="#FFFFFF" stroke="#D8CDBB" strokeWidth={4} />
          <path d="M 246 226 L 288 226 L 290 258 L 248 258 Z" fill={MAROON} opacity={0.85} />
          <circle cx={280} cy={366} r={18} fill={SKIN_D} />
        </g>
        {/* coat body */}
        <path d="M 62 222 C 62 205 84 196 160 196 C 236 196 258 205 258 222 L 272 472 L 48 472 Z"
          fill="#FFFFFF" stroke="#D8CDBB" strokeWidth={4} />
        <path d="M 128 200 L 160 268 L 192 200 L 176 196 L 160 232 L 144 196 Z" fill={MAROON} />
        <path d="M 128 200 L 160 268 L 150 330 L 108 222 Z" fill="#F3EDE0" />
        <path d="M 192 200 L 160 268 L 170 330 L 212 222 Z" fill="#F3EDE0" />
        <rect x={52} y={448} width={216} height={14} fill={MAROON} opacity={0.8} />
        {/* stethoscope */}
        <path d="M 128 210 C 118 258 128 292 158 306 C 184 318 208 310 214 292" fill="none" stroke="#3A3A44" strokeWidth={7} strokeLinecap="round" />
        <circle cx={216} cy={286} r={13} fill={GOLD} stroke="#8A6A28" strokeWidth={3} />
        {/* left arm (pointing arm, knee side) */}
        <g transform={`rotate(${leftAngle} 70 238)`}>
          <path d="M 58 226 L 100 226 L 92 352 L 52 346 Z" fill="#FFFFFF" stroke="#D8CDBB" strokeWidth={4} />
          <path d="M 58 226 L 100 226 L 98 258 L 56 258 Z" fill={MAROON} opacity={0.85} />
          <circle cx={72} cy={362} r={18} fill={SKIN_D} />
          <rect x={66} y={344} width={11} height={28} rx={5} fill={SKIN_D} transform="rotate(14 71 358)" />
        </g>
        {/* hijab */}
        <path d="M 160 14 C 96 14 66 66 68 128 C 69 168 60 196 46 224 C 84 244 236 244 274 224 C 260 196 251 168 252 128 C 254 66 224 14 160 14 Z"
          fill={MAROON} />
        <path d="M 86 74 C 110 44 210 44 234 74 C 210 58 110 58 86 74 Z" fill={GOLD} opacity={0.9} />
        {/* face */}
        <ellipse cx={160} cy={124} rx={60} ry={70} fill={SKIN_D} />
        <ellipse cx={118} cy={148} rx={12} ry={7} fill="#E8907C" opacity={0.4} />
        <ellipse cx={202} cy={148} rx={12} ry={7} fill="#E8907C" opacity={0.4} />
        <path d={`M 122 ${104 + browY} Q 138 ${96 + browY + browTilt * 0.3} 152 ${103 + browY}`} fill="none" stroke={DARK} strokeWidth={5} strokeLinecap="round" />
        <path d={`M 168 ${103 + browY} Q 182 ${96 + browY + browTilt * 0.3} 198 ${104 + browY}`} fill="none" stroke={DARK} strokeWidth={5} strokeLinecap="round" />
        <g transform={`translate(138 120) scale(1 ${bl})`}><ellipse cx={0} cy={0} rx={7.5} ry={10} fill={DARK} /><circle cx={2.5} cy={-3} r={2.4} fill="#FFF" /></g>
        <g transform={`translate(182 120) scale(1 ${bl})`}><ellipse cx={0} cy={0} rx={7.5} ry={10} fill={DARK} /><circle cx={2.5} cy={-3} r={2.4} fill="#FFF" /></g>
        <path d="M 160 126 Q 165 140 159 146" fill="none" stroke="#C98A5E" strokeWidth={3.5} strokeLinecap="round" />
        {talk > 0.1 ? (
          <ellipse cx={160} cy={164} rx={11} ry={4 + 6 * talk} fill="#7A2E2E" />
        ) : expr === 'firm' ? (
          <path d="M 146 166 L 174 166" stroke="#7A2E2E" strokeWidth={4.5} strokeLinecap="round" />
        ) : (
          <path d="M 144 160 Q 160 174 176 160" fill="none" stroke="#7A2E2E" strokeWidth={4.5} strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
};

/** Zaqzouq: small round bird, ivory/gold, curious. Stands on the left;
 *  point pose extends his RIGHT wing toward the knee. */
export const Zaqzouq: React.FC<{
  expr: ZaqExpr;
  pose: ZaqPose;
  poseK: number;
  active: boolean;
  frame: number;
  fps: number;
}> = ({expr, pose, poseK, active, frame, fps}) => {
  const t = frame / fps;
  const hop = pose === 'celebrate' ? Math.abs(Math.sin(t * Math.PI * 2 * 1.6)) * -14 * poseK : 0;
  const bob = Math.sin(t * Math.PI * 2 * 0.45 + 1.3) * 4 + hop;
  const bl = blink(frame, fps, 1.9);
  const talk = mouthTalk(frame, active);
  const tilt = expr === 'curious' || pose === 'thinking' ? 7 : 0;
  const wingR = pose === 'point' ? -72 * poseK : pose === 'surprised' ? -118 * poseK
    : pose === 'celebrate' ? -(118 + Math.sin(t * Math.PI * 2 * 2.4) * 14) * poseK
    : pose === 'thinking' ? -38 * poseK : 0;
  const wingL = pose === 'surprised' ? 118 * poseK : pose === 'celebrate' ? (118 + Math.sin(t * Math.PI * 2 * 2.4 + 1) * 14) * poseK : 0;
  const browY = expr === 'alarmed' ? -9 : expr === 'curious' ? -5 : 0;
  const beakOpen = talk > 0.1 ? 4 + 7 * talk : expr === 'alarmed' ? 9 : 1.5;
  return (
    <svg viewBox="0 0 320 480" width="100%" height="100%" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${bob})`}>
        {/* tail */}
        <path d="M 84 392 L 40 440 L 66 446 L 52 462 L 96 452 Z" fill="#B9832C" />
        {/* legs + feet */}
        <path d="M 138 428 L 138 458 M 182 428 L 182 458" stroke="#C98F33" strokeWidth={7} strokeLinecap="round" />
        <path d="M 122 462 L 154 462 M 166 462 L 198 462" stroke="#C98F33" strokeWidth={7} strokeLinecap="round" />
        {/* left wing */}
        <g transform={`rotate(${wingL} 92 300)`}>
          <path d="M 96 268 C 58 282 44 330 58 372 C 76 358 96 330 102 300 Z" fill="#D9A441" stroke="#A87424" strokeWidth={4} />
        </g>
        {/* body: round ivory bird */}
        <ellipse cx={160} cy={318} rx={104} ry={118} fill="#FFF6E5" stroke="#D8C9A8" strokeWidth={4} />
        <ellipse cx={160} cy={352} rx={66} ry={74} fill="#F7DFA8" />
        {/* head */}
        <g transform={`rotate(${tilt} 160 200)`}>
          <circle cx={160} cy={168} r={84} fill="#FFF6E5" stroke="#D8C9A8" strokeWidth={4} />
          {/* crest */}
          <path d="M 138 92 C 132 62 146 44 158 56 C 158 38 172 30 178 46 C 188 34 200 44 194 62 C 206 70 204 88 196 96 C 178 82 156 82 138 92 Z" fill={GOLD} />
          {/* cheeks */}
          <ellipse cx={104} cy={190} rx={14} ry={9} fill="#E8907C" opacity={0.45} />
          <ellipse cx={216} cy={190} rx={14} ry={9} fill="#E8907C" opacity={0.45} />
          {/* brows */}
          <path d={`M 112 ${140 + browY} Q 128 ${131 + browY} 144 ${138 + browY}`} fill="none" stroke={DARK} strokeWidth={5.5} strokeLinecap="round" />
          <path d={`M 176 ${expr === 'curious' ? 132 : 138 + browY} Q 192 ${expr === 'curious' ? 124 : 131 + browY} 208 ${expr === 'curious' ? 133 : 140 + browY}`} fill="none" stroke={DARK} strokeWidth={5.5} strokeLinecap="round" />
          {/* eyes */}
          <g transform={`translate(130 158) scale(1 ${bl})`}>
            <ellipse cx={0} cy={0} rx={expr === 'alarmed' ? 11 : 9} ry={expr === 'alarmed' ? 15 : 12} fill={DARK} />
            <circle cx={3} cy={-4} r={3} fill="#FFF" />
          </g>
          <g transform={`translate(190 158) scale(1 ${bl})`}>
            <ellipse cx={0} cy={0} rx={expr === 'alarmed' ? 11 : 9} ry={expr === 'alarmed' ? 15 : 12} fill={DARK} />
            <circle cx={3} cy={-4} r={3} fill="#FFF" />
          </g>
          {/* beak */}
          <path d={`M 138 182 L 182 182 L 160 ${196 + beakOpen} Z`} fill="#E8A33D" stroke="#B97A1E" strokeWidth={3} strokeLinejoin="round" />
          <path d={`M 146 184 L 174 184 L 160 ${192 + beakOpen * 0.7} Z`} fill="#C97F22" />
        </g>
        {/* right wing (pointing wing, knee side) */}
        <g transform={`rotate(${wingR} 228 300)`}>
          <path d="M 224 268 C 262 282 276 330 262 372 C 244 358 224 330 218 300 Z" fill="#D9A441" stroke="#A87424" strokeWidth={4} />
        </g>
      </g>
    </svg>
  );
};

export type PatientExpr = 'worried' | 'listen' | 'relieved' | 'neutral';

/** Seated patient (drama cast): chair, teal dress, hand-to-ear pose, worried->relieved. */
export const Patient: React.FC<{expr: PatientExpr; handEar: number; handKnee?: number; active: boolean; frame: number; fps: number}> = ({expr, handEar, handKnee = 0, active, frame, fps}) => {
  const t = frame / fps;
  const bob = Math.sin(t * Math.PI * 2 * 0.4) * 3;
  const talk = active ? Math.abs(Math.sin(frame * 1.745)) : 0;
  const mouthOpen = 2 + 7 * talk;
  const brows = expr === 'worried'
    ? <><path d="M 116 150 L 140 142" stroke="#3A2A20" strokeWidth={6} strokeLinecap="round" /><path d="M 204 150 L 180 142" stroke="#3A2A20" strokeWidth={6} strokeLinecap="round" /></>
    : <><path d="M 116 144 L 142 140" stroke="#3A2A20" strokeWidth={5} strokeLinecap="round" /><path d="M 204 144 L 178 140" stroke="#3A2A20" strokeWidth={5} strokeLinecap="round" /></>;
  const mouth = expr === 'relieved'
    ? <path d="M 138 196 Q 160 214 182 196" fill="none" stroke="#8A3B2E" strokeWidth={6} strokeLinecap="round" />
    : expr === 'worried'
      ? <path d="M 140 206 Q 160 194 180 206" fill="none" stroke="#8A3B2E" strokeWidth={5} strokeLinecap="round" />
      : <ellipse cx={160} cy={200} rx={11} ry={mouthOpen} fill="#8A3B2E" />;
  // right arm (screen-left, her right): raised to ear when handEar=1
  const armAngle = 118 * handEar + 38 * handKnee;
  return (
    <svg viewBox="0 0 320 480" width="100%" height="100%" style={{overflow: 'visible'}}>
      {/* chair */}
      <rect x={52} y={196} width={216} height={196} rx={26} fill="#D9C6A5" stroke="#B89B6E" strokeWidth={5} />
      <rect x={40} y={380} width={240} height={34} rx={16} fill="#C9B088" stroke="#B89B6E" strokeWidth={5} />
      <rect x={64} y={414} width={22} height={58} fill="#B89B6E" />
      <rect x={234} y={414} width={22} height={58} fill="#B89B6E" />
      <g transform={`translate(0 ${bob})`}>
        {/* dress torso */}
        <path d="M 104 392 L 118 248 Q 160 230 202 248 L 216 392 Z" fill="#2E7D7B" stroke="#1F5C5A" strokeWidth={4} />
        <path d="M 118 248 Q 160 230 202 248 L 198 282 Q 160 268 122 282 Z" fill="#35948F" />
        {/* left arm in lap */}
        <path d="M 208 262 Q 226 322 196 356" fill="none" stroke="#2E7D7B" strokeWidth={30} strokeLinecap="round" />
        <circle cx={192} cy={360} r={15} fill="#F2C49B" />
        {/* right arm: lap -> ear */}
        <g transform={`rotate(${armAngle} 112 262)`}>
          <path d="M 112 262 Q 92 322 124 354" fill="none" stroke="#2E7D7B" strokeWidth={30} strokeLinecap="round" />
          <circle cx={128} cy={358} r={15} fill="#F2C49B" />
        </g>
        {/* neck + head */}
        <rect x={146} y={200} width={28} height={36} fill="#F2C49B" />
        <ellipse cx={160} cy={158} rx={56} ry={62} fill="#F7CFa8" />
        {/* hair + bun */}
        <path d="M 102 158 Q 100 92 160 88 Q 220 92 218 158 Q 214 116 160 112 Q 106 116 102 158 Z" fill="#4A2E22" />
        <circle cx={160} cy={82} r={20} fill="#4A2E22" />
        {/* ears */}
        <ellipse cx={103} cy={168} rx={10} ry={15} fill="#F2C49B" />
        <ellipse cx={217} cy={168} rx={10} ry={15} fill="#F2C49B" />
        {brows}
        <circle cx={132} cy={164} r={6.5} fill="#2A1D16" />
        <circle cx={188} cy={164} r={6.5} fill="#2A1D16" />
        <ellipse cx={122} cy={186} rx={11} ry={6} fill="#F0A58E" opacity={0.6} />
        <ellipse cx={198} cy={186} rx={11} ry={6} fill="#F0A58E" opacity={0.6} />
        {mouth}
      </g>
    </svg>
  );
};

/** دكتور ميدبرو — male doctor, same pose system as Doctor. */
export const DoctorMale: React.FC<{expr: DocExpr; pose: DocPose; poseK: number; active: boolean; frame: number; fps: number}> = ({expr, pose, poseK, active, frame, fps}) => {
  const t = frame / fps;
  const bob = Math.sin(t * Math.PI * 2 * 0.45) * 4;
  const talk = active ? Math.abs(Math.sin(frame * 1.745)) : 0;
  const mouthOpen = 2 + 7 * talk;
  const leftAngle = pose === 'point' ? 105 * poseK : pose === 'explain' ? 52 * poseK : 0;
  const rightAngle = pose === 'celebrate' ? -(150 + Math.sin(t * Math.PI * 2 * 2.2) * 16) * poseK
    : pose === 'thinking' ? 126 * poseK
    : pose === 'explain' ? -52 * poseK : 0;
  const brows = expr === 'firm'
    ? <><path d="M 108 148 L 140 156" stroke="#2A1D16" strokeWidth={7} strokeLinecap="round" /><path d="M 212 148 L 180 156" stroke="#2A1D16" strokeWidth={7} strokeLinecap="round" /></>
    : <><path d="M 108 146 L 140 142" stroke="#2A1D16" strokeWidth={6} strokeLinecap="round" /><path d="M 212 146 L 180 142" stroke="#2A1D16" strokeWidth={6} strokeLinecap="round" /></>;
  const mouth = expr === 'smile'
    ? <path d="M 136 202 Q 160 220 184 202" fill="none" stroke="#8A3B2E" strokeWidth={6} strokeLinecap="round" />
    : <ellipse cx={160} cy={204} rx={12} ry={mouthOpen} fill="#8A3B2E" />;
  return (
    <svg viewBox="0 0 320 480" width="100%" height="100%" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${bob})`}>
        {/* coat */}
        <path d="M 84 470 L 96 250 Q 160 232 224 250 L 236 470 Z" fill="#FFFFFF" stroke="#D8CFBE" strokeWidth={4} />
        <path d="M 160 244 L 160 470" stroke="#D8CFBE" strokeWidth={4} />
        <path d="M 128 250 L 160 300 L 192 250 L 176 244 L 160 268 L 144 244 Z" fill="#5C1A24" />
        <rect x={84} y={438} width={152} height={14} fill="#5C1A24" />
        {/* stethoscope */}
        <path d="M 132 262 Q 128 316 158 330 Q 190 316 188 262" fill="none" stroke="#3A3A44" strokeWidth={7} />
        <circle cx={196} cy={336} r={13} fill="#C9973F" stroke="#8A6A28" strokeWidth={3} />
        {/* left arm (knee side) */}
        <g transform={`rotate(${leftAngle} 100 262)`}>
          <path d="M 100 262 Q 84 330 96 386" fill="none" stroke="#FFFFFF" strokeWidth={34} strokeLinecap="round" />
          <path d="M 100 262 Q 84 330 96 386" fill="none" stroke="#D8CFBE" strokeWidth={34} strokeLinecap="round" opacity={0.35} />
          <circle cx={98} cy={392} r={16} fill="#E8B89A" />
        </g>
        {/* right arm */}
        <g transform={`rotate(${rightAngle} 220 262)`}>
          <path d="M 220 262 Q 236 330 224 386" fill="none" stroke="#FFFFFF" strokeWidth={34} strokeLinecap="round" />
          <circle cx={222} cy={392} r={16} fill="#E8B89A" />
        </g>
        {/* neck + head */}
        <rect x={146} y={204} width={28} height={38} fill="#E8B89A" />
        <ellipse cx={160} cy={156} rx={58} ry={64} fill="#F0C09A" />
        {/* hair */}
        <path d="M 100 150 Q 98 84 160 80 Q 222 84 220 150 Q 216 108 160 104 Q 104 108 100 150 Z" fill="#2E2019" />
        {/* light beard */}
        <path d="M 112 186 Q 160 236 208 186 Q 204 224 160 228 Q 116 224 112 186 Z" fill="#3A2A20" opacity={0.85} />
        {brows}
        <circle cx={130} cy={164} r={6.5} fill="#2A1D16" />
        <circle cx={190} cy={164} r={6.5} fill="#2A1D16" />
        {mouth}
      </g>
    </svg>
  );
};
