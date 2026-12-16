import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useListPane } from './useMediaQuery';
import { usePaged } from './usePaged';
import { useMembers } from './useMembers';
import { getMembers } from './members';

jest.mock('./members', () => ({ getMembers: jest.fn() }));
const originalMatch = window.matchMedia;
const fetchPage = jest.fn();
let root, pane, page, people;

function Probe({ id }) {
  pane = useListPane(id);
  page = usePaged(fetchPage, 'rank', pane.loadList);
  people = useMembers(pane.loadList);
  return null;
}
const open = (id) => act(async () => { root.render(<Probe id={id} />); });

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  root = createRoot(document.createElement('div'));
  fetchPage.mockImplementation(async (cursor) => ({ items: [cursor || 'a'], nextCursor: cursor ? null : 'b' }));
  getMembers.mockResolvedValue([{ id: 'm1' }]);
});
afterEach(() => {
  act(() => root.unmount());
  window.matchMedia = originalMatch;
  delete global.IS_REACT_ACT_ENVIRONMENT;
  jest.clearAllMocks();
});

test('모바일 상세 직접 진입 시 목록 보류, 목록을 본 뒤 상세를 왕복하면 추가 페이지도 보존', async () => {
  await open('a');
  expect(pane.detailOnly).toBe(true);
  expect(fetchPage).not.toHaveBeenCalled();
  expect(getMembers).not.toHaveBeenCalled();
  await open(null);
  await act(async () => { page.loadMore(); });
  await open('b');
  await open(null);
  expect(fetchPage.mock.calls).toEqual([[null], ['b']]);
  expect(page.items).toEqual(['a', 'b']);
  expect(getMembers).toHaveBeenCalledTimes(1);
  expect(people.members).toEqual([{ id: 'm1' }]);
});

test('넓은 화면의 상세 직접 진입은 목록도 즉시 표시한다', async () => {
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  await open('a');
  expect(pane.split).toBe(true);
  expect(page.items).toEqual(['a']);
  expect(people.members).toEqual([{ id: 'm1' }]);
});
