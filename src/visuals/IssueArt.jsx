import React, { useId } from 'react';
import { Assembly, Seoul } from './Seoul';
import { Ballot, Budget, Document, Justice, Press } from './Subjects';
import './visuals.css';

// 삽화 내부 인쇄색. 정당과 입장을 나타내는 색상과 독립적으로 사용한다.
const tones = {
  assembly: ['#142e46', '#417c85', '#90bebb', '#e3eee3', '#efa865'],
  sign: ['#152d44', '#3b7481', '#a4c8c1', '#f4e9cf', '#ee905b'],
  court: ['#272738', '#70545b', '#dfa577', '#f7e3bb', '#da6a48'],
  hearing: ['#182d47', '#436895', '#93b4cb', '#dee9ec', '#edb25a'],
  ballot: ['#132d3b', '#39736f', '#a5c4ae', '#f5e4c4', '#e98d60'],
  budget: ['#20323b', '#517262', '#9db896', '#e9e8cb', '#e3a742'],
  papers: ['#172944', '#57667c', '#aeb7c6', '#eee5d8', '#c87354'],
};

export default function IssueArt({ subject, small = false }) {
  const uid = useId().replace(/:/g, '');
  const [ink, mid, light, sky, sun] = tones[subject] || tones.assembly;
  const style = { ink, mid, light, sun, dots: `url(#${uid}dots)`, stripe: `url(#${uid}lines)` };
  const building = subject === 'assembly';
  const offset = building ? 275 : 675;
  return (
    <svg viewBox={small ? `${offset - 240} 0 480 360` : '0 0 960 360'}
      preserveAspectRatio="xMidYMid slice" className={small ? 'issue-art is-small' : 'issue-art'}
      aria-hidden="true" focusable="false" data-art={subject}>
      <defs>
        <pattern id={uid + 'dots'} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <circle cx="2.5" cy="2.5" r="1.1" fill={ink} opacity=".55" />
        </pattern>
        <pattern id={uid + 'lines'} width="6" height="5" patternUnits="userSpaceOnUse">
          <path stroke={ink} strokeWidth="2" d="M0 0v5" />
        </pattern>
      </defs>
      <path fill={sky} d="M-30 0h1020v360H-30z" />
      <Seoul {...style} />
      {(!small || building) && <g transform={building && !small ? 'translate(93 -64) scale(1.36)' : undefined}><Assembly {...style} /></g>}
      {subject === 'sign' && <Document {...style} sign />}
      {subject === 'papers' && <Document {...style} />}
      {subject === 'court' && <Justice {...style} />}
      {subject === 'hearing' && <Press {...style} />}
      {subject === 'ballot' && <Ballot {...style} />}
      {subject === 'budget' && <Budget {...style} />}
    </svg>
  );
}
