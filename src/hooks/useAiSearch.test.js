import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useAiSearch } from './useNewsHooks';
import { aiSearchNews } from './useNews';
import { trackSearch } from '../analytics';

jest.mock('./useNews', () => ({ aiSearchNews: jest.fn() }));
jest.mock('../analytics', () => ({ trackSearch: jest.fn() }));
let root, current;
function Probe({ query }) {
  current = useAiSearch(query);
  return null;
}
const search = (query) => act(async () => { root.render(<Probe query={query} />); });
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  root = createRoot(document.createElement('div'));
});
afterEach(() => {
  act(() => root.unmount());
  delete global.IS_REACT_ACT_ENVIRONMENT;
  jest.clearAllMocks();
});

test('요청이 취소되어도 늦게 도착한 응답은 최신 결과와 검색 통계에 영향이 없다', async () => {
  let resolveFirst;
  const latest = { items: [{ id: 'new' }] };
  aiSearchNews.mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
    .mockResolvedValueOnce(latest);
  await search('첫 검색');
  const { signal } = aiSearchNews.mock.calls[0][1];
  await search('두 번째');
  expect(signal.aborted).toBe(true);
  await act(async () => resolveFirst({ items: [{ id: 'old' }] }));
  expect(current.result).toBe(latest);
  expect(trackSearch).toHaveBeenCalledTimes(1);
  await search('');
  expect(current.result).toBeUndefined();
  expect(aiSearchNews).toHaveBeenCalledTimes(2);
});

test('실패와 잘못된 응답은 다시 시도할 수 있고 정상 0건과 구분한다', async () => {
  aiSearchNews.mockRejectedValueOnce(new Error('503')).mockResolvedValueOnce(null).mockResolvedValueOnce({ items: [] });
  await search('법안');
  expect(current.error).toBe(true);
  await act(async () => current.reload());
  expect(current.error).toBe(true);
  await act(async () => current.reload());
  expect(current.result.items).toEqual([]);
  expect(current.error).toBeUndefined();
  expect(aiSearchNews.mock.calls.map(([q]) => q)).toEqual(['법안', '법안', '법안']);
});
