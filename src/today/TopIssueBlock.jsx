import React from 'react';
import { Link } from 'react-router';
import { collectionTime, issueHeading } from '../issue/format';
import IssueArt from '../visuals/IssueArt';
import Badge from '../ui/Badge';
import StanceChip from '../issue/StanceChip';
import { voteLabel, shownSummary } from '../hooks/issueShape';

export default function TopIssueBlock({ snap, index, subject }) {
  const c = snap.counts || {};
  const stance = (snap.stance || []).filter((s) => s.basis === 'official' || s.basis === 'vote').slice(0, 3);
  const summary = shownSummary(snap);
  const at = collectionTime(snap.media_at);
  const heading = issueHeading(snap);
  const rec = [];
  const vl = voteLabel(snap.vote);
  if (vl) rec.push(`표결 ${vl}${snap.vote && snap.vote.result ? ` ${snap.vote.result}` : ''}`);
  if (c.gov) rec.push(`정부 발표 ${c.gov}`);
  if (c.bill) rec.push(`법안 ${c.bill}`);
  return (
    <Link to={`/issues/${snap.id}`} state={{ fromEdition: true }} className={index === 0 ? 'top-issue is-lead' : 'top-issue'}>
      {subject && <IssueArt subject={subject} small={index !== 0} />}
      <span className="top-issue__no num">{String(index + 1).padStart(2, '0')}</span>
      <div className="top-issue__body">
        <div className="top-issue__meta">
          {snap.status && snap.status !== '진행중' && <Badge kind="status" value={snap.status} />}
          {snap.category && snap.category !== '정치' && <Badge kind="category" value={snap.category} />}
          {!snap.display_title && heading?.startsWith('‘') && <span>보도 표현</span>}
          {!!c.media && <span className="num">보도 {c.media}건</span>}
          {at && <time className="num" dateTime={snap.media_at}>{at} 수집</time>}
        </div>
        <h2 className="top-issue__title">{heading}</h2>
        <div className="top-issue__grid">
          {summary && <><b>{snap.has_report ? 'AI 기사' : '무슨 일'}</b><span>{summary}</span></>}
          {stance.length > 0 && <><b>입장</b><span className="top-issue__stance">{stance.map((s, i) => <StanceChip key={i} actor={s.actor} position={s.position} basis={s.basis} />)}</span></>}
          {rec.length > 0 && <><b>공식 기록</b><span className="num">{rec.join(' · ')}</span></>}
        </div>
      </div>
    </Link>
  );
}
