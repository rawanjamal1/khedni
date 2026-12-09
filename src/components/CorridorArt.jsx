import { useId } from "react";

const road = "M45 260 C145 272 147 175 245 205 S340 260 410 169 S475 97 550 95";
const points = [[45, 260], [246, 205], [410, 169], [550, 95]];

export default function CorridorArt({ stop, captain = false }) {
  const sky = useId();
  const point = points[stop];
  return (
    <svg className="corridor-art" viewBox="0 0 600 345" role="img" aria-label="Winding road from the Danniyeh mountains to the Tripoli coast">
      <defs><linearGradient id={sky} x2="0" y2="1"><stop stopColor="#142b40" /><stop offset="1" stopColor="#214a58" /></linearGradient></defs>
      <rect width="600" height="345" fill={`url(#${sky})`} />
      <circle cx="475" cy="69" r="32" fill="#ffc021" />
      <path d="M0 184 88 43l65 74 51-51 134 128H0" fill="#274b55" />
      <path d="m0 207 110-103 81 77 87-53 125 91H0" fill="#366363" />
      <path d="M340 173q120-25 260-51v139H340Z" fill="#508c8d" />
      <path d="M0 215q112-54 224 1t181-30q113-106 195-73v232H0Z" fill="#192f40" />
      <g fill="#adc5b6">{[469, 487, 510, 532, 554, 575].map((x, index) => <path key={x} d={`M${x} 121v-${20 + index % 3 * 12}h15v${20 + index % 3 * 12}Z`} />)}</g>
      <path d={road} fill="none" stroke="#617789" strokeWidth="27" strokeLinecap="round" />
      <path d={road} fill="none" stroke="#102034" strokeWidth="23" strokeLinecap="round" />
      <path d={road} fill="none" stroke="#b6c8cc" strokeDasharray="7 8" strokeWidth="2" />
      {points.map(([x, y], index) => <circle key={x} cx={x} cy={y} r="5" fill={index === stop ? "#ffc021" : "#39f5c5"} />)}
      <g className={point ? "corridor-marker" : "corridor-car"} style={point ? { transform: `translate(${point[0]}px,${point[1]}px)` } : undefined}>
        <rect x="-13" y="-7" width="26" height="14" rx="5" fill={captain ? "#ffc021" : "var(--accent-color)"} />
        <path d="M-5-5H4v10h-9Z" fill="#0d1728" />
        {!point && <animateMotion path={road} dur="8s" rotate="auto" fill="freeze" />}
      </g>
      <text x="25" y="310" fill="#f3faf8" fontSize="15">Danniyeh</text>
      <text x="505" y="64" fill="#f3faf8" fontSize="15">Tripoli</text>
    </svg>
  );
}
