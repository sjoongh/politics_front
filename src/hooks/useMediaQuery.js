import { useEffect, useState } from 'react';

export function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const on = (e) => setMatches(e.matches);
    mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on);
    setMatches(mq.matches);
    return () => { mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on); };
  }, [query]);
  return matches;
}

export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');

// 모바일에서 상세 링크를 곧바로 열면 목록은 보일 때까지 보류한다.
// 한 번 연 목록은 상세 이동·화면 회전 중에도 커서와 스크롤을 보존한다.
export function useListPane(id) {
  const desktop = useIsDesktop();
  const detailOnly = !desktop && !!id;
  const [opened, setOpened] = useState(!detailOnly);
  useEffect(() => { if (!detailOnly) setOpened(true); }, [detailOnly]);
  return { split: desktop && !!id, detailOnly, loadList: opened || !detailOnly };
}
