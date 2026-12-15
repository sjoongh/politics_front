import './legacy.css';
import React from 'react';
import { Sparkles, Info } from 'lucide-react';
import NewsCard from './NewsCard';

const PRESET_LABEL = { today: '오늘', recent: '최근', week: '이번 주', month: '이번 달', year: '올해' };

export default function AiSearchResults({ result, query, onDetailClick }) {
  if (!result) return null;
  const { parsed, items = [], mode, ai } = result;
  const isFallback = mode !== 'ai_structured';
  // AI 검색을 운영에서 꺼 둔 경우(disabled)는 상시 상태라 '사용할 수 없어' 안내를 띄우지 않는다
  const aiOff = isFallback && ai && ai.fallback_reason === 'disabled';

  const chips = [];
  if (parsed) {
    (parsed.keywords || []).forEach((k) => chips.push({ t: k, kind: 'kw' }));
    (parsed.entities || []).forEach((e) => chips.push({ t: e, kind: 'ent' }));
    (parsed.parties || []).forEach((p) => chips.push({ t: p, kind: 'ent' }));
    if (parsed.category) chips.push({ t: parsed.category, kind: 'cat' });
    if (parsed.date_preset && PRESET_LABEL[parsed.date_preset]) chips.push({ t: PRESET_LABEL[parsed.date_preset], kind: 'date' });
  }

  return (
    <div className="ai-search">
      <div className="section-head">
        <span className="section-head__title">
          {isFallback ? '키워드 일치' : <><Sparkles size={18} /> AI 검색 결과</>}
        </span>
        <span className="ai-search__count">{items.length}건</span>
      </div>

      {/* AI가 이해한 검색 */}
      {!isFallback && chips.length > 0 && (
        <div className="ai-search__interp">
          <span className="ai-search__interp-label">AI가 이해한 검색</span>
          <div className="ai-search__chips">
            {chips.map((c, i) => (
              <span key={i} className={`ai-chip ai-chip--${c.kind}`}>{c.t}</span>
            ))}
          </div>
        </div>
      )}
      {isFallback && !aiOff && (
        <div className="ai-search__fallback">
          <Info size={13} /> AI 해석을 사용할 수 없어 키워드 검색으로 보여드려요.
        </div>
      )}

      {/* 결과 목록 */}
      {items.length > 0 ? (
        <div className="news-list" style={{ marginTop: 14 }}>
          {items.map((news, idx) => (
            <NewsCard key={news.id || idx} item={news} type="news" compact onDetailClick={onDetailClick} />
          ))}
        </div>
      ) : (
        <div className="empty-rich">
          <p className="empty-rich__msg">'{query}' 결과 0건</p>
        </div>
      )}
    </div>
  );
}
