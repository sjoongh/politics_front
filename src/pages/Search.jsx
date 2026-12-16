import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Search as SearchIcon } from 'lucide-react';
import IssueRow from '../issue/IssueRow';
import { PhotoCredit, portraitPath } from '../member/Portrait';
import MemberRow from '../member/MemberRow';
import AiSearchResults from '../components/AiSearchResults';
import SourceBrowser from '../search/SourceBrowser';
import ErrorRetry from '../ui/ErrorRetry';
import Skeleton from '../ui/Skeleton';
import { matchIssues, matchMembers, normalizeQuery } from '../search/catalogMatch';
import { getIssues } from '../hooks/issues';
import { useMembers } from '../hooks/useMembers';
import { useAiSearch } from '../hooks/useNewsHooks';
import { useReader } from '../layout/AppFrame';
import './Search.css';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = normalizeQuery(params.get('q'));
  const [input, setInput] = useState(params.get('q') || '');
  const [issues, setIssues] = useState([]);
  const searching = !!q;
  const { members, error: memberError, refresh } = useMembers(searching);
  const [issueError, setIssueError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const ai = useAiSearch(q);
  const { openArticle } = useReader();

  useEffect(() => {
    if (!searching) return undefined;
    let active = true;
    setIssueError(false);
    getIssues(null, 200).then((rows) => { if (active) setIssues(rows); })
      .catch(() => { if (active) setIssueError(true); });
    return () => { active = false; };
  }, [searching, attempt]);
  useEffect(() => { setInput(params.get('q') || ''); }, [params]);

  const issueHits = useMemo(() => matchIssues(issues, q), [issues, q]);
  const memberHits = useMemo(() => matchMembers(members, q), [members, q]);
  const submit = (e) => {
    e.preventDefault();
    const term = input.trim();
    if (q && normalizeQuery(term) === q) { ai.reload(); return; }
    setParams(term ? { q: term } : {}, { replace: false });
  };

  return (
    <div className="search">
      <form className="search__box" role="search" onSubmit={submit}>
        <SearchIcon size={18} aria-hidden="true" />
        <input type="search" name="q" autoComplete="off" value={input} onChange={(e) => setInput(e.target.value)} placeholder="이슈·의원·기사 검색…" aria-label="검색어" />
        <button type="submit">검색</button>
      </form>
      {!q && (params.get('q')?.trim()
        ? <p role="status" className="search__hint">검색어는 두 글자 이상</p>
        : <SourceBrowser />)}
      {q && (
        <>
          {issueError && <ErrorRetry message="이슈를 불러오지 못했어요." onRetry={() => setAttempt((n) => n + 1)} />}
          {memberError && <ErrorRetry message="의원 정보를 불러오지 못했어요." onRetry={refresh} />}
          {issueHits.length > 0 && (
            <section><h2 className="section-title">이슈 {issueHits.length}</h2>
              <div className="hairline-list">{issueHits.map((i) => <IssueRow key={i.id} issue={i} />)}</div>
            </section>
          )}
          {memberHits.length > 0 && (
            <section><h2 className="section-title">의원 {memberHits.length}</h2>
              {memberHits.some(portraitPath) && <PhotoCredit />}
              <div className="hairline-list">{memberHits.map((m) => <MemberRow key={m.id} member={m} />)}</div>
            </section>
          )}
          <section>
            <h2 className="section-title">기사</h2>
            {ai.loading && <div role="status" aria-label="기사 검색 중"><Skeleton lines={2} rows={3} /></div>}
            {ai.error && <ErrorRetry message="기사를 검색하지 못했어요." onRetry={ai.reload} />}
            {!ai.loading && ai.result && (
              <AiSearchResults result={ai.result} query={q} onDetailClick={(type, content) => openArticle(content, (ai.result && ai.result.items) || [])} />
            )}
          </section>
        </>
      )}
    </div>
  );
}
