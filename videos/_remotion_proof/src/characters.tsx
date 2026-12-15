import React from 'react';

const SKIN_D = '#F4C79B';
const SKIN_Z = '#F0B98A';
const DARK = '#2A1410';
const MAROON = '#7A2432';
const GOLD = '#C9973F';

const blink = (frame: number, fps: number, phase: number) => {
  const cycle = (frame / fps + phase) % 3.7;
  return cycle < 0.12 ? 0.12 : 1;
};

const mouthTalk = (frame: number, active: boolean) =>
  active ? (Math.sin(frame * 0.85) > -0.2 ? 1 : 0.25) : 0;

type DocExpr = 'explain' | 'firm' | 'calm' | 'listen' | 'smile';
type ZaqExpr = 'curious' | 'alarmed' | 'grin' | 'listen' | 'relieved';

export const Doctor: React.FC<{
  expr: DocExpr;
  active: boolean;
  frame: number;
  fps: number;
  gesture: number; // 0..1 pointing arm raise
  wave?: number; // 0..1
}> = ({expr, active, frame, fps, gesture, wave = 0}) => {
  const t = frame / fps;
  const bob = Math.sin(t * Math.PI * 2 * 0.45) * 4;
  const bl = blink(frame, fps, 0.4);
  const talk = mouthTalk(frame, active);
  const armAngle = -gesture * 58 - wave * (38 + Math.sin(t * Math.PI * 2 * 2.2) * 14);
  const browY = expr === 'explain' ? -6 : expr === 'firm' ? 3 : 0;
  const browTilt = expr === 'firm' ? 14 : expr === 'explain' ? -6 : 0;
  return (
    <svg viewBox="0 0 320 480" width="100%" height="100%">
      <g transform={`translate(0 ${bob})`}>
        {/* pointing arm (behind coat edge, rotates at shoulder) */}
        <g transform={`rotate(${armAngle} 258 238)`}>
          <path d="M 246 226 L 288 226 L 298 352 L 258 358 Z" fill="#FFFFFF" stroke="#D8CDBB" strokeWidth={4} />
          <circle cx={280} cy={366} r={18} fill={SKIN_D} />
          <rect x={274} y={350} width={11} height={28} rx={5} fill={SKIN_D} transform="rotate(-18 279 364)" />
        </g>
        {/* coat body */}
        <path d="M 62 222 C 62 205 84 196 160 196 C 236 196 258 205 258 222 L 272 472 L 48 472 Z"
          fill="#FFFFFF" stroke="#D8CDBB" strokeWidth={4} />
        <path d="M 128 200 L 160 268 L 192 200 L 176 196 L 160 232 L 144 196 Z" fill={MAROON} />
        <path d="M 128 200 L 160 268 L 150 330 L 108 222 Z" fill="#F3EDE0" />
        <path d="M 192 200 L 160 268 L 170 330 L 212 222 Z" fill="#F3EDE0" />
        {/* stethoscope */}
        <path d="M 128 210 C 118 258 128 292 158 306 C 184 318 208 310 214 292" fill="none" stroke="#3A3A44" strokeWidth={7} strokeLinecap="round" />
        <circle cx={216} cy={286} r={13} fill={GOLD} stroke="#8A6A28" strokeWidth={3} />
        {/* resting arm */}
        <path d="M 74 226 L 44 330 L 72 340 L 92 250 Z" fill="#FFFFFF" stroke="#D8CDBB" strokeWidth={4} />
        <circle cx={56} cy={346} r={15} fill={SKIN_D} />
        {/* hijab */}
        <path d="M 160 14 C 96 14 66 66 68 128 C 69 168 60 196 46 224 C 84 244 236 244 274 224 C 260 196 251 168 252 128 C 254 66 224 14 160 14 Z"
          fill={MAROON} />
        <path d="M 86 74 C 110 44 210 44 234 74 C 210 58 110 58 86 74 Z" fill={GOLD} opacity={0.9} />
        {/* face */}
        <ellipse cx={160} cy={124} rx={60} ry={70} fill={SKIN_D} />
        <ellipse cx={118} cy={148} rx={12} ry={7} fill="#E8907C" opacity={0.4} />
        <ellipse cx={202} cy={148} rx={12} ry={7} fill="#E8907C" opacity={0.4} />
        {/* brows */}
        <path d={`M 122 ${104 + browY} Q 138 ${96 + browY + browTilt * 0.3} 152 ${103 + browY}`} fill="none" stroke={DARK} strokeWidth={5} strokeLinecap="round" />
        <path d={`M 168 ${103 + browY} Q 182 ${96 + browY + browTilt * 0.3} 198 ${104 + browY}`} fill="none" stroke={DARK} strokeWidth={5} strokeLinecap="round" />
        {/* eyes */}
        <g transform={`translate(138 120) scale(1 ${bl})`}><ellipse cx={0} cy={0} rx={7.5} ry={10} fill={DARK} /><circle cx={2.5} cy={-3} r={2.4} fill="#FFF" /></g>
        <g transform={`translate(182 120) scale(1 ${bl})`}><ellipse cx={0} cy={0} rx={7.5} ry={10} fill={DARK} /><circle cx={2.5} cy={-3} r={2.4} fill="#FFF" /></g>
        <path d="M 160 126 Q 165 140 159 146" fill="none" stroke="#C98A5E" strokeWidth={3.5} strokeLinecap="round" />
        {/* mouth */}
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

export const Zaqzouq: React.FC<{
  expr: ZaqExpr;
  active: boolean;
  frame: number;
  fps: number;
  handsUp: number; // 0..1
  wave?: number;
}> = ({expr, active, frame, fps, handsUp, wave = 0}) => {
  const t = frame / fps;
  const bob = Math.sin(t * Math.PI * 2 * 0.45 + 1.3) * 4;
  const bl = blink(frame, fps, 1.9);
  const talk = mouthTalk(frame, active);
  const tilt = expr === 'curious' ? 6 : 0;
  const armL = -handsUp * 105 - wave * (120 + Math.sin(t * Math.PI * 2 * 2.4) * 16);
  const armR = handsUp * 105;
  const browY = expr === 'alarmed' ? -9 : expr === 'curious' ? -5 : 0;
  return (
    <svg viewBox="0 0 320 480" width="100%" height="100%">
      <g transform={`translate(0 ${bob})`}>
        {/* arms */}
        <g transform={`rotate(${armL} 66 240)`}>
          <path d="M 52 228 L 86 232 L 78 336 L 46 330 Z" fill="#C98F33" stroke="#A87424" strokeWidth={4} />
          <circle cx={62} cy={344} r={15} fill={SKIN_Z} />
        </g>
        <g transform={`rotate(${armR} 254 240)`}>
          <path d="M 234 232 L 268 228 L 274 330 L 242 336 Z" fill="#C98F33" stroke="#A87424" strokeWidth={4} />
          <circle cx={258} cy={344} r={15} fill={SKIN_Z} />
        </g>
        {/* hoodie body */}
        <path d="M 66 228 C 66 208 92 198 160 198 C 228 198 254 208 254 228 L 262 472 L 58 472 Z"
          fill="#D9A441" stroke="#A87424" strokeWidth={4} />
        <path d="M 118 202 C 130 226 190 226 202 202 L 190 196 C 178 210 142 210 130 196 Z" fill="#B9832C" />
        <path d="M 146 224 L 142 262 M 174 224 L 178 262" stroke="#8A5F1C" strokeWidth={5} strokeLinecap="round" />
        <rect x={118} y={392} width={84} height={52} rx={12} fill="#C98F33" stroke="#A87424" strokeWidth={3.5} />
        {/* head group */}
        <g transform={`rotate(${tilt} 160 190)`}>
          <ellipse cx={160} cy={128} rx={63} ry={70} fill={SKIN_Z} />
          {/* hair */}
          <path d="M 96 116 C 90 62 118 34 140 44 L 136 26 L 158 40 L 166 20 L 180 40 L 204 26 L 198 46 C 222 56 230 88 224 118 C 214 92 196 78 160 78 C 124 78 106 92 96 116 Z" fill="#3A2418" />
          <ellipse cx={116} cy={152} rx={12} ry={7} fill="#E8907C" opacity={0.35} />
          <ellipse cx={204} cy={152} rx={12} ry={7} fill="#E8907C" opacity={0.35} />
          {/* brows */}
          <path d={`M 118 ${106 + browY} Q 134 ${97 + browY} 150 ${104 + browY}`} fill="none" stroke={DARK} strokeWidth={5.5} strokeLinecap="round" />
          <path d={`M 170 ${expr === 'curious' ? 98 : 104 + browY} Q 186 ${expr === 'curious' ? 90 : 97 + browY} 202 ${expr === 'curious' ? 99 : 106 + browY}`} fill="none" stroke={DARK} strokeWidth={5.5} strokeLinecap="round" />
          {/* eyes */}
          <g transform={`translate(136 124) scale(1 ${bl})`}>
            <ellipse cx={0} cy={0} rx={expr === 'alarmed' ? 10.5 : 8.5} ry={expr === 'alarmed' ? 14 : 11.5} fill={DARK} />
            <circle cx={3} cy={-4} r={2.8} fill="#FFF" />
          </g>
          <g transform={`translate(184 124) scale(1 ${bl})`}>
            <ellipse cx={0} cy={0} rx={expr === 'alarmed' ? 10.5 : 8.5} ry={expr === 'alarmed' ? 14 : 11.5} fill={DARK} />
            <circle cx={3} cy={-4} r={2.8} fill="#FFF" />
          </g>
          <path d="M 160 130 Q 166 144 159 150" fill="none" stroke="#C98A5E" strokeWidth={3.5} strokeLinecap="round" />
          {/* mouth */}
          {expr === 'alarmed' && talk <= 0.1 ? (
            <ellipse cx={160} cy={168} rx={10} ry={13} fill="#7A2E2E" />
          ) : talk > 0.1 ? (
            <ellipse cx={160} cy={166} rx={12} ry={4 + 6 * talk} fill="#7A2E2E" />
          ) : expr === 'grin' ? (
            <g>
              <path d="M 138 158 Q 160 180 182 158 Q 160 168 138 158 Z" fill="#7A2E2E" />
              <path d="M 142 160 Q 160 170 178 160 L 176 166 Q 160 174 144 166 Z" fill="#FFF" />
            </g>
          ) : (
            <path d="M 144 162 Q 160 176 176 162" fill="none" stroke="#7A2E2E" strokeWidth={4.5} strokeLinecap="round" />
          )}
        </g>
      </g>
    </svg>
  );
};
