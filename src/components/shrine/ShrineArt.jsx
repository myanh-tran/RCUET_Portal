// Illustrations for Góc xin vía: the two spirits and their cinematic ritual scenes.
// Each scene is one SVG with a "camera" group (cam-*), so zooms and pans stay exact on
// every screen size. Classes cd-* (cat descent), mh-* (mango hero), cw-* (cat body parts)
// and scene-* are animated in index.css; timeline steps carry .rt so they can be skipped.

export function MangoMark({ className = "mx-auto h-36 w-36" }) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={`${className} select-none drop-shadow-sm`}
      aria-hidden="true"
    >
      <path d="M62 24c2-8 7-13 13-15" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M65 21c12-10 28-9 36-1-9 7-22 9-36 1Z"
        fill="#22C55E"
        stroke="#15803D"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M64 24c-24 0-40 19-40 44 0 27 21 44 46 44 19 0 34-10 34-25 0-12-9-18-13-29-4-12-5-34-27-34Z"
        fill="#FBBF24"
        stroke="#D97706"
        strokeWidth="3"
      />
      <path
        d="M42 35c-9 9-13 22-11 36 2 14 11 26 23 31-8-12-11-27-8-42 2-10 6-18 11-24-5-2-10-2-15-1Z"
        fill="#FB7185"
        opacity="0.35"
      />
      <path d="M43 44c-4 6-6 14-5 22" fill="none" stroke="#FEF3C7" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="54" cy="68" r="3.5" fill="#451A03" />
      <circle cx="76" cy="68" r="3.5" fill="#451A03" />
      <circle cx="55.2" cy="66.8" r="1.2" fill="#FFFFFF" />
      <circle cx="77.2" cy="66.8" r="1.2" fill="#FFFFFF" />
      <ellipse cx="46" cy="74" rx="4.5" ry="2.5" fill="#F43F5E" opacity="0.45" />
      <ellipse cx="84" cy="74" rx="4.5" ry="2.5" fill="#F43F5E" opacity="0.45" />
      <path d="M61 74c2.5 3 5.5 3 8 0" fill="none" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function CatMark({ className = "mx-auto h-36 w-36" }) {
  return (
    <svg
      viewBox="0 0 128 128"
      className={`${className} select-none drop-shadow-sm`}
      aria-hidden="true"
    >
      <path d="M32 52 24 22l26 16Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round" />
      <path d="M34 46 29 29l16 10Z" fill="#FDA4AF" />
      <path d="M96 52 104 22 78 38Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round" />
      <path d="M94 46 99 29 83 39Z" fill="#FDA4AF" />
      <path d="M52 34c8-2 16-2 24 0l-6 12H58Z" fill="#F59E0B" />
      <ellipse cx="64" cy="68" rx="40" ry="34" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
      <path d="M36 96c18 7 38 7 56 0" fill="none" stroke="#E11D48" strokeWidth="7" strokeLinecap="round" />
      <circle cx="64" cy="102" r="7.5" fill="#FBBF24" stroke="#B45309" strokeWidth="2.2" />
      <circle cx="64" cy="103" r="2" fill="#78350F" />
      <path d="M44 65c3-4 8-4 11 0" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M73 65c3-4 8-4 11 0" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="42" cy="73" rx="5.5" ry="3" fill="#FB7185" opacity="0.45" />
      <ellipse cx="86" cy="73" rx="5.5" ry="3" fill="#FB7185" opacity="0.45" />
      <path d="M61 71h6l-3 3.5Z" fill="#FB7185" />
      <path d="M58 77c2 3 4.5 3 6 0 1.5 3 4 3 6 0" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M22 66h11M22 73h11M95 66h11M95 73h11" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M102 64c6-8 14-5 14 4 0 10-7 18-15 20"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="109" cy="66" r="2.2" fill="#FDA4AF" />
    </svg>
  );
}

function SweatDrop({ x, y, className }) {
  return (
    <g className={className}>
      <path d={`M${x} ${y}c-5 8-8 12-8 16a8 8 0 0 0 16 0c0-4-3-8-8-16Z`} fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.5" />
      <path d={`M${x - 3} ${y + 15}a4 4 0 0 0 3 4`} fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function MiniSlip({ x, y, rotate = 0, className }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x="-9" y="-14" width="18" height="28" rx="2" fill="#FBF6EA" stroke="#D9C9A3" strokeWidth="1.2" />
      <rect x="-9" y="-14" width="18" height="5" rx="1.5" fill="#8B1A1A" />
      <path d="M-4 -2h8M-4 3h8M-4 8h5" stroke="#B9A57A" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

function Twinkle({ x, y, size = 8, delay = 0, color = "#FEF3C7" }) {
  const s = size;
  return (
    <path
      className="scene-twinkle"
      d={`M${x} ${y - s}C${x + s * 0.15} ${y - s * 0.15} ${x + s * 0.15} ${y - s * 0.15} ${x + s} ${y}C${x + s * 0.15} ${y + s * 0.15} ${x + s * 0.15} ${y + s * 0.15} ${x} ${y + s}C${x - s * 0.15} ${y + s * 0.15} ${x - s * 0.15} ${y + s * 0.15} ${x - s} ${y}C${x - s * 0.15} ${y - s * 0.15} ${x - s * 0.15} ${y - s * 0.15} ${x} ${y - s}Z`}
      fill={color}
      style={{ animationDelay: `${delay}s` }}
    />
  );
}

const PUFFS = [
  [-10, 44, 34],
  [24, 26, 44],
  [64, 8, 54],
  [110, 0, 60],
  [154, 14, 50],
  [192, 36, 38],
  [40, 52, 46],
  [96, 50, 52],
  [150, 52, 46],
  [-30, 58, 28],
  [214, 58, 28],
];

// lit: which side faces the light ("left" clouds are lit on their right edge, and the reverse).
function Cloud({ x, y, scale = 1, lit = "left", dim = false }) {
  const puff = lit === "left" ? "url(#cd-puff-l)" : "url(#cd-puff-r)";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={dim ? 0.8 : 1}>
      <ellipse cx="92" cy="72" rx="150" ry="40" fill="url(#cd-cloud-base)" />
      {PUFFS.map(([px, py, r]) => (
        <circle key={`${px}-${py}`} cx={px} cy={py} r={r} fill={puff} />
      ))}
    </g>
  );
}

// ---- Mèo Thần: descends from the sky on a cloud, halo and ribbon, card in mouth ----

function CatDeity({ worry }) {
  return (
    <g>
      <circle className="cd-aura" cx="100" cy="140" r="125" fill="url(#cd-aura)" />
      <g className="cd-ribbon">
        <path d="M44 168C-6 140 0 70 56 52 104 36 152 40 176 72c22 30 14 78-14 98" fill="none" stroke="#FBCFE8" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
        <path d="M44 168C-6 140 0 70 56 52 104 36 152 40 176 72c22 30 14 78-14 98" fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M162 170c18 18 34 22 40 44M44 168c-20 16-32 30-34 52" fill="none" stroke="#FBCFE8" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      </g>
      <g className="cd-halo">
        <ellipse cx="100" cy="34" rx="40" ry="10" fill="#FDE68A" opacity="0.25" />
        <ellipse cx="100" cy="34" rx="34" ry="8" fill="none" stroke="#FDE68A" strokeWidth="4" />
      </g>
      <g className="cw-tail">
        <path d="M136 200c30 2 40-30 26-52" fill="none" stroke="#CBD5E1" strokeWidth="16" strokeLinecap="round" />
        <path d="M136 200c30 2 40-30 26-52" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
        <path d="M160 152c3 5 3 9 2 12" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
      </g>
      <ellipse cx="80" cy="222" rx="15" ry="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
      <ellipse cx="120" cy="222" rx="15" ry="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
      <ellipse cx="100" cy="182" rx="44" ry="40" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
      <ellipse cx="100" cy="190" rx="24" ry="22" fill="#F8FAFC" />
      <ellipse cx="80" cy="208" rx="12" ry="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
      <g className="rt cd-seat">
        <path d="M14 240c-16 0-18-18-4-22 0-14 18-20 28-10 6-14 28-16 36-4 8-12 30-12 38 0 10-10 32-6 34 8 14-2 24 10 18 20 4 8-2 12-10 12Z" fill="#F1F5F9" />
        <path d="M10 218c0-14 18-20 28-10 6-14 28-16 36-4 8-12 30-12 38 0 10-10 32-6 34 8" fill="none" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M64 142c22 14 50 14 72 0" fill="none" stroke="#E11D48" strokeWidth="7" strokeLinecap="round" />
      <g className="rt cw-head">
        <path d="M62 86 54 50l30 20Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round" />
        <path d="M65 80 60 60l16 10Z" fill="#FDA4AF" />
        <path d="M138 86 146 50l-30 20Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" strokeLinejoin="round" />
        <path d="M135 80 140 60l-16 10Z" fill="#FDA4AF" />
        <ellipse cx="100" cy="104" rx="45" ry="37" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <path d="M88 70c8-2 16-2 24 0l-5 11h-14Z" fill="#F59E0B" />
        <g className={worry ? "rt swap-out" : undefined}>
          <path d="M77 101c3-4 9-4 12 0" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M111 101c3-4 9-4 12 0" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
        </g>
        {worry && (
          <g className="rt swap-in">
            <circle cx="83" cy="101" r="4" fill="#1E293B" />
            <circle cx="117" cy="101" r="4" fill="#1E293B" />
            <path d="M75 95l12-5M125 95l-12-5" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        <ellipse cx="73" cy="111" rx="6.5" ry="3.5" fill="#FB7185" opacity="0.45" />
        <ellipse cx="127" cy="111" rx="6.5" ry="3.5" fill="#FB7185" opacity="0.45" />
        <path d="M97 108h6l-3 3.5Z" fill="#FB7185" />
        <path d="M51 103h14M51 110h14M135 103h14M135 110h14" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M93 115c2 3 4.5 3 7 0 2.5 3 5 3 7 0" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <MiniSlip x={100} y={128} rotate={-6} className="rt cw-mouth-card" />
      </g>
      <circle cx="100" cy="152" r="7.5" fill="#FBBF24" stroke="#B45309" strokeWidth="2.2" />
      <circle cx="100" cy="153" r="2" fill="#78350F" />
      <g className="rt cw-arm">
        <path d="M126 164c8 4 10 20 8 36" fill="none" stroke="#CBD5E1" strokeWidth="17" strokeLinecap="round" />
        <path d="M126 164c8 4 10 20 8 36" fill="none" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" />
        <circle cx="134" cy="202" r="4" fill="#FDA4AF" />
      </g>
      {worry && <SweatDrop x={146} y={70} className="rt cw-sweat" />}
      <Twinkle x={18} y={96} size={7} delay={0.2} />
      <Twinkle x={184} y={78} size={9} delay={0.9} />
      <Twinkle x={28} y={196} size={6} delay={1.4} />
      <Twinkle x={188} y={186} size={7} delay={0.5} />
    </g>
  );
}

export function CatDescentScene({ worry = false, happy = true }) {
  const petals = Array.from({ length: 16 }, (_, index) => ({
    x: 60 + ((index * 89) % 1320),
    delay: `${(index * 0.55) % 7}s`,
    duration: `${7 + (index % 4)}s`,
    drift: `${(index % 2 === 0 ? -1 : 1) * (40 + (index % 5) * 22)}px`,
    tint: index % 3 === 0 ? "#FBCFE8" : "#F9A8D4",
  }));
  const stars = Array.from({ length: 28 }, (_, index) => ({
    x: (index * 167) % 1440,
    y: -760 + ((index * 113) % 900),
    r: index % 4 === 0 ? 2.2 : 1.5,
    delay: (index % 7) * 0.4,
  }));
  // Tapered rays that fade along their length; two layers turn in opposite directions.
  const rays = Array.from({ length: 16 }, (_, index) => ({
    angle: index * 22.5,
    width: [10, 18, 26][index % 3],
    length: [560, 780, 660][index % 3],
  }));
  const fineRays = Array.from({ length: 12 }, (_, index) => ({ angle: index * 30 + 11, width: 5, length: 860 }));
  const ray = ({ width, length }) => `M720 -330L${720 - width} ${-330 + length}L${720 + width} ${-330 + length}Z`;
  const motes = [700, 735, 760, 712, 748, 726];
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="cd-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-900" x2="0" y2="900">
          <stop offset="0%" stopColor="#04050C" />
          <stop offset="40%" stopColor="#0B1026" />
          <stop offset="72%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <radialGradient id="cd-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C7" />
          <stop offset="40%" stopColor="#E2E8F0" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cd-bloom" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.55" />
          <stop offset="40%" stopColor="#F59E0B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cd-heaven" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#FEF3C7" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cd-hot" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="60%" stopColor="#FFFBEB" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FFFBEB" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cd-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.75" />
          <stop offset="35%" stopColor="#FDE68A" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cd-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFBEB" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cd-beam-fade" gradientUnits="userSpaceOnUse" x1="0" y1="-330" x2="0" y2="812">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="14%" stopColor="#FFFFFF" />
          <stop offset="84%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>
        <mask id="cd-beam-mask" maskUnits="userSpaceOnUse" x="440" y="-340" width="560" height="1160">
          <rect x="440" y="-340" width="560" height="1160" fill="url(#cd-beam-fade)" />
        </mask>
        <radialGradient id="cd-pool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#FDE68A" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cd-puff-l" cx="58%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#E0E7FF" stopOpacity="0.8" />
          <stop offset="55%" stopColor="#C7D2FE" stopOpacity="0.62" />
          <stop offset="85%" stopColor="#A5B4FC" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#A5B4FC" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cd-puff-r" cx="42%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#E0E7FF" stopOpacity="0.8" />
          <stop offset="55%" stopColor="#C7D2FE" stopOpacity="0.62" />
          <stop offset="85%" stopColor="#A5B4FC" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#A5B4FC" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cd-cloud-base" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4338CA" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cd-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cd-torii" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <radialGradient id="cd-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="rt cam-cat">
        <rect x="-600" y="-1000" width="2640" height="2000" fill="url(#cd-sky)" />
        {stars.map((star) => (
          <circle key={`${star.x}-${star.y}`} className="scene-twinkle" cx={star.x} cy={star.y} r={star.r} fill="#FEF9C7" style={{ animationDelay: `${star.delay}s` }} />
        ))}
        <circle cx="1080" cy="150" r="120" fill="url(#cd-moon)" />
        <circle cx="1080" cy="150" r="46" fill="#FEF9C7" />

        <g className="rt cd-heaven">
          <circle cx="720" cy="-330" r="620" fill="url(#cd-bloom)" />
          <g className="cd-rays">
            {rays.map((item) => (
              <path key={item.angle} d={ray(item)} fill="url(#cd-ray)" opacity="0.6" transform={`rotate(${item.angle} 720 -330)`} />
            ))}
          </g>
          <g className="cd-rays-rev">
            {fineRays.map((item) => (
              <path key={item.angle} d={ray(item)} fill="url(#cd-ray)" opacity="0.45" transform={`rotate(${item.angle} 720 -330)`} />
            ))}
          </g>
          <circle cx="720" cy="-330" r="260" fill="url(#cd-heaven)" />
          <circle cx="720" cy="-330" r="90" fill="url(#cd-hot)" />
        </g>
        <g className="rt cd-cloud-l">
          <Cloud x={70} y={-330} scale={1.1} lit="left" dim />
          <Cloud x={250} y={-470} scale={1.55} lit="left" />
          <Cloud x={470} y={-392} scale={1.15} lit="left" />
        </g>
        <g className="rt cd-cloud-r">
          <Cloud x={1080} y={-420} scale={1.3} lit="right" dim />
          <Cloud x={740} y={-470} scale={1.55} lit="right" />
          <Cloud x={790} y={-380} scale={1.15} lit="right" />
        </g>

        <path d="M0 760c160-20 280-8 420-28 180-26 300-6 480-30 200-28 340-4 540 16v182H0Z" fill="#292524" />
        <path d="M560 900l90-170h140l90 170Z" fill="#3F3A36" />
        <path d="M40 790h180M280 820h220M960 830h200M1220 805h180" stroke="#44403C" strokeWidth="8" strokeLinecap="round" />
        {[245, 1195].map((x) => (
          <g key={x}>
            <circle className="scene-lamp" cx={x} cy="595" r="90" fill="url(#cd-lamp)" />
            <path d={`M${x - 35} 700h70v18h-70ZM${x - 19} 620h38v80h-38Z`} fill="#57534E" />
            <path d={`M${x - 25} 560h50c8 20 8 40 0 70h-50c-8-30-8-50 0-70Z`} fill="#FDE047" />
            <path d={`M${x - 32} 556h64l-8-14h-48Z`} fill="#44403C" />
          </g>
        ))}
        <path d="M430 700h80v36h-80ZM930 700h80v36h-80Z" fill="#D6D3D1" />
        <path d="M470 250h70v450h-70ZM900 250h70v450h-70Z" fill="url(#cd-torii)" />
        <path d="M390 250c40-28 220-36 330-36s290 8 330 36c-20 22-80 34-330 34s-310-12-330-34Z" fill="#7F1D1D" />
        <path d="M360 300h720v42H360Z" fill="url(#cd-torii)" />
        <path d="M520 250c40 16 120 28 200 28s160-12 200-28" fill="none" stroke="#FECACA" strokeWidth="8" />
        <path d="M620 278c20 18 50 28 100 28s80-10 100-28" fill="none" stroke="#F8FAFC" strokeWidth="6" />
        <path d="M700 306l-10 22M740 306l10 22M780 306l-8 22" stroke="#F8FAFC" strokeWidth="3" />
        <g className="rt scene-bell">
          <path d="M720 250v36" stroke="#FECACA" strokeWidth="4" />
          <path d="M688 300c0-22 14-36 32-36s32 14 32 36v28c12 8 18 16 18 22H670c0-6 6-14 18-22v-28Z" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
          <circle cx="720" cy="362" r="6" fill="#92400E" />
        </g>

        <ellipse className="rt cd-pool" cx="720" cy="792" rx="240" ry="48" fill="url(#cd-pool)" />
        <g className="rt cd-beam" mask="url(#cd-beam-mask)">
          <path d="M684 -330h72l176 1140H508Z" fill="url(#cd-beam)" opacity="0.3" />
          <path d="M698 -330h44l100 1140H598Z" fill="url(#cd-beam)" opacity="0.5" />
          <path d="M710 -330h20l44 1140h-108Z" fill="url(#cd-beam)" opacity="0.9" />
          {motes.map((x, index) => (
            <circle key={x} className="cd-mote" cx={x} cy="780" r={index % 2 ? 2.5 : 3.5} fill="#FFFBEB" style={{ animationDelay: `${index * 0.45}s` }} />
          ))}
        </g>
        <ellipse className="rt cd-ring" cx="720" cy="788" rx="130" ry="22" fill="none" stroke="#FDE68A" strokeWidth="4" />

        <g transform="translate(620 548)">
          <g className="rt cd-descend">
            <g className={`rt cd-sway ${worry ? "react-worry" : happy ? "react-happy" : ""}`}>
              <CatDeity worry={worry} />
            </g>
          </g>
        </g>

        {petals.map((petal) => (
          <path
            key={`${petal.x}-${petal.delay}`}
            className="scene-petal"
            d={`M${petal.x} -20c8 10 8 18 0 26-8-8-8-16 0-26Zm0 13c10-4 16 2 14 10-10-2-16-6-14-10Zm0 13c-10-4-16 2-14 10 10-2 16-6 14-10Z`}
            fill={petal.tint}
            style={{ "--petal-x": petal.drift, animationDelay: petal.delay, animationDuration: petal.duration }}
          />
        ))}
      </g>
    </svg>
  );
}

// ---- Xoài Thần: the camera zooms into the tree, the glowing mango wakes and falls ----
// The camera goes 2.6x into the canopy, so the tree is built from many overlapping leaf
// clusters in three depths (no flat shapes or straight edges that a close-up would expose).

function seeded(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CANOPY = { cx: 720, cy: 255, rx: 570, ry: 190 };

function canopyReach(theta) {
  return 1 + 0.1 * Math.sin(3 * theta + 0.6) + 0.07 * Math.sin(7 * theta + 2.1) + 0.04 * Math.sin(13 * theta);
}

function scatter(random, count, outer, rMin, rMax, lift, keep = () => true) {
  const out = [];
  while (out.length < count) {
    const theta = random() * Math.PI * 2;
    const reach = outer * Math.sqrt(random()) * canopyReach(theta);
    const spot = {
      x: Math.round(CANOPY.cx + Math.cos(theta) * CANOPY.rx * reach),
      y: Math.round(CANOPY.cy + Math.sin(theta) * CANOPY.ry * reach - lift),
      r: Math.round(rMin + random() * (rMax - rMin)),
    };
    if (keep(spot)) out.push(spot);
  }
  return out;
}

function clumpPath(x, y, r, random) {
  const lobes = 9 + Math.floor(random() * 4);
  const start = random() * Math.PI * 2;
  const firstReach = r * (0.82 + random() * 0.12);
  let d = "";
  for (let i = 0; i <= lobes; i += 1) {
    const angle = start + (i / lobes) * Math.PI * 2;
    const reach = i === 0 || i === lobes ? firstReach : r * (0.82 + random() * 0.12);
    const px = x + Math.cos(angle) * reach;
    const py = y + Math.sin(angle) * reach;
    if (i === 0) {
      d += `M${px.toFixed(1)} ${py.toFixed(1)}`;
      continue;
    }
    const mid = angle - Math.PI / lobes;
    const tip = r * (1.12 + random() * 0.14);
    d += `Q${(x + Math.cos(mid) * tip).toFixed(1)} ${(y + Math.sin(mid) * tip).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return `${d}Z`;
}

const FOLIAGE = (() => {
  const random = seeded(20261216);
  const clumps = (spots) => spots.map((spot) => clumpPath(spot.x, spot.y, spot.r, random));
  const back = clumps(scatter(random, 52, 1, 62, 100, 0));
  const mid = clumps(scatter(random, 52, 0.92, 50, 84, 14));
  // Lighter clumps sit higher: the light comes from the sunset above.
  const front = clumps(scatter(random, 40, 0.82, 36, 66, 30, (spot) => spot.y < CANOPY.cy + CANOPY.ry * 0.35));
  const tones = ["#14532D", "#166534", "#15803D", "#22C55E", "#4ADE80"];
  // Individual leaves over the clumps, densest where the camera zooms in (around the glowing mango).
  const inZoom = (spot) => spot.x > 380 && spot.x < 1060 && spot.y > 140 && spot.y < 470;
  const texture = (count, outer, palette, lift) =>
    scatter(random, count, outer, 0, 0, lift, inZoom).map((spot) => ({
      x: spot.x,
      y: spot.y,
      turn: Math.round(random() * 360),
      size: Number((0.8 + random() * 0.7).toFixed(2)),
      tone: palette[Math.floor(random() * palette.length)],
      vein: "#052E16",
    }));
  const deepLeaves = texture(90, 0.95, ["#14532D", "#166534", "#15803D"], 6);
  const lightLeaves = texture(80, 0.85, ["#22C55E", "#4ADE80", "#86EFAC"], 26);
  const leaves = Array.from({ length: 96 }, () => {
    const theta = random() * Math.PI * 2;
    const reach = (0.93 + random() * 0.16) * canopyReach(theta);
    return {
      x: Math.round(CANOPY.cx + Math.cos(theta) * CANOPY.rx * reach),
      y: Math.round(CANOPY.cy + Math.sin(theta) * CANOPY.ry * reach),
      turn: Math.round((theta * 180) / Math.PI + 90 + (random() - 0.5) * 70),
      size: Number((0.9 + random() * 0.9).toFixed(2)),
      tone: tones[Math.floor(random() * tones.length)],
    };
  });
  return { back, mid, front, deepLeaves, lightLeaves, leaves };
})();

// Tapered branch: wide at the trunk, thin at the tip, bent like wood.
function branch(x1, y1, x2, y2, w1, w2, bend) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length;
  const ny = dx / length;
  const cx = (x1 + x2) / 2 + nx * bend;
  const cy = (y1 + y2) / 2 + ny * bend;
  const p = (x, y, w, side) => `${(x + nx * w * side).toFixed(1)} ${(y + ny * w * side).toFixed(1)}`;
  return `M${p(x1, y1, w1 / 2, 1)}Q${p(cx, cy, (w1 + w2) / 4, 1)} ${p(x2, y2, w2 / 2, 1)}L${p(x2, y2, w2 / 2, -1)}Q${p(cx, cy, (w1 + w2) / 4, -1)} ${p(x1, y1, w1 / 2, -1)}Z`;
}

const BRANCHES = [
  branch(716, 520, 420, 330, 30, 6, -40),
  branch(724, 500, 1030, 320, 30, 6, 40),
  branch(712, 470, 560, 230, 22, 5, -30),
  branch(730, 460, 900, 215, 22, 5, 30),
  branch(720, 450, 716, 190, 20, 5, 12),
  branch(560, 410, 330, 300, 12, 3, -20),
  branch(900, 400, 1150, 300, 12, 3, 20),
];

const FRUITS = [
  [430, 362, 0.62],
  [520, 398, 0.7],
  [604, 378, 0.58],
  [850, 392, 0.68],
  [934, 362, 0.62],
  [1024, 378, 0.6],
  [470, 300, 0.52],
  [988, 300, 0.55],
  [565, 326, 0.5],
  [880, 318, 0.52],
];

function LeafSprite({ x, y, turn, size, tone, vein }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <path d="M0 0c6-10 18-13 28-7-6 11-18 14-28 7Z" fill={tone} />
      {vein && <path d="M2 0c8-2 15-4 24-7" fill="none" stroke={vein} strokeWidth="1.1" strokeLinecap="round" opacity="0.45" />}
    </g>
  );
}

function RipeMango({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M2-6c2-16 4-30-2-50" fill="none" stroke="#365314" strokeWidth="4" strokeLinecap="round" />
      <path d="M0-30c18-16 40-12 50 2-16 10-34 10-50-2Z" fill="#65A30D" />
      <path d="M0 0c-34 2-58 30-52 72 6 38 36 62 68 54 38-10 58-42 50-78C56 16 26-2 0 0Z" fill="url(#mz-ripe)" />
      <path d="M-18 22c-12 18-12 36-4 50 12-14 16-32 10-48-2-2-4-2-6-2Z" fill="#FEF9C7" opacity="0.7" />
      <path d="M14 30c16 10 24 26 20 42-16-8-26-22-26-38 2-2 4-3 6-4Z" fill="#FB7185" opacity="0.38" />
      <path d="M-40 84c14 22 40 32 64 26" fill="none" stroke="#9A3412" strokeWidth="5" strokeLinecap="round" opacity="0.25" />
    </g>
  );
}

function MangoTree() {
  const { back, mid, front, deepLeaves, lightLeaves, leaves } = FOLIAGE;
  return (
    <g>
      <path d="M672 884C690 760 698 620 704 470h32c6 150 14 290 32 414Z" fill="url(#mz-bark)" />
      <path d="M672 884c-40-6-84-2-128 14h160ZM768 884c40-6 84-2 128 14H736Z" fill="#4A1D06" />
      <path d="M711 860c3-100 1-220 5-340M733 850c3-90-3-190-5-290M694 838c5-80 8-160 11-240" fill="none" stroke="#2B1003" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
      <path d="M722 700c-2-60 2-120 4-180" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" opacity="0.25" />
      {BRANCHES.map((d) => (
        <path key={d} d={d} fill="url(#mz-bark)" />
      ))}
      <g className="scene-sway">
        {back.map((d, index) => (
          <path key={`b${index}`} d={d} fill="url(#mz-leaf-back)" />
        ))}
        <ellipse cx="720" cy="400" rx="480" ry="70" fill="url(#mz-under)" />
        {mid.map((d, index) => (
          <path key={`m${index}`} d={d} fill="url(#mz-leaf-mid)" />
        ))}
        {deepLeaves.map((leaf, index) => (
          <LeafSprite key={`d${index}`} {...leaf} />
        ))}
        {FRUITS.map(([x, y, scale]) => (
          <RipeMango key={`${x}-${y}`} x={x} y={y} scale={scale} />
        ))}
        {front.map((d, index) => (
          <path key={`f${index}`} d={d} fill="url(#mz-leaf-front)" />
        ))}
        {lightLeaves.map((leaf, index) => (
          <LeafSprite key={`g${index}`} {...leaf} />
        ))}
        {leaves.map((leaf, index) => (
          <LeafSprite key={`l${index}`} {...leaf} />
        ))}
      </g>
    </g>
  );
}

function MangoHero({ worry }) {
  return (
    <g>
      <g className="rt mh-feet">
        <ellipse cx="-12" cy="124" rx="13" ry="7" fill="#B45309" />
        <ellipse cx="28" cy="124" rx="13" ry="7" fill="#B45309" />
      </g>
      <path d="M2-6c2-16 4-34-4-58" fill="none" stroke="#365314" strokeWidth="4" strokeLinecap="round" />
      <MiniSlip x={30} y={-14} rotate={16} className="rt mh-card" />
      <g className="rt mh-leaf">
        <path d="M0-4c18-16 40-12 50 2-16 10-34 10-50-2Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" strokeLinejoin="round" />
      </g>
      <path d="M0 0c-34 2-58 30-52 72 6 38 36 62 68 54 38-10 58-42 50-78C56 16 26-2 0 0Z" fill="url(#mz-ripe)" stroke="#D97706" strokeWidth="3" />
      <path d="M-18 22c-12 18-12 36-4 50 12-14 16-32 10-48-2-2-4-2-6-2Z" fill="#FEF9C7" opacity="0.75" />
      <path d="M14 30c16 10 24 26 20 42-16-8-26-22-26-38 2-2 4-3 6-4Z" fill="#FB7185" opacity="0.35" />
      <g className="rt mh-eyes-closed">
        <path d="M-12 62c3 3 7 3 10 0M12 62c3 3 7 3 10 0" fill="none" stroke="#451A03" strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <g className={`rt mh-eyes-open ${worry ? "mh-eyes-open-worry" : ""}`}>
        <circle cx="-7" cy="62" r="4" fill="#451A03" />
        <circle cx="17" cy="62" r="4" fill="#451A03" />
        <circle cx="-5.6" cy="60.6" r="1.3" fill="#FFFFFF" />
        <circle cx="18.4" cy="60.6" r="1.3" fill="#FFFFFF" />
        <path d="M-1 72c3 3.5 7 3.5 10 0" fill="none" stroke="#451A03" strokeWidth="2.6" strokeLinecap="round" />
      </g>
      {worry && (
        <g className="rt swap-in">
          <circle cx="-7" cy="63" r="4" fill="#451A03" />
          <circle cx="17" cy="63" r="4" fill="#451A03" />
          <path d="M-15 55l10-4M25 55l-10-4" stroke="#451A03" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M-1 76c3-3 7-3 10 0" fill="none" stroke="#451A03" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      <ellipse cx="-17" cy="70" rx="5" ry="2.8" fill="#F43F5E" opacity="0.45" />
      <ellipse cx="29" cy="70" rx="5" ry="2.8" fill="#F43F5E" opacity="0.45" />
      {worry && <SweatDrop x={52} y={22} className="rt mh-sweat" />}
    </g>
  );
}


export function MangoZoomScene({ worry = false, happy = true }) {
  const burst = [
    [-70, 260, 200],
    [60, 300, -160],
    [-30, 340, 280],
    [90, 240, 120],
    [-110, 200, -220],
    [130, 330, 240],
  ];
  const drifting = [180, 420, 980, 1090, 1300];
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="mz-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-200" x2="0" y2="900">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="40%" stopColor="#7C2D12" />
          <stop offset="70%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <radialGradient id="mz-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
          <stop offset="25%" stopColor="#FEF3C7" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#FDBA74" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FDBA74" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mz-ripe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
        <linearGradient id="mz-bark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B1704" />
          <stop offset="45%" stopColor="#7C3A12" />
          <stop offset="100%" stopColor="#3B1704" />
        </linearGradient>
        <radialGradient id="mz-leaf-back" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="60%" stopColor="#064E3B" />
          <stop offset="100%" stopColor="#022C22" />
        </radialGradient>
        <radialGradient id="mz-leaf-mid" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="60%" stopColor="#15803D" />
          <stop offset="100%" stopColor="#14532D" />
        </radialGradient>
        <radialGradient id="mz-leaf-front" cx="38%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="45%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#16A34A" />
        </radialGradient>
        <radialGradient id="mz-under" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#022C22" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#022C22" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mz-hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1F5E3A" />
          <stop offset="100%" stopColor="#14532D" />
        </linearGradient>
        <linearGradient id="mz-hill-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22803F" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
        <radialGradient id="mz-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#FDE68A" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="rt cam-mango">
        <rect x="-600" y="-200" width="2640" height="1300" fill="url(#mz-sky)" />
        <circle cx="760" cy="250" r="230" fill="url(#mz-sun)" />
        <g className="scene-drift" fill="#FDE68A" opacity="0.3">
          <path d="M150 170c20-30 70-40 104-18 22-28 74-30 96 0 30-8 60 8 62 30-40 12-110 8-262-12Z" />
          <path d="M1060 130c24-26 80-34 110-12 26-22 74-18 90 10 28-4 52 10 52 28-44 10-104 6-252-26Z" />
        </g>
        <path d="M-400 760c180-70 500-40 880-90 180-56 300-20 460-70 160-48 300-10 900 40v360H-400Z" fill="url(#mz-hill-far)" />
        <path d="M-400 810c200-50 560-20 940-70 200-56 340-16 520-60 140-34 250-8 780 24v396H-400Z" fill="url(#mz-hill-near)" />
        <path d="M-400 860c240-36 820-10 1040-48 180-30 320-8 1200 28v260H-400Z" fill="#15803D" />
        <MangoTree />

        <ellipse className="rt mh-shadow" cx="725" cy="800" rx="56" ry="9" fill="#000" opacity="0.25" />
        {burst.map(([dx, dy, turn], index) => (
          <path
            key={index}
            className="rt mh-burst"
            d="M720 300c8-12 18-14 24-4-8 2-16 8-24 12-6-2-8-6 0-8Z"
            fill={index % 2 ? "#4ADE80" : "#22C55E"}
            style={{ "--lx": `${dx}px`, "--ly": `${dy}px`, "--lr": `${turn}deg` }}
          />
        ))}
        <g transform="translate(712 290)">
          <g className="rt mh-aura-out">
            <circle className="mh-aura" cx="8" cy="62" r="105" fill="url(#mz-aura)" />
          </g>
          <g className="rt mh-fall">
            <g className={`rt mh-wiggle ${worry ? "react-worry" : happy ? "react-happy" : ""}`}>
              <MangoHero worry={worry} />
            </g>
          </g>
        </g>
        <LeafSprite x={676} y={250} turn={-150} size={1.5} tone="#22C55E" />
        <LeafSprite x={748} y={236} turn={-40} size={1.6} tone="#4ADE80" />
        <LeafSprite x={690} y={232} turn={-110} size={1.3} tone="#15803D" />
        {[
          [692, -46],
          [752, 46],
          [722, 0],
        ].map(([x, dx]) => (
          <circle key={x} className="rt mh-dust" cx={x} cy="796" r="16" fill="#E7D3A8" style={{ "--dx": `${dx}px` }} />
        ))}
        {drifting.map((x, index) => (
          <path
            key={x}
            className="scene-leaf"
            d={`M${x} 300c8-12 18-14 24-4-8 2-16 8-24 12-6-2-8-6 0-8Z`}
            fill="#4ADE80"
            style={{ animationDelay: `${index * 1.3}s`, "--leaf-x": `${index % 2 ? 60 : -50}px` }}
          />
        ))}
      </g>
    </svg>
  );
}
