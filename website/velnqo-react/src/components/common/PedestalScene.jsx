export default function PedestalScene({ flip = false, dark = false, glowOnly = false, className = "" }) {
  const bg = dark ? "#16281f" : "#f7f3ea";
  const bg2 = dark ? "#0d1a13" : "#ece1cb";
  const arch = dark ? "#1c322711" : "#f1e9da";
  const rim = dark ? "#e8c994" : "#f0d9a8";
  const marbleTop = dark ? "#2a3f33" : "#fffdf8";
  const marbleSide = dark ? "#1b2a21" : "#e9ddc6";
  const gold = "#c99a5b";
  const drapeA = "#2b4a3d";
  const drapeB = "#0f2019";
  const leaf = dark ? "#4c6a56" : "#7c8c6f";

  return (
    <svg
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMax slice"
      className={`pedestal-scene ${className}`}
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        <radialGradient id={`ps-bg-${dark ? "d" : "l"}`} cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor={bg} />
          <stop offset="100%" stopColor={bg2} />
        </radialGradient>
        <radialGradient id={`ps-glow-${dark ? "d" : "l"}`} cx="50%" cy="28%" r="30%">
          <stop offset="0%" stopColor={rim} stopOpacity="0.9" />
          <stop offset="100%" stopColor={rim} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`ps-top-${dark ? "d" : "l"}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={marbleTop} />
          <stop offset="100%" stopColor={marbleSide} />
        </linearGradient>
        <linearGradient id="ps-drape" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={drapeA} />
          <stop offset="100%" stopColor={drapeB} />
        </linearGradient>
      </defs>

      <rect width="400" height="400" fill={`url(#ps-bg-${dark ? "d" : "l"})`} />

      <path
        d="M120 340 V190 Q120 90 200 90 Q280 90 280 190 V340 Z"
        fill="none"
        stroke={arch}
        strokeWidth="46"
      />
      <path
        d="M120 340 V190 Q120 90 200 90 Q280 90 280 190 V340"
        fill="none"
        stroke={rim}
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <circle cx="200" cy="150" r="130" fill={`url(#ps-glow-${dark ? "d" : "l"})`} />

      {!glowOnly && (
        <>
          <ellipse cx="200" cy="330" rx="150" ry="20" fill={gold} opacity="0.08" />
          <rect x="150" y="300" width="100" height="34" rx="4" fill={marbleSide} />
          <ellipse cx="200" cy="300" rx="70" ry="16" fill={`url(#ps-top-${dark ? "d" : "l"})`} stroke={gold} strokeWidth="1.5" />

          <path
            d="M60 0 L190 0 Q120 60 100 150 Q85 230 40 260 L20 180 Q35 90 60 0 Z"
            fill="url(#ps-drape)"
          />
          <path d="M60 0 Q90 70 70 150" fill="none" stroke="#3c6150" strokeOpacity="0.5" strokeWidth="3" />

          <g opacity="0.9">
            <path d="M30 400 Q10 360 35 320 Q55 345 50 380 Q45 395 30 400Z" fill={leaf} />
            <path d="M60 400 Q50 355 80 330 Q90 365 75 395 Q68 400 60 400Z" fill={leaf} opacity="0.85" />
            <circle cx="20" cy="330" r="7" fill={dark ? "#d9c5ac" : "#fff"} opacity="0.85" />
          </g>
        </>
      )}
    </svg>
  );
}
