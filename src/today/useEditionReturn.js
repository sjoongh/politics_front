import { useLayoutEffect, useRef } from 'react';

// 히스토리 항목별로 복귀에 필요한 위치만 잠시 보관한다.
const positions = new Map();

export function useEditionReturn(key, edition, feed, isToday) {
  const restored = useRef(null);
  useLayoutEffect(() => {
    if (restored.current === key || edition.loading || (isToday && feed.loading)) return;
    const saved = positions.get(key);
    if (isToday && saved && feed.items.length < saved.size && feed.hasMore && !feed.error) {
      feed.loadMore();
      return;
    }
    restored.current = key;
    if (!saved) { window.scrollTo(0, 0); return; }
    const anchor = [...document.querySelectorAll('.today a')].find((a) => a.pathname === saved.path);
    window.scrollTo(0, saved.scroll);
    anchor?.focus({ preventScroll: true });
  }, [key, edition.loading, isToday, feed]);

  const remember = (e) => {
    const link = e.target.closest('a');
    if (!link?.pathname.startsWith('/issues/') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const open = [...e.currentTarget.querySelectorAll('[data-section][aria-expanded=true]')].map((el) => el.dataset.section);
    positions.delete(key);
    if (positions.size >= 12) positions.delete(positions.keys().next().value);
    positions.set(key, { open, path: link.pathname, scroll: window.scrollY, size: feed.items.length });
  };
  return { remember, open: positions.get(key)?.open || [] };
}
