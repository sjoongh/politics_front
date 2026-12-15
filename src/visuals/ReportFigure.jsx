import React from 'react';
import IssueArt from './IssueArt';
import { subjectOf } from './subject';

const groups = [['yes', '찬성'], ['no', '반대'], ['abstain', '기권']];

export function recordedVote(records) {
  return records.find(({ kind, title, vote }) => {
    if (kind !== 'vote' || !title || !vote) return false;
    const values = groups.map(([key]) => vote[key]);
    if (!values.every((n) => Number.isInteger(n) && n >= 0)) return false;
    const total = values.reduce((a, b) => a + b);
    return total > 0 && total <= 300;
  });
}

// 각 점은 실제 투표 한 표다. 총 투표수에 맞춰 반원 둘레에 비례해 열별로 나눈다.
export function voteDots({ yes, no, abstain }) {
  const total = yes + no + abstain;
  const rows = Math.max(1, Math.round(Math.sqrt(total / 5)));
  const radii = Array.from({ length: rows }, (_, i) => 50 + 72 * (i + 1) / rows);
  const sum = radii.reduce((a, b) => a + b);
  const dots = [];
  let through = 0;
  for (const radius of radii) {
    through += radius;
    const size = Math.round(total * through / sum) - dots.length;
    for (let j = 0; j < size; j += 1) {
      const angle = Math.PI * (j + 0.5) / size;
      dots.push({ angle, x: 130 - radius * Math.cos(angle), y: 127 - radius * Math.sin(angle) });
    }
  }
  return dots.sort((a, b) => a.angle - b.angle).map(({ x, y }, i) => ({
    x, y, key: i < yes ? 'yes' : i < yes + no ? 'no' : 'abstain',
  }));
}

export default function ReportFigure({ issue, records }) {
  const row = recordedVote(records);
  if (!row) {
    const c = issue.digest?.counts;
    const stats = [['media', '보도'], ['gov', '정부 발표'], ['bill', '법안'], ['vote', '표결']]
      .filter(([key]) => Number.isInteger(c?.[key]) && c[key] > 0);
    return (
      <figure className="report-figure">
        <IssueArt subject={subjectOf(issue)} />
        {!!stats.length && <figcaption className="report-figure__caption num">
          <b>이슈에 연결된 자료</b>
          {stats.map(([key, name]) => <span key={key}>{name} {c[key]}건</span>)}
        </figcaption>}
      </figure>
    );
  }
  const { vote } = row;
  const total = vote.yes + vote.no + vote.abstain;
  return (
    <figure className="report-figure report-figure--vote">
      <figcaption>
        <b>{row.date && row.date.slice(0, 10)} 본회의 표결</b>
        <p>{row.title}</p>
      </figcaption>
      <div className="report-figure__votes">
        <svg viewBox="0 0 260 132" aria-hidden="true" focusable="false">
          {voteDots(vote).map(({ x, y, key }, i) => (
            <circle key={i} cx={x} cy={y} r="3.1" className={'vote-dot--' + key} />
          ))}
        </svg>
        <strong className="num">총 {total}표</strong>
      </div>
      <div className="report-figure__caption num">
        {groups.map(([key, name]) => <span key={key}><i className={'vote-dot--' + key} />{name} <b>{vote[key]}</b></span>)}
        {vote.result && <b>{vote.result}</b>}
      </div>
    </figure>
  );
}
