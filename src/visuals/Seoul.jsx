import React from 'react';

// 가로로 긴 판형과 섬네일에서 공통으로 사용하는 여의도 풍경.
const towers = [[-5,55,88], [48,32,57], [89,53,114], [146,26,90], [260,28,57],
  [446,38,76], [486,46,121], [538,27,142], [573,28,90], [610,39,111], [660,49,66],
  [774,46,96], [828,32,174], [866,43,127], [918,52,95]];

export function Seoul({ ink, mid, light, sun, dots, stripe }) {
  return (
    <>
      <circle cx="174" cy="125" r="90" fill={sun} />
      <path fill="#fff9e9" opacity=".8" d="M0 69h66l28-10h35l11 5 65 5H0m292-24h115l-29-6-29 1-10-5h-24l-8 5h-10zm74 55h228l-18-5h-62l-45-9h-36l-15 8zm375-41h213l-54-4-17-9h-35l-26 8z" />
      <path fill={light} d="M0 142l59 15 70-33 55 22 22-13 64 22 41-8 38 13 72-41 18 6 29-17 23 12 12-5 46 34 55-28 36 17 50-25 58 40 31-12 71 2 70-31 70 20v139H0z" />
      <path fill={mid} d="M0 179l87-28 46 19 28-12 63 41 87-21 48-24 53 32 49-13 32 11 47-19 27 14 95-34 54 29 91-15 112 33 51-9v93H0z" />
      <path fill={dots} d="M0 182l138-30 74 36 176-20 73 14 60-15 120-14 139 48 180-37v110H0z" />
      {towers.map(([x, w, h]) => (
        <g key={x} transform={`translate(${x} ${260 - h})`}>
          <path fill={mid} d={`M0 0l${w * .65} -8 ${w * .35} 7 V${h}H0Z`} />
          <rect width={w} height={h} fill={stripe} />
          <rect width={w * .33} height={h} x={w * .67} fill={ink} opacity=".42" />
        </g>
      ))}
      <path fill={ink} d="M0 267v-46l28-12 20 8 36-22 42 12 86-10 79 29 121-8 49 13 42-20 70 14 74-10 158 2 95-23 60 20v70Z" />
      <path fill={mid} d="M0 267h960v93H0z" />
      <path stroke={light} strokeWidth="3" d="M0 278h500m112 0h348M0 304h89m30 0h85m44-14h315m-383 30h171m108 7h277m-654 8h147m-229 13h61m803-55h96" />
      <path fill="none" stroke={ink} strokeWidth="2.8" d="M430 66q11-3 18 5 9-16 23-14m-5 24q8-1 13 4 4-9 15-10M73 101q8-3 12 3 5-9 16-9" />
    </>
  );
}

export function Assembly({ ink, mid, light, stripe, dots }) {
  // 돔의 경선은 원근에 맞춰 가운데에서 양 옆으로 갈수록 간격이 좁아진다.
  return (
    <g transform="translate(285 0)">
      <path fill={ink} d="M-225 274h450v7h-450zm22-10h404v7h-404zm13-85h380v85h-380z" />
      <path fill={light} d="M-181 179H181V258H-181z" />
      <path fill={stripe} d="M-181 183H181V258H-181z" />
      <path fill={ink} d="M-181 179H181v19h-362zm0 57h362v4h-362zm0 17h362v5h-362z" />
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`translate(${i * 24 - 184} 181)`}>
          <path fill={ink} d="M0 0h17v77H0z" />
          <path fill="#fffae9" d="M0 0h9v77H0z" />
          <path fill={mid} d="M7 0h5v77H7z" />
        </g>
      ))}
      <path fill={ink} d="M-204 159h408v20h-408z" />
      <path fill="#fff7de" d="M-202 161h404v11h-404z" />
      <path fill={mid} d="M-135 151h270v8h-270z" />
      <path fill={ink} d="M-110 151C-108 99-54 71 0 70c54 1 108 29 110 81Z" />
      <path fill={mid} d="M-108 149Q-94 77 0 72Q66 83 67 149Z" />
      <path fill={light} d="M-105 147Q-87 84 0 73Q-58 80-58 147Z" />
      <path fill={dots} d="M-44 147Q-42 89 0 73Q76 86 79 147Z" />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M0 72Q${(i - 6) * 15} 81 ${(i - 6) * 17} 149`} fill="none" stroke={ink} strokeWidth="2" />
      ))}
      <path fill={ink} d="M-120 145h240v5h-240zM-13 72l3-7h20l3 7zM-2 45h3v22h-3z" />
      <path stroke="#fff7de" strokeWidth="3" d="M-190 266h380m-413 10h445m-337-122h229" />
    </g>
  );
}
