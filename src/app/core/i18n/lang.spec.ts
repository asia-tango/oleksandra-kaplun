import { resolveLang } from './lang';

describe('resolveLang', () => {
  it('prefers the saved choice over the browser language', () => {
    expect(resolveLang('en', 'uk-UA')).toBe('en');
    expect(resolveLang('uk', 'en-US')).toBe('uk');
  });

  it('uses the browser language when nothing valid is saved', () => {
    expect(resolveLang(null, 'uk-UA')).toBe('uk');
    expect(resolveLang('de', 'UK')).toBe('uk');
    expect(resolveLang(null, 'de-DE')).toBe('en');
    expect(resolveLang(null, undefined)).toBe('en');
  });
});
