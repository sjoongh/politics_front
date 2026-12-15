import { statusKind, positionLabel, tallyWidths, shortDate, basisLabel, formatCount, collectionTime, issueHeading } from './format';

test('status kinds', () => {
  expect(statusKind('가결')).toBe('pass'); expect(statusKind('진행중')).toBe('live'); expect(statusKind('계류')).toBe('live');
  expect(statusKind('부결')).toBe('fail'); expect(statusKind('소강')).toBe('etc'); expect(statusKind(undefined)).toBe('etc');
});
test('tally widths sum 100', () => {
  const w = tallyWidths({ yes: 182, no: 61, abstain: 9 });
  expect(w.yes + w.no + w.abstain).toBe(100); expect(w.yes).toBeGreaterThan(w.no);
  expect(tallyWidths({ yes: 0, no: 0, abstain: 0 })).toEqual({ yes: 0, no: 0, abstain: 0 });
  expect(tallyWidths(null)).toEqual({ yes: 0, no: 0, abstain: 0 });
});
test('short date', () => {
  expect(shortDate('2026-11-10T01:00:00Z')).toBe('11.10'); expect(shortDate('2026-11-08')).toBe('11.8');
  expect(shortDate('2026-11-08 12:00:00')).toBe('11.8'); expect(shortDate('')).toBe(''); expect(shortDate(null)).toBe('');
});
test('labels', () => {
  expect(positionLabel('oppose')).toBe('반대'); expect(positionLabel('support')).toBe('찬성'); expect(positionLabel('zzz')).toBe('');
  expect(basisLabel('vote')).toBe('표결'); expect(basisLabel('official')).toBe('공식 발표'); expect(basisLabel('press')).toBe('보도');
});
test('formatCount compacts thousands', () => {
  expect(formatCount(52)).toBe('52'); expect(formatCount(1234)).toBe('1.2천'); expect(formatCount(0)).toBe('0');
});

test('수집 시각은 한국 시간으로 표시하고 날짜만 있으면 시각을 만들지 않는다', () => {
  expect(collectionTime('2026-11-30T15:23:00.123456+00:00')).toBe('12.01 00:23');
  expect(collectionTime('2026-12-01 00:23:00+09:00')).toBe('12.01 00:23');
  expect(collectionTime('2026-12-01')).toBe('');
  expect(collectionTime('오류')).toBe('');
});

test('주제명 우선, 자동 생성 뉴스의 인용 표현과 수동 제목·법안 구별', () => {
  const news = { title: '‘김가람 사퇴’ 논란', id: 'issue_news_example' };
  expect(issueHeading({ ...news, display_title: '김가람 사퇴 요구' })).toBe('김가람 사퇴 요구');
  expect(issueHeading(news)).toBe('‘김가람 사퇴’');
  expect(issueHeading({ title: news.title })).toBe(news.title);
  expect(issueHeading({ type: 'bill', title: '개정안', law_name: '국회법' })).toBe('국회법');
});
