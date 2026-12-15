import React, { useState } from 'react';
import { initials } from '../utils/partyColors';
import names from './portraits.json';

const dataset = 'https://open.assembly.go.kr/portal/data/service/selectServicePage.do/OOWY4R001216HX11439';

export function portraitPath(member) {
  const id = member?.id;
  if (!member?.name || typeof names[id] !== 'string' || names[id] !== member.name) return null;
  if (member.assembly_id && member.assembly_id !== id) return null;
  return `/portraits/${id}.webp`;
}

export function PhotoCredit() {
  return (
    <a className="member-credit" href={dataset} target="_blank" rel="noreferrer">
      사진 출처 · 국회사무처 국회의원 정보 통합 API (공공누리 제1유형)
    </a>
  );
}

export default function Portrait({ member, large = false }) {
  const src = portraitPath(member);
  const [failed, setFailed] = useState(null);
  const show = src && src !== failed;
  if (large && !show) return null;
  return (
    <span className={large ? 'member-photo is-large' : 'member-photo'} aria-hidden="true">
      {show ? <img alt="" width="88" height="112" src={src} loading={large ? 'eager' : 'lazy'}
        decoding="async" onError={() => setFailed(src)} /> : initials(member.name)}
    </span>
  );
}
