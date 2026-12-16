import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { ArrowLeft, ExternalLink, Share2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import ReportFigure from '../visuals/ReportFigure';
import { issueHeading, collectionTime } from '../issue/format';
import Badge from '../ui/Badge';
import AnchorTabs from '../ui/AnchorTabs';
import Skeleton from '../ui/Skeleton';
import ErrorRetry from '../ui/ErrorRetry';
import OfficialRecordList from '../issue/OfficialRecordList';
import StanceTable from '../issue/StanceTable';
import Timeline from '../issue/Timeline';
import PressSection from '../issue/PressSection';
import ProposerChips from '../issue/ProposerChips';
import { officialRecords, timelineItems, stanceRows, pressModel, hasProposers, proposerChips, relatedStatutes, detailSections } from '../issue/detailModel';
import { shownSummary } from '../hooks/issueShape';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useIssueDetail } from '../hooks/useIssueDetail';
import { goBackToList } from '../hooks/backRules';
import { useMembers } from '../hooks/useMembers';
import { useIsDesktop } from '../hooks/useMediaQuery';
import { useReader } from '../layout/AppFrame';
import { issueShareUrl } from '../config/share';
import { trackSelectContent, trackShare } from '../analytics';
import './IssueDetail.css';

export default function IssueDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const fromEdition = state?.fromEdition === true;
  const desktop = useIsDesktop();
  const { detail, loading, error, reload } = useIssueDetail(id);
  const { members } = useMembers(hasProposers(detail));
  const { openArticle } = useReader();
  const [active, setActive] = useState(null);
  useEffect(() => { setActive(null); }, [id]);
  useLayoutEffect(() => { if (fromEdition) window.scrollTo(0, 0); }, [id, fromEdition]);

  // 병합된 이슈면 응답 id로 URL 교체
  useEffect(() => {
    if (detail && detail.id && detail.id !== id) navigate(`/issues/${detail.id}`, { replace: true, state });
  }, [detail, id, navigate, state]);
  useEffect(() => { if (detail && detail.id) trackSelectContent('issue', detail.id); }, [detail]);

  const records = useMemo(() => (detail ? officialRecords(detail) : []), [detail]);
  const timeline = useMemo(() => (detail ? timelineItems(detail) : []), [detail]);
  const stance = useMemo(() => (detail ? stanceRows(detail) : []), [detail]);
  const press = useMemo(() => (detail ? pressModel(detail) : null), [detail]);
  const chips = useMemo(() => (detail ? proposerChips(detail, members) : []), [detail, members]);

  const summary = detail ? shownSummary(detail) : null;
  const heading = detail ? issueHeading(detail) : '';
  useDocumentTitle(heading || null);
  const close = () => goBackToList(navigate, `/issues${params.toString() ? `?${params}` : ''}`, desktop && !fromEdition);
  const share = async () => {
    const url = issueShareUrl(detail.id);
    const data = { title: `브리핑 코리아 · ${heading}`, text: heading, url };
    try {
      if (navigator.share) { await navigator.share(data); trackShare('issue', detail.id, 'native'); }
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); toast.success('링크를 복사했어요'); trackShare('issue', detail.id, 'clipboard'); }
    } catch (_) { /* 취소 */ }
  };
  const jump = (sec) => {
    setActive(sec);
    const el = document.getElementById(`sec-${sec}`);
    if (el) el.scrollIntoView({ block: 'start' });
  };

  const statutes = relatedStatutes(detail);
  const tabs = detailSections(records, stance, timeline, press);
  const selected = tabs.find((tab) => tab.id === active) || tabs[0];

  return (
    <article className="detail">
      <div className="detail__top">
        <button type="button" className="detail__back" onClick={close} aria-label={fromEdition ? '날짜별 브리핑으로 돌아가기' : desktop ? '닫기' : '이슈 목록으로'}>
          {desktop ? <X size={18} /> : <ArrowLeft size={18} />}{desktop ? '' : fromEdition ? '뒤로' : '이슈'}
        </button>
        {detail && <button type="button" className="detail__action" onClick={share}><Share2 size={16} /> 공유</button>}
      </div>
      {loading && <Skeleton lines={4} rows={2} />}
      {error && !loading && <ErrorRetry message={error} onRetry={reload} />}
      {detail && (
        <>
          <div className="detail__badges"><Badge kind="status" value={detail.status} /><Badge kind="category" value={detail.category} /></div>
          <h1 className="detail__title">{heading}</h1>
          {detail.display_title && detail.title?.startsWith('‘') && (
            <p className="detail__note">보도 표현 {detail.title.replace(/’ 논란$/, '’')}</p>
          )}
          {detail.report ? (
            <section className="detail__section">
              <p className="detail__note">브리핑코리아 AI 기사 · {detail.report.reviewed_on} 검수 · {detail.report.revision}판</p>
              <h2 className="section-title">{detail.report.headline}</h2>
              <ReportFigure issue={detail} records={records} />
              {detail.report.paragraphs.map(({ text }, i) => (
                <p className="detail__summary" key={i}>{text}</p>
              ))}
            </section>
          ) : (
            <>
              {summary && <p className="detail__summary">{summary}</p>}
              {/* allow-ui-rule */}{detail.auto_generated && detail.type === 'news' && <p className="detail__note">보도 제목을 자동 분류해 관련 없는 기사가 포함될 수 있습니다.</p>}
            </>
          )}

          {statutes.length > 0 && (
            <div className="detail__laws">
              <h2>관련 법령</h2>
              {statutes.map(({ url, label }) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  {label} <ExternalLink size={14} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}

          {tabs.length > 1 && <AnchorTabs tabs={tabs} active={selected.id} onSelect={jump} />}

          {records.length > 0 && (
            <section id="sec-records" className="detail__section">
              <h2 className="section-title">공식 기록</h2>
              <OfficialRecordList records={records} />
            </section>
          )}

          {stance.length > 0 && (
            <section id="sec-stance" className="detail__section">
              <h2 className="section-title">입장</h2>
              <StanceTable rows={stance} shownVoteTitles={records.filter((r) => r.kind === 'vote').map((r) => r.title)} />
            </section>
          )}

          {timeline.length > 0 && (
            <section id="sec-timeline" className="detail__section">
              <h2 className="section-title">타임라인</h2>
              <Timeline items={timeline} />
            </section>
          )}

          {press && press.total > 0 && (
            <section id="sec-press" className="detail__section">
              <h2 className="section-title">수집된 보도 분포 · {press.total}건</h2>
              {collectionTime(detail.media_at) && <p className="detail__note num">최근 수집 {collectionTime(detail.media_at)}</p>}
              <PressSection key={detail.id} issueId={detail.id} model={press} articles={detail.articles || []} articlesCursor={detail.articles_cursor}
                onOpenArticle={(a, pool) => openArticle(a, pool)} />
            </section>
          )}

          {chips.length > 0 && (
            <section className="detail__section">
              <h2 className="section-title">발의 의원</h2>
              <ProposerChips chips={chips} />
            </section>
          )}
        </>
      )}
    </article>
  );
}
