import { remainingIssues, normalizeIssue, counts, hasOfficial, officialStance, voteLabel, normalizePage, shownSummary } from './issueShape';

test('no digest is null', () => {
  const i = normalizeIssue({ id: 'a', title: 't' });
  expect(i.digest).toBeNull(); expect(counts(i)).toBeNull(); expect(hasOfficial(i)).toBe(false);
});
test('counts and official', () => {
  const i = normalizeIssue({ id: 'a', digest: { counts: { gov: 1, bill: 0, vote: 0, media: 5 } } });
  expect(counts(i)).toEqual({ gov: 1, bill: 0, vote: 0, media: 5 }); expect(hasOfficial(i)).toBe(true);
});
test('zero counts not official', () => {
  expect(hasOfficial(normalizeIssue({ digest: { counts: { gov: 0, bill: 0, vote: 0, media: 3 } } }))).toBe(false);
});
test('vote label', () => {
  expect(voteLabel({ yes: 182, no: 61 })).toBe('182:61');
  expect(voteLabel({ yes: 0, no: 0, abstain: 0 })).toBeNull();
  expect(voteLabel(null)).toBeNull();
});
test('official stance filters press', () => {
  expect(officialStance(normalizeIssue({ digest: { stance: [{ basis: 'press' }, { basis: 'vote' }, { basis: 'official' }] } }))).toHaveLength(2);
});
test('issue_type derived from auto_key or field', () => {
  expect(normalizeIssue({ id: 'x', issue_type: 'bill' }).type).toBe('bill');
  expect(normalizeIssue({ id: 'x', auto_key: 'news:1' }).type).toBe('news');
  expect(normalizeIssue({ id: 'x' }).type).toBe('manual');
});
test('normalizePage accepts v2 and legacy array', () => {
  expect(normalizePage({ items: [{ id: '1' }], next_cursor: 'c' })).toEqual({ items: [expect.objectContaining({ id: '1' })], nextCursor: 'c' });
  expect(normalizePage([{ id: '2' }])).toEqual({ items: [expect.objectContaining({ id: '2' })], nextCursor: null });
  expect(normalizePage(null)).toEqual({ items: [], nextCursor: null });
});

test('summary hidden when empty or same as title', () => {
  expect(shownSummary({ title: '‘두 국가’ 논란', summary: '‘두 국가’ 논란' })).toBeNull();
  expect(shownSummary({ title: '‘언행 논란’', summary: '' })).toBeNull();
  expect(shownSummary({ title: '‘하이에나 떼들’ 논란', summary: "최민희 '하이에나 떼들' 발언 사과" })).toBe("최민희 '하이에나 떼들' 발언 사과");
  expect(shownSummary({ title: '국민연금법', summary: '가결 · 8.20 표결 · 찬성 156 · 반대 9 · 기권 12' })).toBe('가결 · 8.20 표결 · 찬성 156 · 반대 9 · 기권 12');
});

test('구 스냅샷의 자동 보도 요약을 숨기고 검수된 기사 제목은 표시한다', () => {
  const old = { id: 'issue_news_a', title: '청문회', summary: '예전 기사 발췌' };
  expect(shownSummary(old)).toBeNull();
  expect(shownSummary({ ...old, id: 'issue_bill_a' })).toBeNull();
  expect(shownSummary({ id: 'issue_bill_a', summary_basis: 'bill', summary: '표결 기록' })).toBe('표결 기록');
  expect(shownSummary({ issue_type: 'news', summary: old.summary })).toBeNull();
  expect(shownSummary({ ...old, has_report: true, summary: '인사청문회 기한과 절차' })).toBe('인사청문회 기한과 절차');
});

test('오늘판 대표와 중복 이슈가 더 보기 피드에 다시 나타나지 않는다', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  expect(remainingIssues(items, { top_issues: [items[0]], duplicate_issue_ids: ['b'] })).toEqual([items[2]]);
  expect(remainingIssues(items, { top_issues: [items[0]] })).toEqual(items.slice(1));
  expect(remainingIssues(items, null)).toEqual(items);
});
