import React from 'react';

const paper = '#fff9e7';
const gold = '#f0bb58';

export function Document({ ink, mid, light, dots, sign }) {
  return (
    <>
      <g transform="translate(634 230) rotate(-12)">
        <path fill={ink} d="M-172-113H87l45 41v264h-304z" />
        <path fill={mid} d="M-160-120H92l45 41v275h-297z" />
        <path fill={paper} d="M-149-128H101l45 45v270h-295z" />
        <path fill={light} d="M101-128v45h45v11l-53-6z" />
        <path stroke={mid} strokeWidth="2" fill="none" d="M-128 168V-109H85M128-67v207" />
        <path stroke={ink} strokeWidth="8" d="M-94-76H39m-133 21h79" />
        <path stroke={mid} strokeWidth="4" d="M-94-24H80M-94-8H45M-94 8H83M-94 24H51M-94 40H-8" />
        <path fill={dots} d="M8-16l139-59v245H25L-8 109Z" />
        {sign && (
          <g transform="translate(-72 93)">
            <circle r="32" fill="#bf5735" />
            <circle r="24" fill="none" stroke={paper} strokeWidth="2" />
            <path d="M-12 8l4-16 7-4-3 19L9-6l3 10-6 8" fill="none" stroke={paper} strokeWidth="3" />
            <path fill="none" stroke={ink} strokeWidth="3" d="M45 8q37-55 27-29T61 6q32-36 25-17t10 1l9 2 9-7" />
          </g>
        )}
      </g>
      {sign && (
        <g transform="translate(663 302) rotate(-48)">
          <path fill={ink} d="M0 0l98-32 21 7 38-10 31-11h320v92H188l-31-11-38-10-21 7z" />
          <path fill={gold} d="M0 0l95-35q-3 18 18 19v32q-21 1-18 19z" />
          <path fill={paper} d="M0 0l95-35-24 21Z" />
          <path stroke={ink} strokeWidth="3" d="M0 0h75" />
          <circle cx="72" r="7" fill={ink} />
          <path fill={mid} d="M116-15l68-19h243v22H184l-68 5z" />
          <path fill={paper} d="M198-28h240v4H198z" />
          <path stroke={gold} strokeWidth="8" d="M115-22v44m62-60v76m12-83v90m151-89v88" />
        </g>
      )}
    </>
  );
}

export function Justice({ ink, mid, sun }) {
  return (
    <g transform="translate(681 8)">
      <path fill={ink} d="M-182 348v-24h372v24zm35-24v-19h294v19zm107-19l25-38 8-212h14l8 212 25 38z" />
      <path stroke={gold} strokeWidth="6" d="M-3 102v159m-22 9h50m-52 13h54m-169 32h285" />
      {[-1, 1].map((dir) => (
        <g key={dir} transform={`scale(${dir} 1)`}>
          <path fill="none" stroke={ink} strokeWidth="5" d="M60 203L131 88l71 115M131 88v115" />
          <path fill={ink} d="M46 202h170c-16 70-145 70-170 0Z" />
          <path fill={gold} d="M47 202h167c-38 30-129 30-167 0Z" />
          <path fill={mid} d="M96 226q58 13 106-6-41 49-106 6" />
          <path fill={ink} d="M0 63Q9 50 44 65T130 78l8 12Q78 102 49 88T0 91Z" />
          <circle cx="130" cy="83" r="12" fill={ink} />
          <circle cx="130" cy="83" r="5" fill={sun} />
        </g>
      ))}
      <path d="M0 3l17 32-17 20-17-20z" fill={ink} />
      <circle cy="75" r="31" fill={ink} />
      <circle cy="75" r="19" fill={gold} />
      <circle cy="75" r="9" fill={ink} />
    </g>
  );
}

function Microphone({ angle, color, ink, light }) {
  return (
    <g transform={`rotate(${angle})`}>
      <path fill={ink} d="M-18-127h36l-9 192H-9z" />
      <rect x="-47" y="-246" width="94" height="123" rx="45" fill={ink} />
      <path d="M-33-199q4-42 43-35" stroke={light} strokeWidth="7" fill="none" />
      <path stroke={color} strokeWidth="8" d="M-26-144h52" />
      <path fill={color} d="M-44-128h88v57h-88z" />
      <path fill={paper} d="M-26-116h17v32h-17zm25 9h26v7H-1zm0 15h18v7H-1z" />
      <path fill={ink} opacity=".22" d="M30-128h14v57H30z" />
    </g>
  );
}

export function Press({ ink, light, mid }) {
  return (
    <g transform="translate(673 309)">
      <path fill={paper} d="M-98-243l-41-47 24-9zm69-21 11-40 19 5zm128 34 33-45 17 16z" />
      <Microphone angle={-37} color={mid} ink={ink} light={light} />
      <Microphone angle={36} color="#b6543b" ink={ink} light={light} />
      <Microphone angle={-5} color="#bd812d" ink={ink} light={light} />
      <path fill={ink} d="M-236-23h472v21h-18l-15 71h-406l-15-71h-18Z" />
      <path stroke={light} strokeWidth="4" d="M-224-12h449" />
      <path fill={mid} d="M-172 6h344v51h-344z" />
    </g>
  );
}

export function Ballot({ ink, light, mid, dots }) {
  return (
    <g transform="translate(666 186)">
      <path fill={ink} d="M-143-37h286l34 75v144h-354V38Z" />
      <path fill={light} d="M-126-26h252l28 52h-308Z" />
      <path stroke={ink} strokeWidth="12" d="M-102 1h204" />
      <path fill={mid} d="M-155 52h311v125h-311z" />
      <path fill={dots} d="M-155 52h311l-229 125h-82z" />
      <path fill={paper} d="M-74 0l-41-97L41-162 102-16 67 0Z" />
      <g transform="translate(-8 -69) rotate(-23)">
        <circle r="43" fill="none" stroke="#b6543b" strokeWidth="10" />
        <path stroke="#b6543b" strokeWidth="9" d="M0-39v79M0 0h42M0 0l28-26" />
      </g>
      <path stroke={light} strokeWidth="8" d="M-95 96H67m-162 26H5" />
    </g>
  );
}

export function Budget({ ink, dots }) {
  return (
    <g transform="translate(661 187)">
      {[-110, 78].map((x) => (
        <g key={x} transform={`translate(${x} 116)`}>
          {Array.from({ length: x < 0 ? 6 : 3 }, (_, n) => (
            <g key={n} transform={`translate(0 ${-n * 23})`}>
              <path fill={ink} d="M-94 0v22a94 24 0 0 0 188 0V0Z" />
              <ellipse rx="94" ry="24" fill={gold} />
              <path d="M-75 8v21m10-16v21m10-16v20" stroke={paper} strokeWidth="4" />
            </g>
          ))}
        </g>
      ))}
      <circle r="120" fill={ink} cx="62" cy="-40" />
      <circle r="108" fill={gold} cx="62" cy="-40" />
      <path fill={dots} d="M-24 24l159-142A108 108 0 0 1-24 24" />
      <path stroke={ink} strokeWidth="14" d="M-7-89L28 9l34-98L97 9l33-98M-12-54h148M-12-31h148" fill="none" />
    </g>
  );
}
