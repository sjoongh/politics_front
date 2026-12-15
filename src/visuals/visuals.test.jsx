import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'fs';
import { subjectOf, leadSubjects } from './subject';
import ReportFigure, { recordedVote, voteDots } from './ReportFigure';
import { portraitPath } from '../member/Portrait';
import names from '../member/portraits.json';

test('표시명 우선, 번호나 인명만으로 사건을 추정하지 않음', () => {
  expect(subjectOf({ title: '장관', display_title: '인사청문회' })).toBe('hearing');
  expect(subjectOf({ title: '김가람' })).toBe('assembly');
  expect(subjectOf({ title: '추경 예산안' })).toBe('budget');
  expect(subjectOf({ title: '총선 선거구' })).toBe('ballot');
  expect(leadSubjects(['임명', '탄핵', '사퇴 요구'].map((title) => ({ title })))).toEqual(['sign', 'court', 'hearing']);
  expect(new Set(leadSubjects([{}, {}, {}, {}])).size).toBe(3);
  expect(leadSubjects([])).toEqual([]);
});

test('정확한 본회의 수치만 시각화하고 불완전하면 이슈 삽화로 대체', () => {
  const issue = { title: '법률안', digest: { counts: { media: 77 } } };
  const row = { kind: 'vote', title: '표결 안건', date: '2026-12-14', vote: { yes: 130, no: 55, abstain: 0 } };
  const html = renderToStaticMarkup(<ReportFigure issue={issue} records={[row]} />);
  expect(html).toContain('총 185표');
  expect(html).toContain('표결 안건');
  expect(html).not.toContain('77건');
  for (const vote of [{}, { yes: 12, no: 1 }, { yes: -1, no: 12, abstain: 1 },
    { yes: 300, no: 1, abstain: 0 }, { yes: 0, no: 0, abstain: 0 }]) {
    expect(recordedVote([{ ...row, vote }])).toBeUndefined();
  }
  const art = renderToStaticMarkup(<ReportFigure issue={issue} records={[]} />);
  expect(art).toContain('data-art="sign"');
  expect(art).toContain('보도 77건');
  expect(art).not.toContain('본회의 표결');
});

test('1~300표 각각의 찬반·기권 개수를 그대로 그린다', () => {
  for (let total = 1; total <= 300; total += 1) {
    const yes = Math.floor(total / 2);
    const no = Math.floor(total / 4);
    const counts = { yes, no, abstain: total - yes - no };
    const points = voteDots(counts);
    expect(points).toHaveLength(total);
    expect(points.every(({ x, y }) => x >= 4 && x < 257 && y >= 4 && y < 128)).toBe(true);
    for (const key of Object.keys(counts)) expect(points.filter((d) => d.key === key)).toHaveLength(counts[key]);
  }
});

test('제공된 의원 사진은 검증된 고유 코드와 이름이 모두 일치할 때만 사용', () => {
  for (const [id, name] of Object.entries(names)) {
    const src = portraitPath({ id, name });
    expect(src).toBe('/portraits/' + id + '.webp');
    expect(fs.readFileSync('public' + src).toString('ascii', 8, 12)).toBe('WEBP');
    expect(portraitPath({ id, name: name + '2' })).toBeNull();
    expect(portraitPath({ id, name, assembly_id: 'other' })).toBeNull();
  }
  expect(portraitPath({ id: '../x', name: '김가람', photo_url: 'https://example.org/x' })).toBeNull();
});
