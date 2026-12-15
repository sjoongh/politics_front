// 공개 제목만 읽고 특정 인물·발생 여부를 그림으로 추정하지 않는다.
const themes = [
  ['court', /탄핵|대법원|판결|재판|헌재|법원|사법/],
  ['hearing', /청문회|국정감사|기자회견|브리핑|사퇴|공청회|발언|토론|연설/],
  ['sign', /임명|인사청문|내정|인선|장관|임명장|협약|공포|서명|법률안|개정안/],
  ['ballot', /투표|선거|표결|공천|당선|재선/],
  ['budget', /예산|경제|물가|환율|금리|세금|추경|증시|금융/],
];

export function subjectOf(issue) {
  const title = issue.display_title || issue.law_name || issue.title || '';
  const key = themes.find(([, rule]) => rule.test(title))?.[0];
  if (key) return key;
  if (issue.vote || issue.digest?.vote) return 'ballot';
  if (issue.type === 'bill' || issue.id?.startsWith('issue_bill_')) return 'sign';
  return 'assembly';
}

// 서로 다른 제목이 같은 주제면 같은 그림을 연달아 쓰지 않고 일반 국회·보도 삽화를 쓴다.
export function leadSubjects(items) {
  const used = new Set();
  return items.slice(0, 3).map((item) => {
    const key = [subjectOf(item), 'assembly', 'papers', 'hearing'].find((v) => !used.has(v));
    used.add(key);
    return key;
  });
}
