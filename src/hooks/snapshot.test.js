import { canonicalKey, withSnapshots, SNAPSHOT_FILES } from './snapshot';

const H = 3600 * 1000;
const NOW = Date.parse('2026-11-11T03:00:00Z'); // KST 12:00

function snapFile(request, generatedAt, data = { items: ['snap'] }) {
  return { request, generated_at: new Date(generatedAt).toISOString(), body: { success: true, message: '', data } };
}

function fakeFetch(map) {
  const calls = [];
  const impl = async (url) => {
    calls.push(url);
    const file = Object.keys(map).find((f) => url.includes(`/${f}`));
    if (!file || map[file] === 'fail') throw new Error('network');
    return { ok: true, json: async () => map[file] };
  };
  impl.calls = calls;
  return impl;
}

function fakeAdapter(result) {
  const calls = [];
  const impl = async (config) => {
    calls.push(config);
    if (result instanceof Error) throw result;
    return { data: result, status: 200, statusText: 'OK', headers: {}, config };
  };
  impl.calls = calls;
  return impl;
}

const issuesKey = '/api/issues?limit=30&sort=rank&v=2';
const cfg = (url, params) => ({ method: 'get', url, params, baseURL: 'https://api.example' });

test('canonical keys match the backend snapshot plan', () => {
  expect(canonicalKey(cfg('/api/issues', { v: 2, sort: 'rank', limit: 30 }))).toBe(issuesKey);
  expect(canonicalKey(cfg('/api/today', {}))).toBe('/api/today');
  expect(canonicalKey(cfg('https://api.example/api/members', { limit: 400 }))).toBe('/api/members?limit=400');
  expect(canonicalKey(cfg('/api/issues?limit=200', undefined))).toBe('/api/issues?limit=200');
  expect(canonicalKey(cfg('/api/issues', { limit: 30, sort: 'rank', v: 2, cursor: null }))).toBe(issuesKey);
  expect(Object.keys(SNAPSHOT_FILES).sort()).toEqual([
    '/api/issues?limit=200', '/api/issues?limit=30&sort=rank&v=2', '/api/issues?limit=50&sort=rank&v=2',
    '/api/members?limit=400', '/api/today',
  ]);
});

test('fresh snapshot is served without calling the API', async () => {
  const fetchImpl = fakeFetch({ 'issues-rank-30.json': snapFile(issuesKey, NOW - 1 * H) });
  const api = fakeAdapter({ success: true, data: { items: ['api'] } });
  const res = await withSnapshots(api, { fetchImpl, now: () => NOW })(cfg('/api/issues', { v: 2, sort: 'rank', limit: 30 }));
  expect(res.data.data.items).toEqual(['snap']);
  expect(res.status).toBe(200);
  expect(api.calls).toHaveLength(0);
});

test('stale snapshot defers to the API, and is the fallback when the API fails', async () => {
  const stale = snapFile(issuesKey, NOW - 5 * H);
  const ok = fakeAdapter({ success: true, data: { items: ['api'] } });
  const r1 = await withSnapshots(ok, { fetchImpl: fakeFetch({ 'issues-rank-30.json': stale }), now: () => NOW })(
    cfg('/api/issues', { v: 2, sort: 'rank', limit: 30 }));
  expect(r1.data.data.items).toEqual(['api']);

  const down = fakeAdapter(new Error('500 quota'));
  const r2 = await withSnapshots(down, { fetchImpl: fakeFetch({ 'issues-rank-30.json': stale }), now: () => NOW })(
    cfg('/api/issues', { v: 2, sort: 'rank', limit: 30 }));
  expect(r2.data.data.items).toEqual(['snap']);
});

test('API error propagates when there is no usable snapshot', async () => {
  const down = fakeAdapter(new Error('500 quota'));
  const adapter = withSnapshots(down, { fetchImpl: fakeFetch({ 'issues-rank-30.json': 'fail' }), now: () => NOW });
  await expect(adapter(cfg('/api/issues', { v: 2, sort: 'rank', limit: 30 }))).rejects.toThrow('500 quota');
  const ancient = snapFile(issuesKey, NOW - 8 * 24 * H);
  const adapter2 = withSnapshots(down, { fetchImpl: fakeFetch({ 'issues-rank-30.json': ancient }), now: () => NOW });
  await expect(adapter2(cfg('/api/issues', { v: 2, sort: 'rank', limit: 30 }))).rejects.toThrow('500 quota');
});

test('snapshot whose request does not match the key is ignored', async () => {
  const wrong = snapFile('/api/issues?limit=50&sort=rank&v=2', NOW - 1 * H);
  const api = fakeAdapter({ success: true, data: { items: ['api'] } });
  const res = await withSnapshots(api, { fetchImpl: fakeFetch({ 'issues-rank-30.json': wrong }), now: () => NOW })(
    cfg('/api/issues', { v: 2, sort: 'rank', limit: 30 }));
  expect(res.data.data.items).toEqual(['api']);
});

test("today's snapshot from a previous KST day is not served as today", async () => {
  // 생성 KST 11-10 23:30, 지금 KST 11-11 00:30 → 1시간 전이지만 날짜가 바뀜
  const now = Date.parse('2026-11-10T15:30:00Z');
  const prevDay = snapFile('/api/today', Date.parse('2026-11-10T14:30:00Z'));
  const api = fakeAdapter({ success: true, data: { edition: { date: '2026-11-11' } } });
  const res = await withSnapshots(api, { fetchImpl: fakeFetch({ 'today.json': prevDay }), now: () => now })(cfg('/api/today', {}));
  expect(res.data.data.edition.date).toBe('2026-11-11');
});

test('non-snapshot requests and non-GETs go straight to the API', async () => {
  const fetchImpl = fakeFetch({});
  const api = fakeAdapter({ success: true, data: {} });
  const adapter = withSnapshots(api, { fetchImpl, now: () => NOW });
  await adapter(cfg('/api/issues', { v: 2, sort: 'rank', limit: 30, cursor: 'abc' }));
  await adapter({ method: 'post', url: '/api/today', data: '{}' });
  await adapter(cfg('/api/news/foryou', {}));
  expect(fetchImpl.calls).toHaveLength(0);
  expect(api.calls).toHaveLength(3);
});

test('per-file freshness window from the backend is honoured (members refresh daily)', async () => {
  const key = '/api/members?limit=400';
  const file = { ...snapFile(key, NOW - 20 * H, { members: ['snap'] }), fresh_for_s: 25 * 3600 };
  const api = fakeAdapter({ success: true, data: { members: ['api'] } });
  const res = await withSnapshots(api, { fetchImpl: fakeFetch({ 'members-400.json': file }), now: () => NOW })(
    cfg('/api/members', { limit: 400 }));
  expect(res.data.data.members).toEqual(['snap']);
  expect(api.calls).toHaveLength(0);
  const tooLong = { ...file, generated_at: new Date(NOW - 40 * H).toISOString(), fresh_for_s: 999 * 3600 };
  const r2 = await withSnapshots(api, { fetchImpl: fakeFetch({ 'members-400.json': tooLong }), now: () => NOW })(
    cfg('/api/members', { limit: 400 }));
  expect(r2.data.data.members).toEqual(['api']);   // 상한 26시간으로 고정
});

test('동일한 공개 목록은 내려받는 동안만 공유하고 다음 조회는 다시 확인한다', async () => {
  const fetchImpl = fakeFetch({ 'issues-rank-30.json': snapFile(issuesKey, NOW - H) });
  const api = fakeAdapter(null);
  const adapter = withSnapshots(api, { fetchImpl, now: () => NOW });
  const first = cfg('/api/issues', { sort: 'rank', v: 2, limit: 30 });
  const second = cfg('/api/issues', { limit: 30, sort: 'rank', v: 2 });
  const [a, b] = await Promise.all([adapter(first), adapter(second)]);
  expect(fetchImpl.calls).toHaveLength(1);
  expect(a.config).toBe(first);
  expect(b.config).toBe(second);
  await adapter(first);
  expect(fetchImpl.calls).toHaveLength(2);
  expect(api.calls).toHaveLength(0);
});

test('정적 파일 실패는 저장하지 않고 다른 파일과 API 재시도를 막지 않는다', async () => {
  const files = { 'today.json': 'fail', 'issues-rank-30.json': snapFile(issuesKey, NOW) };
  const api = fakeAdapter({ success: true, data: 'api' });
  const adapter = withSnapshots(api, { fetchImpl: fakeFetch(files), now: () => NOW });
  const today = cfg('/api/today', {});
  const [a, b] = await Promise.all([adapter(today), adapter(cfg('/api/issues', { limit: 30, sort: 'rank', v: 2 }))]);
  expect(a.data.data).toBe('api');
  expect(b.data.data.items).toEqual(['snap']);
  files['today.json'] = snapFile('/api/today', NOW, 'restored');
  expect((await adapter(today)).data.data).toBe('restored');
  expect(api.calls).toHaveLength(1);
});
