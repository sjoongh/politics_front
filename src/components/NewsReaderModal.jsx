import './legacy.css';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { ExternalLink, Share2, X } from 'lucide-react';
import { relatedNews } from '../utils/relatedNews';
import { articleShareUrl } from '../config/share';
import { trackShare, trackOpenOriginal, trackSelectContent } from '../analytics';

export default function NewsReaderModal({ article, pool = [], onClose }) {
  const [current, setCurrent] = useState(article);
  const panelRef = useRef(null);

  useEffect(() => { setCurrent(article); }, [article]);
  useEffect(() => { if (current?.id) trackSelectContent('news', current.id); }, [current?.id]);

  // 관련 기사 클릭으로 내용이 바뀌면 스크롤 상단으로
  useEffect(() => { if (panelRef.current) panelRef.current.scrollTop = 0; }, [current]);

  // Esc 닫기
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const related = useMemo(() => relatedNews(current, pool, 3), [current, pool]);

  if (!current) return null;
  const openOriginal = () => {
    if (/^https?:\/\//i.test(current.source_url)) {
      trackOpenOriginal(current.id, current.source);
      window.open(current.source_url, '_blank', 'noopener,noreferrer');
    }
  };

  const share = async () => {
    const shareUrl = current.id ? articleShareUrl(current.id) : window.location.href;
    const shareData = { title: current.title, url: shareUrl };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        trackShare('article', current.id, 'native');
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('링크를 복사했어요');
        trackShare('article', current.id, 'clipboard');
      } else {
        toast('공유를 지원하지 않는 환경이에요');
      }
    } catch (_) { /* 사용자가 공유 취소 */ }
  };

  return (
    <div className="bk-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="bk-modal__panel reader"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="언론사 보도"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="bk-modal__close" onClick={onClose} aria-label="닫기"><X size={18} /></button>

        <h2 className="reader__title">{current.title}</h2>
        <div className="reader__meta">
          <span className="bk-card__src">{current.source}</span>
        </div>

        {related.length > 0 && (
          <div className="reader__related">
            <div className="issue-section-title">관련 기사</div>
            {related.map((r) => (
              <button key={r.id} className="reader__related-item" onClick={() => setCurrent(r)}>
                <span className="reader__related-title">{r.title}</span>
                <span className="reader__related-src">
                  {r.source}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="reader__actions">
          <button className="btn btn--primary reader__action-main" onClick={openOriginal} disabled={!current.source_url}>
            원문 보기 <ExternalLink size={15} />
          </button>
          <button className="btn btn--outline reader__action-share" onClick={share} aria-label="공유">
            <Share2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
