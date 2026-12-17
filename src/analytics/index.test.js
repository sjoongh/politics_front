import { analyticsEnabled, landingParams } from './index';

jest.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => global.__native || false, getPlatform: () => (global.__native ? 'android' : 'web') },
}));

describe('analyticsEnabled', () => {
  const env = process.env;
  afterEach(() => { process.env = { ...env }; global.__native = false; });

  test('off in non-production by default (test env)', () => {
    expect(analyticsEnabled()).toBe(false);
  });
  test('REACT_APP_ANALYTICS=1 forces on, =0 forces off', () => {
    process.env.REACT_APP_ANALYTICS = '1';
    expect(analyticsEnabled()).toBe(true);
    process.env.REACT_APP_ANALYTICS = '0';
    expect(analyticsEnabled()).toBe(false);
  });
  test('production: on for prod host, off for other hosts, on for native webview', () => {
    process.env.NODE_ENV = 'production';
    delete process.env.REACT_APP_ANALYTICS;
    expect(window.location.hostname).toBe('localhost');
    expect(analyticsEnabled()).toBe(false);
    global.__native = true;
    expect(analyticsEnabled()).toBe(true);
  });
});

const origin = 'https://koreanpolitical.web.app';
const pathname = '/issues/issue_news_0123456789abcd';
const tagged = (source) => `utm_source=${source}&utm_medium=social&utm_campaign=bk_week1&utm_content=day3`;

test.each(['x', 'threads', 'instagram', 'facebook', 'naver_blog', 'linkedin', 'kakao_channel'])(
  'accepts only known campaign parameters from %s', (source) => {
    const search = '?' + tagged(source) + '&q=secret&token=secret&code=secret';
    expect(landingParams({ origin, pathname, search })).toEqual({
      page_location: origin + pathname + '?' + tagged(source),
      campaign_source: source, campaign_medium: 'social', campaign_name: 'bk_week1', campaign_content: 'day3',
    });
  },
);

test.each([tagged('tiktok'), tagged('youtube'), tagged('x') + '&utm_source=threads',
  tagged('x').replace('day3', 'secret'), tagged('x').replace('social', 'email'),
  tagged('x').replace('week1', 'secret'), 'q=secret',
  'utm_source=x&utm_medium=social&utm_campaign=bk_issue_news_11111111111111',
])('rejects unrelated or ambiguous values %s', (search) => {
  expect(landingParams({ origin, pathname, search })).toEqual({ page_location: origin + pathname });
});

test('supports numeric and issue campaigns from review cards', () => {
  const bill = 'issue_bill_PRC_' + 'A'.repeat(30);
  for (const name of ['bk_2223412', 'bk_' + bill]) {
    const search = '?utm_medium=social&utm_source=x&utm_campaign=' + name;
    expect(landingParams({ origin, pathname: '/issues/' + bill, search }).campaign_name).toBe(name);
    expect(landingParams({ origin, pathname: '/search', search }).campaign_name).toBeUndefined();
  }
});

test('initial campaign survives deferred SDK load and does not repeat after navigation', async () => {
  const original = window.requestIdleCallback;
  const oldFlag = process.env.REACT_APP_ANALYTICS;
  const calls = [];
  const initializeAnalytics = jest.fn(() => ({}));
  const logEvent = jest.fn((_, name, params) => calls.push({ name, ...params }));
  let idle;
  try {
    process.env.REACT_APP_ANALYTICS = '1';
    window.requestIdleCallback = (callback) => { idle = callback; };
    window.history.replaceState({}, '', pathname + '?' + tagged('x') + '&code=secret#secret');
    jest.doMock('firebase/app', () => ({ getApps: () => [{}] }));
    jest.doMock('firebase/analytics', () => ({
      isSupported: async () => true, initializeAnalytics, setUserProperties: jest.fn(), logEvent,
    }));
    jest.isolateModules(() => {
      const { trackPageView, trackSearch } = require('./index');
      trackPageView(pathname);
      trackPageView(pathname);
      window.history.replaceState({}, '', '/search?q=secret');
      trackPageView('/search');
      trackSearch({ mode: 'local', queryLength: 6, resultCount: 0 });
      window.history.replaceState({}, '', pathname + '?' + tagged('x'));
      trackPageView(pathname);
    });
    idle();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const start = window.location.origin + pathname;
    const landing = start + '?' + tagged('x');
    expect(initializeAnalytics.mock.calls[0][1].config).toMatchObject({ send_page_view: false, page_location: landing });
    expect(calls.filter((row) => row.name === 'page_view').map((row) => row.page_location))
      .toEqual([landing, window.location.origin + '/search', start]);
    expect(calls.filter((row) => row.campaign_source)).toHaveLength(1);
    expect(JSON.stringify(calls)).not.toContain('secret');
  } finally {
    window.history.replaceState({}, '', '/');
    window.requestIdleCallback = original;
    if (oldFlag === undefined) delete process.env.REACT_APP_ANALYTICS;
    else process.env.REACT_APP_ANALYTICS = oldFlag;
    jest.dontMock('firebase/app');
    jest.dontMock('firebase/analytics');
  }
});
