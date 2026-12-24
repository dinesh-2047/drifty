export function WomenArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 180 150"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Soft editorial offset accent shape */}
      <circle cx="122" cy="72" r="44" fill="#FF90C2" fillOpacity="0.45" />
      {/* Hanger hook */}
      <path
        d="M84 26c0-7 5.5-12 12-12 6.5 0 11 4.5 11 10 0 5.5-4.5 8-11 10.5V40"
        stroke="#111111"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Stylized draped dress / tailored top silhouette */}
      <path
        d="M72 44c5 8 11 11 24 11s19-3 24-11l14 14-12 14-8-6-2 26 24 44H56l24-44-2-26-8 6-12-14 14-14Z"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Waist belt line + bow detail */}
      <path d="M77 92h38" stroke="#111111" strokeWidth="2.5" />
      <path
        d="M96 92c-5-6-12-4-11 1 1 4 8 2 11-1Zm0 0c5-6 12-4 11 1-1 4-8 2-11-1Z"
        fill="#FF90C2"
        stroke="#111111"
        strokeWidth="1.8"
      />
      {/* Editorial sparkle */}
      <path
        d="M42 48l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z"
        fill="#111111"
      />
      <circle cx="148" cy="36" r="4" stroke="#111111" strokeWidth="2" />
    </svg>
  );
}

export function MenArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 180 150"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Clean geometric accent block */}
      <rect
        x="78"
        y="28"
        width="74"
        height="92"
        rx="4"
        fill="#A6DDFF"
        fillOpacity="0.65"
        transform="rotate(6 115 74)"
      />
      {/* Boxy workwear jacket */}
      <path
        d="M66 36l18-10c4 9 22 9 26 0l18 10 26 26-18 18-10-10v64H66V70L56 80 38 62l28-26Z"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Collar flaps */}
      <path
        d="M84 26l-10 18 18 8 5-17M110 26l10 18-18 8-5-17"
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Center zip placket + buttons */}
      <path d="M97 52v82" stroke="#111111" strokeWidth="2.5" />
      <circle cx="92" cy="74" r="2" fill="#111111" />
      <circle cx="92" cy="94" r="2" fill="#111111" />
      <circle cx="92" cy="114" r="2" fill="#111111" />
      {/* Utility chest pocket */}
      <rect
        x="104"
        y="74"
        width="16"
        height="16"
        fill="#D4FF3F"
        stroke="#111111"
        strokeWidth="2"
      />
      <path d="M104 80h16" stroke="#111111" strokeWidth="1.8" />
      {/* Crosshatch detail */}
      <path d="M26 32h12M32 26v12" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="144" y="106" width="12" height="12" stroke="#111111" strokeWidth="2" />
    </svg>
  );
}

export function VintageArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 180 150"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle lime starburst ring */}
      <circle
        cx="110"
        cy="74"
        r="50"
        stroke="#D4FF3F"
        strokeWidth="1.8"
        strokeDasharray="6 6"
      />
      {/* Retro vinyl / archival emblem */}
      <circle cx="110" cy="74" r="38" fill="#1B1B1B" stroke="#FFFDF5" strokeWidth="2.5" />
      <circle cx="110" cy="74" r="28" stroke="#FFFDF5" strokeOpacity="0.4" strokeWidth="1.4" />
      <circle cx="110" cy="74" r="20" stroke="#FFFDF5" strokeOpacity="0.4" strokeWidth="1.4" />
      <circle cx="110" cy="74" r="13" fill="#D4FF3F" stroke="#111111" strokeWidth="2" />
      <circle cx="110" cy="74" r="3.5" fill="#111111" />
      {/* Angled archival 90s badge */}
      <g transform="rotate(-12 62 48)">
        <rect
          x="26"
          y="30"
          width="66"
          height="30"
          rx="2"
          fill="#FFFDF5"
          stroke="#111111"
          strokeWidth="2"
        />
        <text
          x="59"
          y="50"
          textAnchor="middle"
          fill="#111111"
          fontFamily="monospace"
          fontSize="13"
          fontWeight="700"
          letterSpacing="1"
        >
          1990s
        </text>
      </g>
      {/* Tiny sparkle stars */}
      <path
        d="M156 30l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5 2.5-6.5Z"
        fill="#D4FF3F"
      />
      <path
        d="M42 104l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z"
        fill="#FF90C2"
      />
    </svg>
  );
}

export function StealsArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 180 150"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Back tilted tag shadow */}
      <g transform="rotate(11 106 78)">
        <path
          d="M68 42h64l26 30-26 30H68V42Z"
          fill="#111111"
        />
      </g>
      {/* Foreground crisp hang-tag */}
      <g transform="rotate(-8 98 76)">
        <path
          d="M62 40h66l26 32-26 32H62V40Z"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Tag hole */}
        <circle cx="136" cy="72" r="5" fill="#D4FF3F" stroke="#111111" strokeWidth="2.2" />
        {/* Tag string loop */}
        <path
          d="M141 72c14-4 24-18 16-30"
          stroke="#111111"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Bold steal label */}
        <text
          x="96"
          y="69"
          textAnchor="middle"
          fill="#111111"
          fontFamily="monospace"
          fontSize="16"
          fontWeight="700"
        >
          ₹499
        </text>
        {/* Minimal barcode */}
        <path
          d="M72 79v14M76 79v14M82 79v14M85 79v14M91 79v14M97 79v14M100 79v14M106 79v14M110 79v14M116 79v14M120 79v14"
          stroke="#111111"
          strokeWidth="2"
        />
      </g>
      {/* Accent burst */}
      <path
        d="M36 42l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z"
        fill="#111111"
      />
      <circle cx="44" cy="116" r="5" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
    </svg>
  );
}

