
import { useState, useEffect, useCallback, useRef } from 'react';
import { trackSearch } from '../analytics';
import { getAllNews, aiSearchNews, getForYou } from './useNews';

// 개인 맞춤 'For You' 피드 훅
export const useForYou = (enabled) => {
  const [result, setResult] = useState(null); // {mode, profile, items, count}
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getForYou(30);
      setResult(data);
    } catch (err) {
      setError(err.message || '맞춤 피드 조회 실패');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) refresh();
  }, [enabled, refresh]);

  return { result, loading, error, refresh };
};

// AI 자연어 검색 훅
export const useAiSearch = (query) => {
  const [state, setState] = useState(null);
  const [retry, setRetry] = useState(0);
  const current = useRef(null);
  useEffect(() => {
    if (!query) {
      setState(null);
      return undefined;
    }
    const controller = new AbortController();
    current.current = controller;
    setState({ query, loading: true });
    aiSearchNews(query, { signal: controller.signal }).then((data) => {
      if (controller.signal.aborted || current.current !== controller) return;
      if (!Array.isArray(data?.items)) { setState({ query, error: true }); return; }
      setState({ query, result: data });
      trackSearch({ mode: data.mode, queryLength: query.length, resultCount: data.count ?? data.items?.length ?? 0 });
    }, () => {
      if (!controller.signal.aborted && current.current === controller) setState({ query, error: true });
    });
    return () => controller.abort();
  }, [query, retry]);
  // 렌더부터 새 요청이 시작될 때까지 이전 검색의 응답을 숨긴다.
  return { ...(state?.query === query ? state : { loading: !!query }), reload: () => setRetry((n) => n + 1) };
};

// 뉴스 전체 데이터 대시보드용
export const useNews = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getAllNews();
      setData(result);
    } catch (err) {
      setError(err.message || '데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refreshData: fetchData };
};

// 뉴스 검색 기능