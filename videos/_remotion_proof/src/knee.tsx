import React from 'react';

export type KneeParams = {
  draw: number; // 0..1 cover draw-on
  effusion: number; // blood in joint
  aclGlow: number;
  aclDraw: number; // ACL stroke draw-on synced to its spoken name
  fragmentLift: number; // bone avulsion fragment lifted
  tearOpen: number; // ACL mid-substance tear
  drawerShift: number; // tibia translates forward
  meniscusGlow: number;
  collateralGlow: number;
  stampX: number; // red X stamp over fragment claim
  clockPulse: number;
};

const BONE = '#F4E4C4';
const BONE_DARK = '#E7CD9C';
const STROKE = '#8A5A33';
const CART = '#BCD8CF';
const MAROON = '#5C1A24';
const GOLD = '#C9973F';
const RED = '#C0392B';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Sagittal knee illustration, facing left (patella = front).
 * viewBox 0 0 640 780.
 */
export const Knee: React.FC<{p: KneeParams; frame: number; fps: number}> = ({p, frame, fps}) => {
  const t = frame / fps;
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.9);
  const dash = (draw: number) => ({
    strokeDasharray: 100,
    strokeDashoffset: 100 * (1 - Math.min(1, Math.max(0, draw))),
  });
  const fillOp = Math.min(1, Math.max(0, (p.draw - 0.25) / 0.75));
  const aclFill = p.aclGlow > 0.5 ? '#D64541' : GOLD;
  const fragTx = -34 * p.fragmentLift;
  const fragTy = -42 * p.fragmentLift;
  const fragRot = -16 * p.fragmentLift;
  const tibiaTx = -30 * p.drawerShift;
  const tearGap = 16 * p.tearOpen;
  const labelOp = Math.min(1, Math.max(0, (p.draw - 0.55) / 0.45));

  return (
    <svg viewBox="0 0 640 780" width="100%" height="100%">
      {/* ---------- effusion (behind bones' front, inside joint) ---------- */}
      <g opacity={p.effusion}>
        <ellipse cx={318} cy={416} rx={118} ry={30} fill={RED} opacity={0.34} />
        <ellipse cx={252} cy={352} rx={58} ry={42} fill={RED} opacity={0.28} />
        <ellipse cx={318} cy={416} rx={118 + pulse * 6} ry={30} fill="none" stroke={RED} strokeWidth={3} opacity={0.35 * pulse} />
      </g>

      {/* ---------- femur ---------- */}
      <path
        d="M 268 28 L 372 28 L 380 190 C 384 250 420 285 428 330 C 434 368 414 392 378 394 C 348 396 330 378 318 362 C 306 378 288 396 258 394 C 222 392 202 368 208 330 C 216 285 252 250 256 190 Z"
        fill={BONE} fillOpacity={fillOp} stroke={STROKE} strokeWidth={5} strokeLinejoin="round"
        pathLength={100} {...dash(p.draw)}
      />
      <path d="M 300 60 L 306 300" stroke={BONE_DARK} strokeWidth={10} strokeLinecap="round" opacity={0.5 * fillOp} />
      {/* femur cartilage */}
      <path d="M 214 352 C 240 386 286 392 318 366 C 350 392 396 386 422 352 C 428 378 410 394 378 396 C 348 398 330 380 318 364 C 306 380 288 398 258 396 C 226 394 208 378 214 352 Z"
        fill={CART} opacity={0.85 * fillOp} />

      {/* ---------- tibia group (drawer translation) ---------- */}
      <g transform={`translate(${tibiaTx} 0)`}>
        <path
          d="M 212 448 C 212 432 228 424 252 424 L 384 424 C 408 424 424 432 424 448 L 418 520 C 412 590 398 660 390 748 L 252 748 C 244 660 230 590 224 520 Z"
          fill={BONE} fillOpacity={fillOp} stroke={STROKE} strokeWidth={5} strokeLinejoin="round"
          pathLength={100} {...dash(p.draw)}
        />
        <path d="M 310 470 L 306 700" stroke={BONE_DARK} strokeWidth={10} strokeLinecap="round" opacity={0.5 * fillOp} />
        {/* plateau cartilage */}
        <path d="M 222 436 L 414 436 L 414 448 L 222 448 Z" fill={CART} opacity={0.9 * fillOp} />
        {/* fibula head */}
        <ellipse cx={432} cy={486} rx={20} ry={30} fill={BONE} fillOpacity={fillOp} stroke={STROKE} strokeWidth={4}
          pathLength={100} {...dash(p.draw)} />
        {/* meniscus wedges (desaturate when another structure is the single highlight) */}
        <path d="M 232 424 L 288 424 L 258 444 Z" fill={p.meniscusGlow > 0.4 ? '#E8A33D' : '#9FB8C8'}
          stroke={STROKE} strokeWidth={3} opacity={fillOp * (p.aclGlow > 0.6 && p.meniscusGlow <= 0.4 ? 0.55 : 1)} />
        <path d="M 348 424 L 404 424 L 378 444 Z" fill={p.meniscusGlow > 0.4 ? '#E8A33D' : '#9FB8C8'}
          stroke={STROKE} strokeWidth={3} opacity={fillOp * (p.aclGlow > 0.6 && p.meniscusGlow <= 0.4 ? 0.55 : 1)} />
        {/* bone fragment at ACL tibial foot */}
        <g transform={`translate(${fragTx} ${fragTy}) rotate(${fragRot} 282 446)`}>
          <path d="M 266 436 L 298 438 L 294 456 L 270 454 Z" fill="#EFD9AC" stroke={STROKE} strokeWidth={3.5} opacity={fillOp} />
        </g>
        {p.fragmentLift > 0.15 && (
          <path d="M 262 420 C 250 405 244 392 246 378" fill="none" stroke={RED} strokeWidth={4}
            strokeLinecap="round" strokeDasharray="2 9" opacity={p.fragmentLift} />
        )}
      </g>

      {/* ---------- patella ---------- */}
      <ellipse cx={206} cy={398} rx={33} ry={54} transform="rotate(8 206 398)"
        fill={BONE} fillOpacity={fillOp} stroke={STROKE} strokeWidth={5}
        pathLength={100} {...dash(p.draw)} />
      <path d="M 206 448 L 262 470" stroke={STROKE} strokeWidth={7} strokeLinecap="round" opacity={0.55 * fillOp} />

      {/* ---------- PCL (behind, muted; desaturates under ACL highlight) ---------- */}
      <path d="M 296 356 L 318 362 L 384 452 L 362 458 Z" fill="#B98A94"
        opacity={fillOp * (p.aclGlow > 0.6 ? 0.45 : 0.75)} />

      {/* ---------- ACL ---------- */}
      {p.aclGlow > 0.05 && (
        <ellipse cx={312} cy={404} rx={52} ry={66} fill="#E74C3C" opacity={0.22 * p.aclGlow * (0.6 + 0.4 * pulse)} />
      )}
      {/* draw-on stroke synced to the spoken word «المتصالب» */}
      {p.aclDraw > 0.01 && p.aclDraw < 0.99 && (
        <path d="M 340 358 L 290 446" fill="none" stroke="#E74C3C" strokeWidth={30} strokeLinecap="round"
          pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - p.aclDraw)} opacity={0.85} />
      )}
      {p.tearOpen < 0.5 ? (
        <path d="M 326 354 L 354 362 L 304 450 L 276 444 Z" fill={aclFill} stroke={MAROON} strokeWidth={3.5}
          strokeLinejoin="round" opacity={fillOp} />
      ) : (
        <g opacity={fillOp}>
          <path d={`M 326 354 L 354 362 L ${338 - tearGap * 0.3} ${402 - tearGap} L 322 398 L 314 404 L ${306 - tearGap * 0.2} ${396 - tearGap} Z`}
            fill={aclFill} stroke={MAROON} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M ${318 - tearGap * 0.2} ${410 + tearGap} L 308 416 L 300 410 L ${292 - tearGap * 0.3} ${418 + tearGap} L 304 450 L 276 444 Z`}
            fill={aclFill} stroke={MAROON} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M 300 ${404 + tearGap * 0.4} l 8 -6 l 8 7 l 8 -6`} fill="none" stroke={RED} strokeWidth={4}
            strokeLinecap="round" opacity={p.tearOpen} />
        </g>
      )}

      {/* ---------- collateral band (posterior side) ---------- */}
      <path d="M 414 312 C 428 360 430 420 424 478" fill="none"
        stroke={p.collateralGlow > 0.4 ? '#E8A33D' : '#B98A94'} strokeWidth={13}
        strokeLinecap="round" opacity={fillOp * (0.35 + 0.65 * p.collateralGlow)} />

      {/* ---------- drawer arrow (anterior side, pointing left) ---------- */}
      {p.drawerShift > 0.05 && (
        <g opacity={p.drawerShift}>
          <line x1={216} y1={478} x2={146} y2={478} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          <path d="M 146 478 L 176 458 L 176 498 Z" fill={RED} />
          <text x={22} y={446} fontFamily="ThmanyahSans" fontWeight={700} fontSize={27} fill={RED}>انزياح أمامي</text>
        </g>
      )}

      {/* ---------- X stamp over fragment claim ---------- */}
      {p.stampX > 0.05 && (
        <g opacity={p.stampX} transform={`translate(238 372) scale(${0.6 + 0.4 * p.stampX}) rotate(-8)`}>
          <circle cx={0} cy={0} r={44} fill="none" stroke={RED} strokeWidth={7} />
          <path d="M -24 -24 L 24 24 M 24 -24 L -24 24" stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </g>
      )}

      {/* ---------- clock urgency ---------- */}
      {p.clockPulse > 0.05 && (
        <g opacity={p.clockPulse} transform={`translate(492 300) scale(${1 + 0.07 * pulse})`}>
          <circle cx={0} cy={0} r={40} fill="#FFF7E8" stroke={MAROON} strokeWidth={5} />
          <path d="M 0 0 L 0 -24 M 0 0 L 16 8" stroke={MAROON} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}

      {/* ---------- labels: Arabic + English, leader to the exact part ---------- */}
      <g fontFamily="ThmanyahSans" fontWeight={700} fontSize={25} fill={MAROON} opacity={labelOp}>
        <text x={446} y={150}>عظم الفخذ · Femur</text>
        <line x1={442} y1={142} x2={384} y2={150} stroke={MAROON} strokeWidth={2.5} opacity={0.6} />
        <text x={446} y={636}>عظم الساق · Tibia</text>
        <line x1={442} y1={628} x2={392} y2={620} stroke={MAROON} strokeWidth={2.5} opacity={0.6} />
        <text x={14} y={322}>الرضفة · Patella</text>
        <line x1={150} y1={330} x2={174} y2={366} stroke={MAROON} strokeWidth={2.5} opacity={0.6} />
        <text x={24} y={606}>الغضروف الهلالي · Meniscus</text>
        <line x1={140} y1={588} x2={252} y2={440} stroke={MAROON} strokeWidth={2.5} opacity={0.6} />
      </g>
      <g opacity={labelOp}>
        <rect x={2} y={120} width={268} height={80} rx={22}
          fill={p.aclGlow > 0.5 ? GOLD : '#FFF7E8'} stroke={MAROON} strokeWidth={2.5} />
        <text x={136} y={154} textAnchor="middle" fontFamily="ThmanyahSans" fontWeight={700} fontSize={24} fill={MAROON}>
          الرباط المتصالب الأمامي
        </text>
        <text x={136} y={182} textAnchor="middle" fontFamily="ThmanyahSans" fontWeight={500} fontSize={16.5} fill="#7A5A3A">
          Anterior Cruciate Ligament · ACL
        </text>
        <line x1={232} y1={200} x2={300} y2={392} stroke={MAROON} strokeWidth={2.5} opacity={0.7} />
      </g>
    </svg>
  );
};
