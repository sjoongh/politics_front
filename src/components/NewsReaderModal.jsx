import './legacy.css';
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { ExternalLink, Share2, X } from 'lucide-react';
import { relatedNews } from '../utils/relatedNews';
import { articleShareUrl } from '../config/share';
import { trackShare, trackOpenOriginal, trackSelectContent } from '../analytics';

export default function NewsReaderModal({ article, pool = [], onClose }) {
  const [current, setCurrent] = useState(article);
  const panelRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => { setCurrent(article); }, [article]);
  useEffect(() => { if (current?.id) trackSelectContent('news', current.id); }, [current?.id]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (!panelRef.current) return;
    panelRef.current.scrollTop = 0;
    closeRef.current.focus({ preventScroll: true });
  }, [current]);

  const keepFocus = (e) => {
    if (e.key !== 'Tab') return;
    const buttons = panelRef.current.querySelectorAll('button:enabled');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if ((e.shiftKey && e.target === first) || (!e.shiftKey && e.target === last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  };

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
    <dialog ref={dialogRef} className="bk-modal" aria-modal="true" aria-labelledby="reader-title"
      onKeyDown={keepFocus} onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bk-modal__panel reader" ref={panelRef}>
        <button ref={closeRef} className="bk-modal__close" onClick={onClose} aria-label="닫기"><X size={18} /></button>

        <h2 id="reader-title" className="reader__title">{current.title}</h2>
        <div className="reader__meta">
          <span className="bk-card__src">{current.source}</span>
        </div>

        <div className="reader__actions">
          <button className="btn btn--primary reader__action-main" onClick={openOriginal} disabled={!/^https?:\/\//i.test(current.source_url)}>
            원문 보기 <ExternalLink size={15} />
          </button>
          <button className="btn btn--outline reader__action-share" onClick={share} aria-label="공유">
            <Share2 size={16} />
          </button>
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
      </div>
    </dialog>
  );
}
